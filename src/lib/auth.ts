import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import crypto from "node:crypto";

const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || "dev-marathon-auth-secret-change-in-production"
);

export const PARTICIPANT_COOKIE = "mr_participant_session";
export const ADMIN_COOKIE = "mr_admin_session";

export interface ParticipantSession {
  type: "participant";
  identifier: string;
  participantIds: number[];
}

export interface AdminSession {
  type: "admin";
  adminId: number;
  email: string;
  name: string;
  role: "super_admin" | "organizer";
}

export async function signToken(payload: ParticipantSession | AdminSession, expiresIn = "7d") {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(SECRET);
}

export async function verifyToken<T>(token: string): Promise<T | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as unknown as T;
  } catch {
    return null;
  }
}

export async function getParticipantSession(): Promise<ParticipantSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(PARTICIPANT_COOKIE)?.value;
  if (!token) return null;
  const session = await verifyToken<ParticipantSession>(token);
  if (!session || session.type !== "participant") return null;
  return session;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  const session = await verifyToken<AdminSession>(token);
  if (!session || session.type !== "admin") return null;
  return session;
}

export function hashOtp(code: string): string {
  return crypto.createHmac("sha256", SECRET).update(code).digest("hex");
}

export function generateNumericOtp(): string {
  return String(crypto.randomInt(100000, 999999));
}
