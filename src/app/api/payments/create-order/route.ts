//src\app\api\payments\create-order\route.ts
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { razorpay } from "@/lib/razorpay";
import { verifyToken } from "@/utils/auth";
import { MOCK_PACKAGE_PRICE, THEME_DEFAULT_PRICE } from "@/config/pricing";
import { activatePayment } from "@/utils/payments";


const REUSE_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours

export async function POST(req: Request) {
  try {
    /* ---------- auth ---------- */
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }
    const user = verifyToken(authHeader.substring(7));
    if (!user || user.role !== "student") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }
    const studentId = user.userId;

    const { type, examId } = await req.json().catch(() => ({}));
    if (type !== "theme_practice" && type !== "mock_package") {
      return NextResponse.json(
        { success: false, message: "Invalid purchase type" },
        { status: 400 },
      );
    }

    /* ---------- WHAT is being bought + price (server decides) ---------- */
    let amountRupees: number;
    let examIdForRow: number | null = null;

    if (type === "theme_practice") {
      // FIX: validate examId before touching the database
      const id = Number(examId);
      if (!Number.isInteger(id) || id <= 0) {
        return NextResponse.json(
          { success: false, message: "Invalid exam" },
          { status: 400 },
        );
      }

      const exam = await prisma.exams.findUnique({
        where: { exam_id: id },
        select: {
          exam_id: true,
          is_active: true,
          is_theme_100: true,
          is_free: true,
          is_pyq: true,
        },
      });

      if (
        !exam ||
        !exam.is_active ||
        !exam.is_theme_100 ||
        exam.is_free ||
        exam.is_pyq
      ) {
        return NextResponse.json(
          { success: false, message: "This exam cannot be purchased" },
          { status: 400 },
        );
      }

      const alreadyPaid = await prisma.exam_purchases.findFirst({
        where: {
          student_id: studentId,
          purchase_type: "theme_practice",
          exam_id: exam.exam_id,
          status: "paid",
        },
        select: { purchase_id: true },
      });
      if (alreadyPaid) {
        return NextResponse.json(
          { success: false, message: "You have already purchased this exam" },
          { status: 409 },
        );
      }

      // price is maintained in config/pricing.ts only, not in the exams table
      amountRupees = THEME_DEFAULT_PRICE;
      examIdForRow = exam.exam_id;
    } else {
      const details = await prisma.student_details.findUnique({
        where: { user_id: studentId },
        select: { is_paid_user: true },
      });
      if (details?.is_paid_user) {
        return NextResponse.json(
          { success: false, message: "You already have the mock package" },
          { status: 409 },
        );
      }
      amountRupees = MOCK_PACKAGE_PRICE;
    }

    const amountPaise = Math.round(amountRupees * 100);

    /* ---------- prefill details for the Razorpay popup ---------- */
    const student = await prisma.users.findUnique({
      where: { user_id: studentId },
      select: {
        first_name: true,
        last_name: true,
        email: true,
        mobile_number: true,
      },
    });
    if (!student) {
      return NextResponse.json(
        { success: false, message: "Student not found" },
        { status: 404 },
      );
    }

    const base = {
      success: true,
      keyId: process.env.RAZORPAY_KEY_ID,
      currency: "INR",
      prefill: {
        name: `${student.first_name} ${student.last_name}`.trim(),
        email: student.email,
        contact: student.mobile_number ?? "",
      },
    };

    /* ---------- notes shown on the Razorpay dashboard (name + email from users table) ---------- */
    const studentName =
      `${student.first_name ?? ""} ${student.last_name ?? ""}`.trim() ||
      "Student";

    const orderNotes = {
      website: "PrelimsPass",
      type,
      examId: examIdForRow ? String(examIdForRow) : "",
      studentId: String(studentId),
      student_name: studentName,
      student_email: student.email ?? "",
    };

    /* ---------- an open (CREATED) row for this student + item? ---------- */
    const existing = await prisma.exam_purchases.findFirst({
      where: {
        student_id: studentId,
        purchase_type: type,
        exam_id: examIdForRow,
        status: "created",
      },
      orderBy: { created_at: "desc" },
    });

    if (existing?.razorpay_order_id) {
      try {
        // Ask Razorpay what really happened on this order
        const res: any = await razorpay.orders.fetchPayments(
          existing.razorpay_order_id,
        );
        const items: any[] = res?.items ?? [];

        // (a) Already paid at Razorpay but our DB missed it -> activate now
        const captured = items.find((p) => p.status === "captured");
        if (captured) {
          await activatePayment({
            orderId: existing.razorpay_order_id,
            paymentId: captured.id,
          });
          return NextResponse.json({ success: true, alreadyPaid: true });
        }

        // (b) Retry within 24h: SAME row, SAME order (attempts +1, updated_at auto-updates)
        const inFlight = items.some(
          (p) => p.status === "authorized" || p.status === "created",
        );
        if (
          !inFlight &&
          Number(existing.amount) === amountRupees &&
          Date.now() - existing.created_at.getTime() < REUSE_WINDOW_MS
        ) {
          await prisma.exam_purchases.update({
            where: { purchase_id: existing.purchase_id },
            data: { attempts: { increment: 1 } },
          });

          // make sure a reused order also carries the latest notes
          // (older orders were created before name/email were added)
          try {
            await razorpay.orders.edit(existing.razorpay_order_id, {
              notes: orderNotes,
            });
          } catch (err) {
            console.error("Could not update order notes:", err);
          }

          return NextResponse.json({
            ...base,
            orderId: existing.razorpay_order_id,
            amount: amountPaise,
          });
        }
      } catch (err) {
        console.error("Razorpay order check failed:", err);
      }
    }

    // (c) Older than 24h / payment in flight / price changed / unreadable:
    //     old row -> EXPIRED (kept, so a late payment on it can still be matched)
    if (existing) {
      await prisma.exam_purchases.updateMany({
        where: {
          student_id: studentId,
          purchase_type: type,
          exam_id: examIdForRow,
          status: "created",
        },
        data: { status: "expired" },
      });
    }

    /* ---------- brand-new order + new row ---------- */
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `rcpt_${studentId}_${Date.now()}`,
      notes: orderNotes,
    });

    await prisma.exam_purchases.create({
      data: {
        student_id: studentId,
        exam_id: examIdForRow,
        purchase_type: type,
        amount: amountRupees,
        razorpay_order_id: order.id,
        status: "created",
      },
    });

    return NextResponse.json({
      ...base,
      orderId: order.id,
      amount: amountPaise,
    });
  } catch (error) {
    console.error("create-order error:", error);
    return NextResponse.json(
      { success: false, message: "Could not start payment" },
      { status: 500 },
    );
  }
}