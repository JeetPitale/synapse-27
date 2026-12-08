import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { RoleName } from "@prisma/client";
import { prisma } from "./prisma";

const SESSION_COOKIE = "synapse27_session";
const SECRET_BYTES = new TextEncoder().encode(
  process.env.AUTH_SESSION_SECRET || "synapse27-dev-session-secret-change-in-production"
);

export interface SessionPayload {
  userId: string;
  email: string;
  role: RoleName;
  synapseId: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET_BYTES);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET_BYTES);
    if (
      typeof payload.userId === "string" &&
      typeof payload.email === "string" &&
      typeof payload.role === "string" &&
      typeof payload.synapseId === "string"
    ) {
      return {
        userId: payload.userId,
        email: payload.email,
        role: payload.role as RoleName,
        synapseId: payload.synapseId,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload) {
  const token = await signSessionToken(payload);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      role: true,
      profile: true,
    },
  });
  if (!user || !user.isActive) return null;
  return user;
}

export function isStaffRole(role: RoleName): boolean {
  return role !== RoleName.PARTICIPANT;
}

export function canAccessAdminSection(
  role: RoleName,
  section:
    | "overview"
    | "events"
    | "schedule"
    | "artists"
    | "passes"
    | "sponsors"
    | "team"
    | "gallery"
    | "announcements"
    | "faqs"
    | "config"
    | "registrations"
    | "payments"
    | "checkin"
    | "enquiries"
    | "audit"
): boolean {
  if (role === RoleName.SUPER_ADMIN) return true;
  switch (role) {
    case RoleName.EVENT_COORDINATOR:
      return ["overview", "events", "schedule", "registrations", "announcements"].includes(section);
    case RoleName.FINANCE_TEAM:
      return ["overview", "passes", "payments", "sponsors", "enquiries"].includes(section);
    case RoleName.CONTENT_MANAGER:
      return [
        "overview",
        "artists",
        "sponsors",
        "team",
        "gallery",
        "announcements",
        "faqs",
        "config",
      ].includes(section);
    case RoleName.CHECKIN_VOLUNTEER:
      return ["checkin"].includes(section);
    default:
      return false;
  }
}

export function generateSynapseId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `SYN27-${code}`;
}

export function generateTeamInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "CREW-";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}
