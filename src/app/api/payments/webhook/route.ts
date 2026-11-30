//src\app\api\payments\webhook\route.ts
export const dynamic = "force-dynamic";

import { activatePayment } from "@/utils/payments";
import crypto from "crypto";
import { NextResponse } from "next/server";


// Backup path: runs even if the student closes the tab right after paying.
// Razorpay dashboard -> Webhooks -> URL: https://your-domain/api/payments/webhook
// Event: payment.captured, secret = RAZORPAY_WEBHOOK_SECRET
export async function POST(req: Request) {
  const rawBody = await req.text(); // must be the RAW body for the signature check
  const signature = req.headers.get("x-razorpay-signature") ?? "";

  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET as string)
    .update(rawBody)
    .digest("hex");

  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return NextResponse.json({ message: "Invalid signature" }, { status: 400 });
  }

  let event: any;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ message: "Bad body" }, { status: 400 });
  }

  if (event.event === "payment.captured") {
    const p = event.payload?.payment?.entity;
    if (p?.order_id && p?.id) {
      // a database error here returns 500, so Razorpay retries the webhook
      await activatePayment({ orderId: p.order_id, paymentId: p.id });
    }
  }

  return NextResponse.json({ received: true });
}