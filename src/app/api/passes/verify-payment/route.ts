import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateRandomToken, verifyRazorpayPaymentSignature } from "@/lib/security";
import { fulfillPaymentOrder } from "@/lib/payments";

const verifySchema = z.object({
  paymentOrderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().optional(),
  razorpaySignature: z.string().optional(),
  method: z.enum(["upi", "card", "netbanking", "sandbox"]).default("upi"),
  simulateFailure: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid verification payload." }, { status: 400 });
    }

    const order = await prisma.paymentOrder.findUnique({
      where: { id: parsed.data.paymentOrderId },
    });
    if (!order || order.userId !== user.id) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (parsed.data.simulateFailure && order.isSandbox) {
      await prisma.$transaction([
        prisma.paymentOrder.update({
          where: { id: order.id },
          data: { status: PaymentStatus.FAILED },
        }),
        prisma.payment.create({
          data: {
            paymentOrderId: order.id,
            userId: user.id,
            razorpayPaymentId: `pay_fail_${generateRandomToken(5)}`,
            method: parsed.data.method,
            amountPaise: order.amountPaise,
            currency: order.currency,
            status: PaymentStatus.FAILED,
          },
        }),
      ]);
      return NextResponse.json(
        { error: "Sandbox payment declined as requested for testing." },
        { status: 402 }
      );
    }

    let paymentId = parsed.data.razorpayPaymentId;
    const signature = parsed.data.razorpaySignature;

    if (!order.isSandbox && order.amountPaise > 0) {
      const secret = process.env.RAZORPAY_KEY_SECRET;
      if (!secret || !paymentId || !signature) {
        return NextResponse.json(
          { error: "Missing Razorpay payment signature." },
          { status: 400 }
        );
      }
      const valid = verifyRazorpayPaymentSignature(
        parsed.data.razorpayOrderId,
        paymentId,
        signature,
        secret
      );
      if (!valid) {
        return NextResponse.json(
          { error: "Payment signature verification failed." },
          { status: 400 }
        );
      }
    } else {
      paymentId = paymentId || `pay_sandbox_${generateRandomToken(6)}`;
    }

    const result = await fulfillPaymentOrder({
      paymentOrderId: order.id,
      razorpayPaymentId: paymentId,
      razorpaySignature: signature,
      method: parsed.data.method,
    });

    return NextResponse.json({
      verified: true,
      duplicate: result.duplicate,
      tickets: result.tickets,
    });
  } catch (err) {
    console.error("Verify payment error:", err);
    return NextResponse.json({ error: "Payment verification failed." }, { status: 500 });
  }
}
