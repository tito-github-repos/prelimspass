//src\utils\expiry.ts
import { prisma } from "@/lib/db";

// Moves every PAID purchase whose 1-year validity has ended to "expired".
// - exam purchase (theme_practice): the exam is locked again automatically,
//   because access only counts rows with status "paid".
// - mock_package: is_paid_user is set back to false when the student has no
//   other active mock package, so all mock exams lock again.
// Safe to call many times. Pass a studentId to only check one student.
export async function expireOverduePurchases(studentId?: number) {
  const now = new Date();

  const overdue = await prisma.exam_purchases.findMany({
    where: {
      status: "paid",
      expires_at: { lte: now }, // rows with no date (older records) never match
      ...(studentId ? { student_id: studentId } : {}),
    },
    select: { purchase_id: true, student_id: true, purchase_type: true },
  });

  if (overdue.length === 0) return 0;

  await prisma.exam_purchases.updateMany({
    where: {
      purchase_id: { in: overdue.map((o) => o.purchase_id) },
      status: "paid",
    },
    data: { status: "expired", updated_at: now },
  });

  // mock package: lock the student again unless another package is still active
  const mockStudentIds = Array.from(
    new Set(
      overdue
        .filter((o) => o.purchase_type === "mock_package")
        .map((o) => o.student_id),
    ),
  );

  for (const sid of mockStudentIds) {
    const stillActive = await prisma.exam_purchases.count({
      where: {
        student_id: sid,
        purchase_type: "mock_package",
        status: "paid",
        OR: [{ expires_at: null }, { expires_at: { gt: now } }],
      },
    });
    if (stillActive === 0) {
      await prisma.student_details.updateMany({
        where: { user_id: sid },
        data: { is_paid_user: false },
      });
    }
  }

  return overdue.length;
}