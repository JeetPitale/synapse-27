import { describe, it, expect, afterAll } from "vitest";
import { PaymentStatus, TicketStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { fulfillPaymentOrder } from "@/lib/payments";
import { generateRandomToken } from "@/lib/security";

describe("PostgreSQL Workflow Integration (Registrations, Idempotent Payments & Check-In)", () => {
  const createdOrderIds: string[] = [];

  afterAll(async () => {
    for (const orderId of createdOrderIds) {
      await prisma.checkIn.deleteMany({
        where: { ticket: { paymentOrderId: orderId } },
      });
      await prisma.ticket.deleteMany({ where: { paymentOrderId: orderId } });
      await prisma.payment.deleteMany({ where: { paymentOrderId: orderId } });
      await prisma.paymentOrder.deleteMany({ where: { id: orderId } });
    }
    await prisma.$disconnect();
  });

  it("verifies seeded festival data and roles exist", async () => {
    const config = await prisma.festivalConfiguration.findUnique({
      where: { id: "primary" },
    });
    expect(config?.festivalName).toBe("Synapse ’27");
    expect(config?.proposedDatesLabel).toBe("4–7 March 2027");

    const categories = await prisma.eventCategory.count();
    expect(categories).toBe(5);
  });

  it("fulfills a sandbox pass order idempotently and prevents duplicate webhook minting", async () => {
    const user = await prisma.user.findUnique({
      where: { email: "sailor@daiict.ac.in" },
    });
    const pass = await prisma.passCategory.findFirst();
    expect(user).toBeTruthy();
    expect(pass).toBeTruthy();

    const initialSold = pass!.soldCount;

    const order = await prisma.paymentOrder.create({
      data: {
        orderCode: `SYN27-TEST-${generateRandomToken(4).toUpperCase()}`,
        razorpayOrderId: `order_test_${generateRandomToken(5)}`,
        userId: user!.id,
        passCategoryId: pass!.id,
        quantity: 1,
        amountPaise: 50000,
        isSandbox: true,
        idempotencyKey: `idem_test_${generateRandomToken(6)}`,
      },
    });
    createdOrderIds.push(order.id);

    const paymentId = `pay_test_${generateRandomToken(5)}`;
    const webhookId = `evt_test_${generateRandomToken(5)}`;

    const first = await fulfillPaymentOrder({
      paymentOrderId: order.id,
      razorpayPaymentId: paymentId,
      method: "upi",
      webhookEventId: webhookId,
    });
    expect(first.duplicate).toBe(false);
    expect(first.tickets.length).toBe(1);

    // Replay duplicate webhook — must be idempotent!
    const second = await fulfillPaymentOrder({
      paymentOrderId: order.id,
      razorpayPaymentId: paymentId,
      method: "upi",
      webhookEventId: webhookId,
    });
    expect(second.duplicate).toBe(true);

    const updatedPass = await prisma.passCategory.findUnique({
      where: { id: pass!.id },
    });
    expect(updatedPass!.soldCount).toBe(initialSold + 1);

    const refreshedOrder = await prisma.paymentOrder.findUnique({
      where: { id: order.id },
    });
    expect(refreshedOrder?.status).toBe(PaymentStatus.CAPTURED);

    // Restore soldCount for clean demo state
    await prisma.passCategory.update({
      where: { id: pass!.id },
      data: { soldCount: initialSold },
    });
  });

  it("prevents duplicate check-ins at database unique constraint level", async () => {
    const volunteer = await prisma.user.findUnique({
      where: { email: "checkin@synapse.daiict.ac.in" },
    });
    const user = await prisma.user.findUnique({
      where: { email: "sailor@daiict.ac.in" },
    });
    const pass = await prisma.passCategory.findFirst();

    const order = await prisma.paymentOrder.create({
      data: {
        orderCode: `SYN27-CHK-${generateRandomToken(4).toUpperCase()}`,
        razorpayOrderId: `order_chk_${generateRandomToken(5)}`,
        userId: user!.id,
        passCategoryId: pass!.id,
        quantity: 1,
        amountPaise: 0,
        isSandbox: true,
        idempotencyKey: `idem_chk_${generateRandomToken(6)}`,
      },
    });
    createdOrderIds.push(order.id);

    const ticket = await prisma.ticket.create({
      data: {
        ticketCode: `SYN27-PASS-${generateRandomToken(4).toUpperCase()}`,
        qrPayload: "{}",
        qrSignature: "sig",
        userId: user!.id,
        passCategoryId: pass!.id,
        paymentOrderId: order.id,
        status: TicketStatus.ACTIVE,
      },
    });

    await prisma.checkIn.create({
      data: {
        ticketId: ticket.id,
        volunteerId: volunteer!.id,
        gateName: "Main Harbour Gate",
      },
    });

    await expect(
      prisma.checkIn.create({
        data: {
          ticketId: ticket.id,
          volunteerId: volunteer!.id,
          gateName: "Main Harbour Gate",
        },
      })
    ).rejects.toThrow();
  });
});
