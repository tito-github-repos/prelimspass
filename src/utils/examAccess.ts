//src\utils\examAccess.ts
import { prisma } from "@/lib/db";
import { expireOverduePurchases } from "./expiry";


export type LockReason = "paid_plan" | "theme_purchase" | null;

type ExamFlags = {
  exam_id: number;
  is_pyq: boolean;
  is_free: boolean;
  is_theme_100: boolean;
};

export type StudentAccess = {
  isPaidUser: boolean;
  purchasedExamIds: Set<number>;
};

/* ---------- validity rule (one place) ----------
   expires_at = paid_at + 1 year (set in activatePayment).
   When it passes, the purchase becomes status "expired" and the exam /
   mock package locks again; the student pays again to unlock.
   NULL expires_at = an older record from before expiry existed: never expires. */

// Every mock package this student really paid for (paid, or paid then expired)
const EVER_PAID_MOCK = (studentId: number) => ({
  student_id: studentId,
  purchase_type: "mock_package" as const,
  paid_at: { not: null },
  status: { in: ["paid", "expired"] as ("paid" | "expired")[] },
});

// Mock package is active when is_paid_user is true AND, if the student has
// paid mock rows, at least one is still inside its validity.
// (No rows at all = marked paid by hand, no expiry.)
function packageIsActive(
  isPaidFlag: boolean,
  mockRows: { expires_at: Date | null }[],
  now: Date,
) {
  if (!isPaidFlag) return false;
  if (mockRows.length === 0) return true;
  return mockRows.some((r) => !r.expires_at || r.expires_at > now);
}

// Moves overdue purchases to "expired" first, so every check below is fresh.
// A failure here must never block access checks (they also compare dates).
async function sweep(studentId: number) {
  try {
    await expireOverduePurchases(studentId);
  } catch (err) {
    console.error("expireOverduePurchases failed:", err);
  }
}

export async function hasActiveMockPackage(
  studentId: number,
): Promise<boolean> {
  await sweep(studentId);

  const [details, mockRows] = await Promise.all([
    prisma.student_details.findUnique({
      where: { user_id: studentId },
      select: { is_paid_user: true },
    }),
    prisma.exam_purchases.findMany({
      where: EVER_PAID_MOCK(studentId),
      select: { expires_at: true },
    }),
  ]);
  return packageIsActive(!!details?.is_paid_user, mockRows, new Date());
}

// Load once per request what this student has unlocked
export async function getStudentAccess(
  studentId: number,
): Promise<StudentAccess> {
  await sweep(studentId);
  const now = new Date();

  const [details, purchases, mockRows] = await Promise.all([
    prisma.student_details.findUnique({
      where: { user_id: studentId },
      select: { is_paid_user: true },
    }),
    prisma.exam_purchases.findMany({
      where: {
        student_id: studentId,
        status: "paid",
        purchase_type: "theme_practice", // mock_package rows have no exam_id
        exam_id: { not: null },
        OR: [{ expires_at: null }, { expires_at: { gt: now } }],
      },
      select: { exam_id: true },
    }),
    prisma.exam_purchases.findMany({
      where: EVER_PAID_MOCK(studentId),
      select: { expires_at: true },
    }),
  ]);

  return {
    isPaidUser: packageIsActive(!!details?.is_paid_user, mockRows, now),
    purchasedExamIds: new Set<number>(
      purchases.flatMap((p) => (p.exam_id !== null ? [p.exam_id] : [])),
    ),
  };
}

// THE rule. Every route uses this, nothing else decides locked/unlocked.
export function getLockInfo(
  exam: ExamFlags,
  access: StudentAccess,
): { isLocked: boolean; lockReason: LockReason } {
  // 1. PYQ and free exams: open to everyone
  if (exam.is_pyq || exam.is_free) {
    return { isLocked: false, lockReason: null };
  }

  // 2. Theme practice exam: needs a paid purchase of THIS exam
  //    (is_paid_user does NOT unlock it)
  if (exam.is_theme_100) {
    return access.purchasedExamIds.has(exam.exam_id)
      ? { isLocked: false, lockReason: null }
      : { isLocked: true, lockReason: "theme_purchase" };
  }

  // 3. Every other exam (mock bundle, normal practice): needs a paid user
  return access.isPaidUser
    ? { isLocked: false, lockReason: null }
    : { isLocked: true, lockReason: "paid_plan" };
}

// For routes that act on one exam (start, take, submit...)
export async function checkExamAccess(studentId: number, examId: number) {
  const exam = await prisma.exams.findUnique({
    where: { exam_id: examId },
    select: {
      exam_id: true,
      is_pyq: true,
      is_free: true,
      is_theme_100: true,
      is_active: true,
    },
  });

  if (!exam || !exam.is_active) {
    return {
      ok: false,
      status: 404,
      message: "Exam not found",
      lockReason: null as LockReason,
    };
  }

  const access = await getStudentAccess(studentId);
  const lock = getLockInfo(exam, access);

  if (lock.isLocked) {
    return {
      ok: false,
      status: 403,
      message:
        lock.lockReason === "theme_purchase"
          ? "Purchase this exam to take it"
          : "Upgrade to premium to take this exam",
      lockReason: lock.lockReason,
    };
  }

  return { ok: true, status: 200, message: "", lockReason: null as LockReason };
}