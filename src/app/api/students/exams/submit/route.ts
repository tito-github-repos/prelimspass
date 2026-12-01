import { prisma } from "@/lib/db";
import { verifyToken } from "@/utils/auth";
import { NextResponse } from "next/server";
import { Decimal } from "@prisma/client/runtime/library";

const MARK_PER_Q = 2;
const NEGATIVE = 0.66;
const PASS_PERCENTAGE = 45;

export async function POST(req: Request) {
  try {
    // ---------------- AUTH ----------------
    let studentId: number | null = null;
    const authHeader = req.headers.get("authorization");

    if (authHeader?.startsWith("Bearer ")) {
      const decoded = verifyToken(authHeader.substring(7));
      if (decoded && decoded.role === "student") {
        studentId = decoded.userId;
      }
    }

    // ---------------- BODY ----------------
    const {
      examId,
      attemptId,
      studentId: bodyStudentId,
      answers = {},
      questionTimes = {},
      totalTimeTaken = 0,
    } = await req.json();

    // If no Authorization header, try to get studentId from body (for sendBeacon requests)
    if (!studentId && bodyStudentId) {
      studentId = Number(bodyStudentId);
    }

    if (!studentId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    if (!examId || !attemptId) {
      return NextResponse.json(
        { success: false, message: "examId and attemptId required" },
        { status: 400 },
      );
    }

    const parsedExamId = Number(examId);
    const parsedAttemptId = Number(attemptId);

    if (isNaN(parsedExamId) || isNaN(parsedAttemptId)) {
      return NextResponse.json(
        { success: false, message: "Invalid examId or attemptId" },
        { status: 400 },
      );
    }

    // ---------------- VALIDATE ATTEMPT (fast path) ----------------
    const attempt = await prisma.student_exam_attempts.findFirst({
      where: {
        attempt_id: parsedAttemptId,
        student_id: studentId,
        exam_id: parsedExamId,
        status: "in_progress",
      },
    });

    if (!attempt) {
      // ✅ Already submitted case handle
      const existingAttempt = await prisma.student_exam_attempts.findUnique({
        where: { attempt_id: parsedAttemptId },
      });

      if (existingAttempt?.status === "completed") {
        return NextResponse.json({
          success: true,
          message: "Already submitted",
          alreadySubmitted: true,
          attemptId: parsedAttemptId,
        });
      }

      return NextResponse.json(
        { success: false, message: "Invalid attempt" },
        { status: 400 },
      );
    }

    // ---------------- TOTAL QUESTIONS ----------------
    const totalQuestions = await prisma.exam_questions.count({
      where: { exam_id: parsedExamId },
    });

    if (totalQuestions === 0) {
      return NextResponse.json(
        { success: false, message: "No questions found for exam" },
        { status: 400 },
      );
    }

    // ---------------- LOOK UP CORRECT ANSWERS (read-only) ----------------
    const questionRecords = await prisma.questions.findMany({
      where: { question_id: { in: Object.keys(answers).map(Number) } },
      select: { question_id: true, correct_answer: true },
    });

    const questionMap = new Map<number, string>();
    questionRecords.forEach((q) =>
      questionMap.set(q.question_id, q.correct_answer ?? ""),
    );

    const answerData = Object.entries(answers).map(
      ([questionId, selectedAnswer]) => {
        const qId = Number(questionId);
        const correctAnswer = questionMap.get(qId) ?? "";
        const isCorrect = selectedAnswer === correctAnswer;
        const marksAwarded = selectedAnswer
          ? isCorrect
            ? MARK_PER_Q
            : -NEGATIVE
          : 0;

        return {
          attempt_id: parsedAttemptId,
          question_id: qId,
          selected_answer: selectedAnswer as string,
          time_taken_seconds: questionTimes[questionId] || 0,
          is_correct: isCorrect,
          marks_awarded: marksAwarded,
        };
      },
    );

    const totalMarks = totalQuestions * MARK_PER_Q;
    const passMark = (totalMarks * PASS_PERCENTAGE) / 100;

    // ---------------- SUBMIT (atomic, runs only once) ----------------
    // Everything happens in one transaction:
    //  1. Claim the attempt: in_progress -> completed. If two requests arrive
    //     at the same time, only ONE gets count = 1, the other gets 0.
    //  2. Save answers, calculate the score, update the attempt.
    // If anything fails, the whole transaction rolls back and the attempt
    // goes back to in_progress, so the student can submit again.
    const outcome = await prisma.$transaction(
      async (tx) => {
        const claimed = await tx.student_exam_attempts.updateMany({
          where: {
            attempt_id: parsedAttemptId,
            student_id: studentId!,
            exam_id: parsedExamId,
            status: "in_progress",
          },
          data: { status: "completed", end_time: new Date() },
        });

        // Someone else already submitted this attempt
        if (claimed.count === 0) return null;

        // Insert all answers at once
        await tx.student_answers.createMany({
          data: answerData,
          skipDuplicates: true,
        });

        // Fetch answers with the correct key
        const savedAnswers = await tx.student_answers.findMany({
          where: { attempt_id: parsedAttemptId },
          include: {
            question: { select: { correct_answer: true } },
          },
        });

        // Evaluation
        let correct = 0;
        let wrong = 0;

        savedAnswers.forEach((ans) => {
          if (ans.selected_answer === ans.question.correct_answer) {
            correct++;
          } else if (ans.selected_answer) {
            wrong++;
          }
        });

        const answeredCount = savedAnswers.filter(
          (a) => a.selected_answer,
        ).length;
        const unanswered = totalQuestions - answeredCount;

        const rawScore = correct * MARK_PER_Q - wrong * NEGATIVE;
        const score = Number(Math.max(0, rawScore).toFixed(2));
        const attempted = correct + wrong;

        const accuracy =
          attempted > 0 ? Number(((correct / attempted) * 100).toFixed(2)) : 0;

        const result = score >= passMark ? "pass" : "fail";

        await tx.student_exam_attempts.update({
          where: { attempt_id: parsedAttemptId },
          data: {
            total_time_seconds: totalTimeTaken,
            score: new Decimal(score),
            correct_answers: correct,
            wrong_answers: wrong,
            unanswered,
            accuracy: new Decimal(accuracy),
            result,
          },
        });

        return { correct, wrong, unanswered, score, result };
      },
      { maxWait: 5000, timeout: 15000 },
    );

    // Another request won the race: treat as already submitted
    if (!outcome) {
      return NextResponse.json({
        success: true,
        message: "Already submitted",
        alreadySubmitted: true,
        attemptId: parsedAttemptId,
      });
    }

    // ---------------- RESPONSE ----------------
    return NextResponse.json({
      success: true,
      attemptId,
      correct: outcome.correct,
      wrong: outcome.wrong,
      unanswered: outcome.unanswered,
      score: outcome.score,
      totalMarks,
      passMark,
      result: outcome.result,
    });
  } catch (err) {
    console.error("Submit exam error:", err);
    // Log detailed error for debugging
    if (err instanceof Error) {
      console.error("Error message:", err.message);
      console.error("Error stack:", err.stack);
    }
    return NextResponse.json(
      {
        success: false,
        message: "Submit failed",
        error: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}