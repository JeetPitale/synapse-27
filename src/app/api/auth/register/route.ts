import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { RoleName } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  generateSynapseId,
  hashPassword,
  setSessionCookie,
} from "@/lib/auth";
import {
  checkRateLimit,
  generateRandomToken,
  hashIp,
  sanitizeText,
} from "@/lib/security";
import { sendTransactionalEmail } from "@/lib/email";

const registerSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email().max(150),
  password: z.string().min(8).max(128),
  mobile: z.string().min(7).max(20).optional().or(z.literal("")),
  college: z.string().min(2).max(150).optional().or(z.literal("")),
  course: z.string().max(100).optional().or(z.literal("")),
  yearOfStudy: z.string().max(40).optional().or(z.literal("")),
  city: z.string().max(80).optional().or(z.literal("")),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const limit = checkRateLimit(`register:${hashIp(ip)}`, 10, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid registration details", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const participantRole = await prisma.role.findUnique({
      where: { name: RoleName.PARTICIPANT },
    });
    if (!participantRole) {
      return NextResponse.json(
        { error: "System roles not initialised." },
        { status: 500 }
      );
    }

    let synapseId = generateSynapseId();
    for (let i = 0; i < 5; i++) {
      const collision = await prisma.user.findUnique({ where: { synapseId } });
      if (!collision) break;
      synapseId = generateSynapseId();
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const verifyToken = generateRandomToken(24);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email,
          passwordHash,
          synapseId,
          roleId: participantRole.id,
          emailVerified: false,
          profile: {
            create: {
              fullName: sanitizeText(parsed.data.fullName),
              mobile: parsed.data.mobile ? sanitizeText(parsed.data.mobile) : null,
              college: parsed.data.college ? sanitizeText(parsed.data.college) : null,
              course: parsed.data.course ? sanitizeText(parsed.data.course) : null,
              yearOfStudy: parsed.data.yearOfStudy
                ? sanitizeText(parsed.data.yearOfStudy)
                : null,
              city: parsed.data.city ? sanitizeText(parsed.data.city) : null,
            },
          },
          verificationTokens: {
            create: {
              token: verifyToken,
              expiresAt,
            },
          },
        },
        include: {
          role: true,
          profile: true,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: created.id,
          action: "USER_REGISTERED",
          entityType: "User",
          entityId: created.id,
          ipAddress: hashIp(ip),
        },
      });

      return created;
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const verifyUrl = `${appUrl}/auth/verify-email?token=${verifyToken}`;

    await sendTransactionalEmail({
      to: email,
      subject: "Verify your Synapse ’27 Crew Pass",
      text: `Ahoy ${user.profile?.fullName}! Your Synapse ID is ${synapseId}. Verify your email here: ${verifyUrl}`,
      html: `<p>Ahoy <strong>${user.profile?.fullName}</strong>,</p><p>Your Synapse ’27 ID is <strong>${synapseId}</strong>.</p><p><a href="${verifyUrl}">Click here to verify your email</a></p>`,
    });

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      role: user.role.name,
      synapseId: user.synapseId,
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          synapseId: user.synapseId,
          emailVerified: user.emailVerified,
          role: user.role.name,
          profile: user.profile,
        },
        devVerificationUrl:
          process.env.NODE_ENV !== "production" ? verifyUrl : undefined,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json(
      { error: "Unable to complete registration." },
      { status: 500 }
    );
  }
}
