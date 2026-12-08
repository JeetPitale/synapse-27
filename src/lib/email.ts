import nodemailer from "nodemailer";

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    return null;
  }
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass },
  });
}

export async function sendTransactionalEmail(msg: EmailMessage): Promise<{
  delivered: boolean;
  mode: "smtp" | "dev-log";
}> {
  const transporter = getTransporter();
  if (!transporter) {
    if (process.env.NODE_ENV !== "test") {
      console.info(
        `[SYNAPSE27 DEV EMAIL] To: ${msg.to} | Subject: ${msg.subject}\n${msg.text}`
      );
    }
    return { delivered: true, mode: "dev-log" };
  }

  await transporter.sendMail({
    from: process.env.SMTP_FROM || "Synapse '27 <noreply@synapse.daiict.ac.in>",
    to: msg.to,
    subject: msg.subject,
    text: msg.text,
    html: msg.html,
  });

  return { delivered: true, mode: "smtp" };
}
