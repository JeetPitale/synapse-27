import crypto from "crypto";

const QR_SECRET =
  process.env.QR_SIGNING_SECRET || "synapse27-dev-qr-hmac-secret-change-in-production";

/**
 * Strip dangerous HTML/script patterns from user-supplied text before persistence.
 */
export function sanitizeText(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<\/?[^>]+(>|$)/g, "")
    .trim();
}

export function hashIp(ip: string | null | undefined): string {
  const value = ip || "unknown";
  return crypto.createHash("sha256").update(value).digest("hex").slice(0, 16);
}

type RateBucket = { count: number; resetAt: number };
const rateMap = new Map<string, RateBucket>();

/**
 * Lightweight sliding-window in-memory rate limiter for API routes.
 */
export function checkRateLimit(
  key: string,
  limit = 15,
  windowMs = 60_000
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  const existing = rateMap.get(key);
  if (!existing || existing.resetAt <= now) {
    rateMap.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }
  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }
  existing.count += 1;
  return { allowed: true, remaining: limit - existing.count, retryAfterSeconds: 0 };
}

export function createQrTicketSignature(ticketCode: string, userId: string, passId: string): string {
  const payload = `${ticketCode}|${userId}|${passId}`;
  return crypto.createHmac("sha256", QR_SECRET).update(payload).digest("hex");
}

export function buildSignedQrPayload(ticketCode: string, userId: string, passId: string): {
  payloadString: string;
  signature: string;
} {
  const signature = createQrTicketSignature(ticketCode, userId, passId);
  const payloadString = JSON.stringify({
    v: 1,
    t: ticketCode,
    u: userId,
    p: passId,
    s: signature.slice(0, 24),
  });
  return { payloadString, signature };
}

export function verifySignedQrToken(
  rawInput: string
): { ticketCode: string; signaturePrefix?: string } | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Support either JSON QR payload or direct ticket code entry (e.g., SYN27-PASS-XXXX)
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as {
        t?: string;
        s?: string;
      };
      if (typeof parsed.t === "string" && parsed.t.length > 4) {
        return {
          ticketCode: parsed.t,
          signaturePrefix: typeof parsed.s === "string" ? parsed.s : undefined,
        };
      }
      return null;
    } catch {
      return null;
    }
  }
  return { ticketCode: trimmed };
}

export function verifyRazorpayPaymentSignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string,
  secret: string
): boolean {
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(razorpaySignature, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string,
  webhookSecret: string
): boolean {
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signature, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function generateRandomToken(bytes = 24): string {
  return crypto.randomBytes(bytes).toString("hex");
}
