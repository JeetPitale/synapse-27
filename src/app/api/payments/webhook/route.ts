import { NextRequest, NextResponse } from "next/server";
import { PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyRazorpayWebhookSignature } from "@/lib/security";
import { fulfillPaymentOrder } from "@/lib/payments";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature") || "";
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "";

    if (!webhookSecret || !signature || !verifyRazorpayWebhookSignature(rawBody, signature, webhookSecret)) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
    }

    const eventId = req.headers.get("x-razorpay-event-id") || undefined;
    const payload = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            method?: string;
            amount?: number;
          };
        };
      };
    };

    const paymentEntity = payload.payload?.payment?.entity;
    if (!paymentEntity?.order_id || !paymentEntity?.id) {
      return NextResponse.json({ received: true, ignored: true });
    }

    const order = await prisma.paymentOrder.findUnique({
      where: { razorpayOrderId: paymentEntity.order_id },
    });
    if (!order) {
      return NextResponse.json({ received: true, orderMissing: true });
    }

    if (payload.event === "payment.captured") {
      const fulfilled = await fulfillPaymentOrder({
        paymentOrderId: order.id,
        razorpayPaymentId: paymentEntity.id,
        method: paymentEntity.method,
        webhookEventId: eventId || `evt_${paymentEntity.id}`,
        rawPayload: payload,
      });
      return NextResponse.json({
        received: true,
        duplicate: fulfilled.duplicate,
      });
    }

    if (payload.event === "payment.failed") {
      await prisma.paymentOrder.update({
        where: { id: order.id },
        data: { status: PaymentStatus.FAILED },
      });
      return NextResponse.json({ received: true, status: "FAILED" });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
