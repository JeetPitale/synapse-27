import { describe, it, expect } from "vitest";
import crypto from "crypto";
import { RoleName } from "@prisma/client";
import {
  buildSignedQrPayload,
  checkRateLimit,
  createQrTicketSignature,
  sanitizeText,
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
  verifySignedQrToken,
} from "@/lib/security";
import {
  canAccessAdminSection,
  generateSynapseId,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth";

describe("Security, Auth, QR & Payment Crypto", () => {
  it("hashes and verifies passwords with bcrypt", async () => {
    const hash = await hashPassword("BlackPearl2027!");
    expect(await verifyPassword("BlackPearl2027!", hash)).toBe(true);
    expect(await verifyPassword("WrongPassword!", hash)).toBe(false);
  });

  it("signs and verifies JWT session tokens", async () => {
    const token = await signSessionToken({
      userId: "user_1",
      email: "voyager@daiict.ac.in",
      role: RoleName.PARTICIPANT,
      synapseId: "SYN27-ABC123",
    });
    const decoded = await verifySessionToken(token);
    expect(decoded?.synapseId).toBe("SYN27-ABC123");
    expect(decoded?.role).toBe(RoleName.PARTICIPANT);
  });

  it("generates properly formatted Synapse IDs", () => {
    const id = generateSynapseId();
    expect(id).toMatch(/^SYN27-[A-Z2-9]{6}$/);
  });

  it("enforces RBAC per committee role", () => {
    expect(canAccessAdminSection(RoleName.SUPER_ADMIN, "audit")).toBe(true);
    expect(canAccessAdminSection(RoleName.EVENT_COORDINATOR, "events")).toBe(true);
    expect(canAccessAdminSection(RoleName.EVENT_COORDINATOR, "payments")).toBe(false);
    expect(canAccessAdminSection(RoleName.FINANCE_TEAM, "payments")).toBe(true);
    expect(canAccessAdminSection(RoleName.FINANCE_TEAM, "events")).toBe(false);
    expect(canAccessAdminSection(RoleName.CHECKIN_VOLUNTEER, "checkin")).toBe(true);
    expect(canAccessAdminSection(RoleName.CHECKIN_VOLUNTEER, "overview")).toBe(false);
    expect(canAccessAdminSection(RoleName.PARTICIPANT, "overview")).toBe(false);
  });

  it("sanitizes XSS payloads from text input", () => {
    const clean = sanitizeText('<script>alert("xss")</script><b>Ahoy Crew</b>');
    expect(clean).toBe("Ahoy Crew");
  });

  it("builds and verifies HMAC-signed QR ticket payloads", () => {
    const { payloadString, signature } = buildSignedQrPayload(
      "SYN27-PASS-1234ABCD",
      "user_1",
      "pass_1"
    );
    const decoded = verifySignedQrToken(payloadString);
    expect(decoded?.ticketCode).toBe("SYN27-PASS-1234ABCD");
    const expected = createQrTicketSignature("SYN27-PASS-1234ABCD", "user_1", "pass_1");
    expect(expected).toBe(signature);
    expect(expected.startsWith(decoded!.signaturePrefix!)).toBe(true);
  });

  it("verifies Razorpay payment & webhook HMAC signatures", () => {
    const secret = "test_secret_123";
    const orderId = "order_123";
    const paymentId = "pay_456";
    const sig = crypto
      .createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    expect(verifyRazorpayPaymentSignature(orderId, paymentId, sig, secret)).toBe(true);
    expect(verifyRazorpayPaymentSignature(orderId, paymentId, "bad_sig", secret)).toBe(false);

    const rawBody = JSON.stringify({ event: "payment.captured" });
    const whSig = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    expect(verifyRazorpayWebhookSignature(rawBody, whSig, secret)).toBe(true);
  });

  it("enforces rate limit window", () => {
    const key = `test-rate-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(false);
  });
});
