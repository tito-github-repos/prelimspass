//prelimspass\src\app\api\students\exams\take\route.ts

export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyToken } from "@/utils/auth";
import { shuffleArray } from "@/utils/shuffle";
import { checkExamAccess } from "@/utils/examAccess";

/* --------------------------------------------------
   Helper: Can student take exam now?
-------------------------------------------------- */
function canTakeExam(exam: any) {
  if (exam.exam_type === "practice" || exam.exam_type === "mock") return true;

  const now = new Date();
  if (exam.scheduled_start && now < exam.scheduled_start) return false;
  if (exam.scheduled_end && now > exam.scheduled_end) return false;

  return true;
}

/* --------------------------------------------------
   GET : Load exam questions
-------------------------------------------------- */
export async function GET(req: Request) {
  try {
    /* ---------- AUTH ---------- */
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== "student") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const studentId = decoded.userId;

    /* ---------- PARAM ---------- */
    const { searchParams } = new URL(req.url);
    const examId = searchParams.get("id");
    const attemptId = searchParams.get("attemptId");

    if (!examId || !attemptId) {
      return NextResponse.json(
        { success: false, message: "Exam ID and Attempt ID required" },
        { status: 400 },
      );
    }

    const examIdNum = Number(examId);
    const attemptIdNum = Number(attemptId);

    /* ---------- CHECK ACCESS (free / paid / theme purchase) ---------- */
    const access = await checkExamAccess(studentId, examIdNum);
    if (!access.ok) {
      return NextResponse.json(
        {
          success: false,
          message: access.message,
          lockReason: access.lockReason,
        },
        { status: access.status },
      );
    }

    /* ---------- CHECK ATTEMPT BELONGS TO THIS STUDENT + EXAM ---------- */
    const attempt = await prisma.student_exam_attempts.findFirst({
      where: {
        attempt_id: attemptIdNum,
        student_id: studentId,
        exam_id: examIdNum,
      },
      select: { attempt_id: true },
    });

    if (!attempt) {
      return NextResponse.json(
        { success: false, message: "Attempt not found" },
        { status: 403 },
      );
    }

    /* ---------- LOAD EXAM ---------- */
    const exam = await prisma.exams.findUnique({
      where: { exam_id: examIdNum },
      include: { exam_subject_configs: true },
    });

    if (!exam) {
      return NextResponse.json(
        { success: false, message: "Exam not found" },
        { status: 404 },
      );
    }

    if (!canTakeExam(exam)) {
      return NextResponse.json(
        { success: false, message: "Exam not available now" },
        { status: 403 },
      );
    }

    /* ---------- SHUFFLE SETTING ----------
       Only exams that admin assigned manually in the past have a shuffle
       setting. Every other exam: no shuffle. */
    const legacyAssignment = await prisma.exam_assignment_students.findFirst({
      where: {
        student_id: studentId,
        assignment: { exam_id: examIdNum },
      },
      select: {
        assignment: { select: { shuffle_questions: true } },
      },
    });
    const shuffleQuestions =
      legacyAssignment?.assignment.shuffle_questions ?? false;

    /* --------------------------------------------------
       CHECK IF QUESTIONS ALREADY STORED
    -------------------------------------------------- */

    const storedQuestions = await prisma.student_exam_questions.findMany({
      where: { attempt_id: attemptIdNum },
      include: { questions: true },
      orderBy: { question_order: "asc" },
    });

    if (storedQuestions.length > 0) {
      const responseData: any = {
        examId: exam.exam_id,
        title: exam.exam_title,
        duration: exam.time_limit_minutes,
        totalQuestions: storedQuestions.length,
        points: exam.total_marks,
        examType: exam.exam_type,
        shuffle: shuffleQuestions,
        questions: storedQuestions.map((q) => ({
          id: q.questions.question_id,
          text: q.questions.question_text,
          difficultyLevel: q.questions.difficulty,
          options: [
            { id: "A", text: q.questions.option_a },
            { id: "B", text: q.questions.option_b },
            { id: "C", text: q.questions.option_c },
            { id: "D", text: q.questions.option_d },
          ].filter((o) => o.text),
        })),
      };

      // Add timing data for live exams
      if (exam.exam_type === "live") {
        responseData.startTime = exam.scheduled_start;
        responseData.endTime = exam.scheduled_end;
        responseData.serverTime = new Date();
      }

      return NextResponse.json({
        success: true,
        data: responseData,
      });
    }

    /* --------------------------------------------------
       GENERATE QUESTIONS FIRST TIME
    -------------------------------------------------- */

    let questions: any[] = [];

    for (const cfg of exam.exam_subject_configs) {
      if (!cfg.topic_id) continue;

      const topicQuestions = await prisma.questions.findMany({
        where: { topic_id: cfg.topic_id },
        take: cfg.question_count,
      });

      questions.push(
        ...topicQuestions.map((q) => ({
          id: q.question_id,
          text: q.question_text,
          difficultyLevel: q.difficulty,
          options: [
            { id: "A", text: q.option_a },
            { id: "B", text: q.option_b },
            { id: "C", text: q.option_c },
            { id: "D", text: q.option_d },
          ].filter((o) => o.text),
        })),
      );
    }

    /* ---------- SHUFFLE ---------- */

    if (shuffleQuestions) {
      questions = shuffleArray(questions);
      questions = questions.map((q) => ({
        ...q,
        options: shuffleArray(q.options),
      }));
    }

    /* --------------------------------------------------
       STORE QUESTIONS FOR THIS ATTEMPT
    -------------------------------------------------- */

    await prisma.student_exam_questions.createMany({
      data: questions.map((q, index) => ({
        attempt_id: attemptIdNum,
        question_id: q.id,
        question_order: index + 1,
      })),
    });

    /* ---------- RESPONSE ---------- */

    const responseData: any = {
      examId: exam.exam_id,
      title: exam.exam_title,
      duration: exam.time_limit_minutes,
      totalQuestions: questions.length,
      points: exam.total_marks,
      examType: exam.exam_type,
      shuffle: shuffleQuestions,
      questions,
    };

    // Add timing data for live exams
    if (exam.exam_type === "live") {
      responseData.startTime = exam.scheduled_start;
      responseData.endTime = exam.scheduled_end;
      responseData.serverTime = new Date();
    }

    return NextResponse.json({
      success: true,
      data: responseData,
    });
  } catch (error) {
    console.error("Take exam API error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to load exam" },
      { status: 500 },
    );
  }
}