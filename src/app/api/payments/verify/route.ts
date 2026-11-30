//src\app\api\payments\verify\route.ts
export const dynamic = "force-dynamic";

import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyToken } from "@/utils/auth";
import { activatePayment } from "@/utils/payments";


export async function POST(req: Request) {
  try {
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

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      await req.json().catch(() => ({}));

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { success: false, message: "Invalid request" },
        { status: 400 },
      );
    }

    // 1) Razorpay signature
    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET as string)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const a = Buffer.from(expected);
    const b = Buffer.from(String(razorpay_signature));
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return NextResponse.json(
        { success: false, message: "Signature mismatch" },
        { status: 400 },
      );
    }

    // 2) the order must belong to THIS student
    const purchase = await prisma.exam_purchases.findUnique({
      where: { razorpay_order_id },
      include: { exam: { select: { exam_title: true } } },
    });
    if (!purchase || purchase.student_id !== user.userId) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 },
      );
    }

    // 3) mark paid (+ unlock mock package + send email, once)
    const result = await activatePayment({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!result.ok) {
      return NextResponse.json(
        { success: false, message: "Could not confirm payment" },
        { status: 400 },
      );
    }

    return NextResponse.json({
      success: true,
      type: purchase.purchase_type,
      title:
        purchase.purchase_type === "mock_package"
          ? "Full Mock Package"
          : (purchase.exam?.exam_title ?? "Exam"),
      amountInr: Number(purchase.amount),
      paymentId: razorpay_payment_id,
    });
  } catch (error) {
    console.error("verify error:", error);
    return NextResponse.json(
      { success: false, message: "Could not verify payment" },
      { status: 500 },
    );
  }
}