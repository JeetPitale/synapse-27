import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, hashIp, sanitizeText } from "@/lib/security";
import { sendTransactionalEmail } from "@/lib/email";

const contactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(150),
  subject: z.string().min(3).max(150),
  category: z.string().min(2).max(60),
  message: z.string().min(10).max(2000),
  website: z.string().optional(), // honeypot
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const ipHash = hashIp(ip);
    const limit = checkRateLimit(`contact:${ipHash}`, 5, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many messages sent. Please try again in a minute." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please fill in all fields accurately." },
        { status: 400 }
      );
    }

    // Honeypot spam filter
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const enquiry = await prisma.contactEnquiry.create({
      data: {
        name: sanitizeText(parsed.data.name),
        email: parsed.data.email.trim().toLowerCase(),
        subject: sanitizeText(parsed.data.subject),
        category: sanitizeText(parsed.data.category),
        message: sanitizeText(parsed.data.message),
        ipHash,
      },
    });

    await sendTransactionalEmail({
      to: process.env.SUPPORT_EMAIL || "jeetpitale.synapse@gmail.com",
      subject: `[Synapse ’27 Contact] ${enquiry.category}: ${enquiry.subject}`,
      text: `From: ${enquiry.name} (${enquiry.email})\n\n${enquiry.message}`,
      html: `<p><strong>From:</strong> ${enquiry.name} (${enquiry.email})</p><p><strong>Category:</strong> ${enquiry.category}</p><p>${enquiry.message}</p>`,
    });

    return NextResponse.json({ ok: true, id: enquiry.id }, { status: 201 });
  } catch (err) {
    console.error("Contact enquiry error:", err);
    return NextResponse.json({ error: "Unable to dispatch message." }, { status: 500 });
  }
}
