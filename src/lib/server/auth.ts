import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { getSql, isDatabaseConfigured } from "./db";
import { ensureDatabaseSchema } from "./schema";

export const SESSION_COOKIE_NAME = "applykit_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
const EXPIRED_SESSION_CLEANUP_CHANCE = 0.08;

export type UserRole = "user" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  plan: string;
  role: UserRole;
  preferredLocale?: "en" | "ar";
  preferredTheme?: "system" | "light" | "dark";
}

interface UserSessionRow {
  id: string;
  name: string;
  email: string;
  created_at: string;
  plan: string | null;
  role: string | null;
  preferred_locale?: string | null;
  preferred_theme?: string | null;
}

export function createId() {
  return randomUUID();
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function normalizeUserRole(role?: string | null): UserRole {
  return role === "admin" ? "admin" : "user";
}

export function serializeAuthUser(row: UserSessionRow): AuthUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt: new Date(row.created_at).toISOString(),
    plan: row.plan || "free",
    role: normalizeUserRole(row.role),
    preferredLocale: normalizePreferredLocale(row.preferred_locale),
    preferredTheme: normalizePreferredTheme(row.preferred_theme)
  };
}

export function publicUser(user: AuthUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    plan: user.plan,
    role: user.role,
    preferredLocale: user.preferredLocale || "en",
    preferredTheme: user.preferredTheme || "system"
  };
}

export async function getCurrentUser() {
  if (!isDatabaseConfigured()) return null;

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  maybeCleanupExpiredSessions();

  try {
    const sql = getSql();
    const tokenHash = hashToken(token);
    const rows = (await sql`
      select u.id, u.name, u.email, u.plan, u.role, u.preferred_locale, u.preferred_theme, u.created_at
      from auth_sessions s
      inner join auth_users u on u.id = s.user_id
      where s.token_hash = ${tokenHash}
        and s.expires_at > now()
      limit 1
    `) as UserSessionRow[];

    const user = rows[0];
    return user ? serializeAuthUser(user) : null;
  } catch (error) {
    console.error("Current user lookup failed", error);
    return null;
  }
}

export async function requireCurrentUser() {
  const user = await getCurrentUser();
  if (!user) throw new AuthenticationRequiredError();
  return user;
}

export async function createSession(userId: string) {
  await ensureDatabaseSchema();

  const sql = getSql();
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  const sessionId = createId();
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000).toISOString();

  await sql`
    insert into auth_sessions (id, user_id, token_hash, expires_at)
    values (${sessionId}, ${userId}, ${tokenHash}, ${expiresAt})
  `;

  return token;
}

export async function destroyCurrentSession() {
  if (!isDatabaseConfigured()) return;

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return;

  const sql = getSql();
  await sql`delete from auth_sessions where token_hash = ${hashToken(token)}`;
}

export function attachSessionCookie(response: NextResponse, token: string) {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0
  });
}

export class AuthenticationRequiredError extends Error {
  constructor() {
    super("Authentication is required.");
    this.name = "AuthenticationRequiredError";
  }
}

function hashToken(token: string) {
  const secret = process.env.AUTH_SECRET || "applykit-dev-secret-change-me";
  return createHash("sha256").update(`${secret}:${token}`).digest("hex");
}

export function normalizePreferredLocale(value?: string | null): "en" | "ar" {
  return value === "ar" ? "ar" : "en";
}

export function normalizePreferredTheme(value?: string | null): "system" | "light" | "dark" {
  return value === "light" || value === "dark" ? value : "system";
}

function maybeCleanupExpiredSessions() {
  if (Math.random() > EXPIRED_SESSION_CLEANUP_CHANCE) return;

  const sql = getSql();
  void sql`delete from auth_sessions where expires_at <= now()`.catch(() => undefined);
}
