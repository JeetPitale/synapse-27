import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, hashIp, sanitizeText } from "@/lib/security";
import { sendTransactionalEmail } from "@/lib/email";

const sponsorSchema = z.object({
  contactName: z.string().min(2).max(100),
  organisationName: z.string().min(2).max(150),
  email: z.string().email().max(150),
  phone: z.string().max(25).optional().or(z.literal("")),
  preferredTier: z.string().min(2).max(60),
  message: z.string().min(10).max(2000),
  website: z.string().optional(), // honeypot
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const ipHash = hashIp(ip);
    const limit = checkRateLimit(`sponsor:${ipHash}`, 5, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many enquiries sent. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = sponsorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required sponsorship fields." },
        { status: 400 }
      );
    }

    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const enquiry = await prisma.sponsorshipEnquiry.create({
      data: {
        contactName: sanitizeText(parsed.data.contactName),
        organisationName: sanitizeText(parsed.data.organisationName),
        email: parsed.data.email.trim().toLowerCase(),
        phone: parsed.data.phone ? sanitizeText(parsed.data.phone) : null,
        preferredTier: sanitizeText(parsed.data.preferredTier),
        message: sanitizeText(parsed.data.message),
        ipHash,
      },
    });

    await sendTransactionalEmail({
      to: "jeetpitale.synapse@gmail.com",
      subject: `[Royal Alliance Enquiry] ${enquiry.organisationName} — ${enquiry.preferredTier}`,
      text: `Contact: ${enquiry.contactName} (${enquiry.email}, ${enquiry.phone || "N/A"})\nTier: ${enquiry.preferredTier}\n\n${enquiry.message}`,
      html: `<p><strong>Organisation:</strong> ${enquiry.organisationName}</p><p><strong>Contact:</strong> ${enquiry.contactName} (${enquiry.email})</p><p><strong>Preferred Tier:</strong> ${enquiry.preferredTier}</p><p>${enquiry.message}</p>`,
    });

    return NextResponse.json({ ok: true, id: enquiry.id }, { status: 201 });
  } catch (err) {
    console.error("Sponsorship enquiry error:", err);
    return NextResponse.json({ error: "Unable to submit sponsorship enquiry." }, { status: 500 });
  }
}
