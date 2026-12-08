import { PaymentStatus } from "@prisma/client";
import { prisma } from "./prisma";
import { buildSignedQrPayload, generateRandomToken } from "./security";
import { sendTransactionalEmail } from "./email";

export async function fulfillPaymentOrder(params: {
  paymentOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature?: string;
  method?: string;
  webhookEventId?: string;
  rawPayload?: unknown;
}) {
  const {
    paymentOrderId,
    razorpayPaymentId,
    razorpaySignature,
    method,
    webhookEventId,
    rawPayload,
  } = params;

  const result = await prisma.$transaction(async (tx) => {
    if (webhookEventId) {
      const existingWebhook = await tx.payment.findUnique({
        where: { webhookEventId },
      });
      if (existingWebhook) {
        const tickets = await tx.ticket.findMany({
          where: { paymentOrderId },
          include: { passCategory: true },
        });
        return { duplicate: true, tickets };
      }
    }

    const order = await tx.paymentOrder.findUnique({
      where: { id: paymentOrderId },
      include: {
        passCategory: true,
        user: { include: { profile: true } },
        tickets: { include: { passCategory: true } },
      },
    });

    if (!order) {
      throw new Error("ORDER_NOT_FOUND");
    }

    if (order.status === PaymentStatus.CAPTURED) {
      return { duplicate: true, tickets: order.tickets, order };
    }

    const duplicatePayment = await tx.payment.findUnique({
      where: { razorpayPaymentId },
    });
    if (duplicatePayment) {
      return { duplicate: true, tickets: order.tickets, order };
    }

    if (
      order.passCategory.soldCount + order.quantity >
      order.passCategory.totalQuota
    ) {
      throw new Error("PASS_QUOTA_EXCEEDED");
    }

    await tx.paymentOrder.update({
      where: { id: order.id },
      data: { status: PaymentStatus.CAPTURED },
    });

    await tx.payment.create({
      data: {
        paymentOrderId: order.id,
        userId: order.userId,
        razorpayPaymentId,
        razorpaySignature: razorpaySignature || null,
        method: method || "sandbox",
        amountPaise: order.amountPaise,
        currency: order.currency,
        status: PaymentStatus.CAPTURED,
        webhookEventId: webhookEventId || null,
        reconciled: true,
        reconciledAt: new Date(),
        rawPayload: rawPayload ? JSON.parse(JSON.stringify(rawPayload)) : undefined,
      },
    });

    await tx.passCategory.update({
      where: { id: order.passCategoryId },
      data: { soldCount: { increment: order.quantity } },
    });

    const createdTickets = [];
    for (let i = 0; i < order.quantity; i++) {
      const ticketCode = `SYN27-PASS-${generateRandomToken(4).toUpperCase()}`;
      const { payloadString, signature } = buildSignedQrPayload(
        ticketCode,
        order.userId,
        order.passCategoryId
      );
      const t = await tx.ticket.create({
        data: {
          ticketCode,
          qrPayload: payloadString,
          qrSignature: signature,
          userId: order.userId,
          passCategoryId: order.passCategoryId,
          paymentOrderId: order.id,
        },
        include: { passCategory: true },
      });
      createdTickets.push(t);
    }

    await tx.auditLog.create({
      data: {
        actorId: order.userId,
        action: "PASS_PAYMENT_CAPTURED",
        entityType: "PaymentOrder",
        entityId: order.id,
        details: {
          orderCode: order.orderCode,
          passSlug: order.passCategory.slug,
          quantity: order.quantity,
          ticketCodes: createdTickets.map((t) => t.ticketCode),
        },
      },
    });

    return { duplicate: false, tickets: createdTickets, order };
  });

  if (!result.duplicate && result.order) {
    await sendTransactionalEmail({
      to: result.order.user.email,
      subject: `Synapse ’27 Boarding Pass Confirmed — ${result.order.passCategory.name}`,
      text: `Ahoy ${result.order.user.profile?.fullName || result.order.user.synapseId}! Your boarding pass (${result.order.passCategory.name}) is confirmed. Ticket codes: ${result.tickets.map((t) => t.ticketCode).join(", ")}. Access your QR tickets inside My Voyage.`,
      html: `<p>Ahoy <strong>${result.order.user.profile?.fullName || result.order.user.synapseId}</strong>,</p><p>Your <strong>${result.order.passCategory.name}</strong> boarding pass is confirmed.</p><p>Ticket Code(s): <strong>${result.tickets.map((t) => t.ticketCode).join(", ")}</strong></p>`,
    });
  }

  return result;
}
