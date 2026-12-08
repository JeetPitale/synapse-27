import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sanitizeText } from "@/lib/security";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      synapseId: user.synapseId,
      emailVerified: user.emailVerified,
      role: user.role.name,
      roleLabel: user.role.label,
      profile: user.profile,
    },
  });
}

const profileSchema = z.object({
  fullName: z.string().min(2).max(100),
  mobile: z.string().max(20).optional().or(z.literal("")),
  college: z.string().max(150).optional().or(z.literal("")),
  course: z.string().max(100).optional().or(z.literal("")),
  yearOfStudy: z.string().max(40).optional().or(z.literal("")),
  city: z.string().max(80).optional().or(z.literal("")),
});

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = await req.json();
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid profile fields." }, { status: 400 });
  }

  const updated = await prisma.userProfile.upsert({
    where: { userId: user.id },
    update: {
      fullName: sanitizeText(parsed.data.fullName),
      mobile: parsed.data.mobile ? sanitizeText(parsed.data.mobile) : null,
      college: parsed.data.college ? sanitizeText(parsed.data.college) : null,
      course: parsed.data.course ? sanitizeText(parsed.data.course) : null,
      yearOfStudy: parsed.data.yearOfStudy ? sanitizeText(parsed.data.yearOfStudy) : null,
      city: parsed.data.city ? sanitizeText(parsed.data.city) : null,
    },
    create: {
      userId: user.id,
      fullName: sanitizeText(parsed.data.fullName),
      mobile: parsed.data.mobile ? sanitizeText(parsed.data.mobile) : null,
      college: parsed.data.college ? sanitizeText(parsed.data.college) : null,
      course: parsed.data.course ? sanitizeText(parsed.data.course) : null,
      yearOfStudy: parsed.data.yearOfStudy ? sanitizeText(parsed.data.yearOfStudy) : null,
      city: parsed.data.city ? sanitizeText(parsed.data.city) : null,
    },
  });

  return NextResponse.json({ profile: updated });
}
