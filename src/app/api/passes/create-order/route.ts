import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import Razorpay from "razorpay";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateRandomToken } from "@/lib/security";

const createOrderSchema = z.object({
  passCategoryId: z.string().min(1),
  quantity: z.number().int().min(1).max(5).default(1),
  idempotencyKey: z.string().min(8).max(100),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to book a pass." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid pass booking payload." }, { status: 400 });
    }

    const { passCategoryId, quantity, idempotencyKey } = parsed.data;

    const existingOrder = await prisma.paymentOrder.findUnique({
      where: { idempotencyKey },
      include: { passCategory: true },
    });
    if (existingOrder) {
      return NextResponse.json({
        order: existingOrder,
        sandboxMode: existingOrder.isSandbox,
        razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || null,
      });
    }

    const pass = await prisma.passCategory.findUnique({
      where: { id: passCategoryId },
    });

    if (!pass || !pass.isApproved || !pass.isActive) {
      return NextResponse.json(
        { error: "This pass category is not currently open for booking." },
        { status: 400 }
      );
    }

    if (pass.soldCount + quantity > pass.totalQuota) {
      return NextResponse.json(
        { error: "Requested pass quantity exceeds remaining quota." },
        { status: 409 }
      );
    }

    const amountPaise = pass.priceInr * quantity * 100;
    const orderCode = `SYN27-ORD-${generateRandomToken(4).toUpperCase()}`;

    const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
    const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;
    const isSandbox =
      process.env.RAZORPAY_SANDBOX_MODE !== "false" ||
      !razorpayKeyId ||
      !razorpayKeySecret;

    let razorpayOrderId = `order_sandbox_${generateRandomToken(6)}`;

    if (!isSandbox && razorpayKeyId && razorpayKeySecret && amountPaise > 0) {
      const rzp = new Razorpay({
        key_id: razorpayKeyId,
        key_secret: razorpayKeySecret,
      });
      const created = await rzp.orders.create({
        amount: amountPaise,
        currency: "INR",
        receipt: orderCode,
        notes: {
          userId: user.id,
          synapseId: user.synapseId,
          passSlug: pass.slug,
        },
      });
      razorpayOrderId = created.id;
    }

    const order = await prisma.paymentOrder.create({
      data: {
        orderCode,
        razorpayOrderId,
        userId: user.id,
        passCategoryId: pass.id,
        quantity,
        amountPaise,
        currency: "INR",
        isSandbox,
        idempotencyKey,
      },
      include: { passCategory: true },
    });

    return NextResponse.json(
      {
        order,
        sandboxMode: isSandbox,
        razorpayKeyId: isSandbox ? null : process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || razorpayKeyId,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create payment order error:", err);
    return NextResponse.json({ error: "Unable to create payment order." }, { status: 500 });
  }
}
