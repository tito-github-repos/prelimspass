//src\utils\payments.ts
import { prisma } from "@/lib/db";
import { sendPaymentConfirmationEmail } from "@/lib/email";


// Called by verify, the webhook, and create-order. Safe to call many times.
export async function activatePayment(params: {
  orderId: string;
  paymentId: string;
  signature?: string | null;
}) {
  const result = await prisma.$transaction(async (tx) => {
    const purchase = await tx.exam_purchases.findUnique({
      where: { razorpay_order_id: params.orderId },
    });

    if (!purchase) return { ok: false as const, reason: "not_found" as const };
    if (purchase.status === "refunded") {
      return { ok: false as const, reason: "refunded" as const };
    }

    // A payment that was really paid and then reached the end of its validity:
    // a late webhook retry must not bring it back to life.
    if (purchase.status === "expired" && purchase.paid_at) {
      return {
        ok: true as const,
        justActivated: false,
        purchaseId: purchase.purchase_id,
      };
    }

    // Validity: one year from the day the payment is confirmed
    const now = new Date();
    const expiresAt = new Date(now);
    expiresAt.setFullYear(expiresAt.getFullYear() + 1);

    // Only ONE caller can flip it to paid. That caller sends the email.
    const flipped = await tx.exam_purchases.updateMany({
      where: { purchase_id: purchase.purchase_id, status: { not: "paid" } },
      data: {
        status: "paid",
        razorpay_payment_id: params.paymentId,
        razorpay_signature: params.signature ?? null,
        paid_at: now,
        updated_at: now,
        expires_at: expiresAt,
      },
    });

    const justActivated = flipped.count === 1;

    // mock package: unlock the student immediately, same transaction.
    // FIX: updateMany never throws when the student_details row is missing,
    // so a real payment can no longer be rolled back by this step.
    if (justActivated && purchase.purchase_type === "mock_package") {
      await tx.student_details.updateMany({
        where: { user_id: purchase.student_id },
        data: { is_paid_user: true },
      });
    }

    return {
      ok: true as const,
      justActivated,
      purchaseId: purchase.purchase_id,
    };
  });

  // email AFTER the database is committed; a mail problem never undoes a payment
  if (result.ok && result.justActivated) {
    try {
      const purchase = await prisma.exam_purchases.findUnique({
        where: { purchase_id: result.purchaseId },
        include: { exam: { select: { exam_title: true } } },
      });

      if (purchase) {
        const student = await prisma.users.findUnique({
          where: { user_id: purchase.student_id },
          select: { first_name: true, last_name: true, email: true },
        });

        if (student?.email) {
          await sendPaymentConfirmationEmail(student.email, {
            name: `${student.first_name} ${student.last_name}`.trim(),
            item:
              purchase.purchase_type === "mock_package"
                ? "Mock Exams"
                : (purchase.exam?.exam_title ?? "Exam"),
            amount: String(purchase.amount),
            paymentId: purchase.razorpay_payment_id ?? params.paymentId,
            validTill: (purchase.expires_at ?? new Date()).toLocaleDateString(
              "en-IN",
              {
                timeZone: "Asia/Kolkata",
                day: "numeric",
                month: "short",
                year: "numeric",
              },
            ),
            paidOn: (purchase.paid_at ?? new Date()).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            }),
          });
        }
      }
    } catch (err) {
      console.error("Payment email failed:", err);
    }
  }

  return result;
}