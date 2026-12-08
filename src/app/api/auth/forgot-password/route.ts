import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, generateRandomToken, hashIp } from "@/lib/security";
import { sendTransactionalEmail } from "@/lib/email";

const schema = z.object({ email: z.string().email() });

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const limit = checkRateLimit(`forgot:${hashIp(ip)}`, 8, 60_000);
    if (!limit.allowed) {
      return NextResponse.json({ error: "Please wait before trying again." }, { status: 429 });
    }

    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid email required." }, { status: 400 });
    }

    const email = parsed.data.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });

    let devResetUrl: string | undefined;
    if (user && user.isActive) {
      const token = generateRandomToken(24);
      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          token,
          expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        },
      });
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const resetUrl = `${appUrl}/auth/reset-password?token=${token}`;
      if (process.env.NODE_ENV !== "production") {
        devResetUrl = resetUrl;
      }

      await sendTransactionalEmail({
        to: email,
        subject: "Synapse ’27 — Password Recovery Compass",
        text: `Reset your Synapse '27 password within 1 hour: ${resetUrl}`,
        html: `<p>Reset your Synapse ’27 password within 1 hour:</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
      });
    }

    return NextResponse.json({
      message:
        "If an account matches that email, a password recovery link has been dispatched.",
      devResetUrl,
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json({ error: "Unable to process request." }, { status: 500 });
  }
}
