import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import crypto from "crypto";
import { verifySessionJWT, signSessionJWT, SessionPayload } from "./jwt";
import { UserRole } from "@/types";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { RefreshToken } from "@/models/RefreshToken";

export const SESSION_COOKIE_NAME = "blood_lagbe_session";
export const REFRESH_COOKIE_NAME = "blood_lagbe_refresh";

export const ACCESS_TOKEN_MAX_AGE_SEC = 15 * 60; // 15 minutes
export const REFRESH_TOKEN_MAX_AGE_SEC = 7 * 24 * 60 * 60; // 7 days

export function hashRefreshToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

/**
 * Fast stateless session verification from Access JWT cookie (no DB roundtrip)
 */
export async function getServerSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) return null;

  return verifySessionJWT(token);
}

/**
 * Stateful session validation against MongoDB (Fail-Closed).
 * Ensures user is not blocked, exists, tokenVersion matches, and 2FA requirement is satisfied.
 */
export async function getValidatedSession(): Promise<SessionPayload | null> {
  const session = await getServerSession();
  if (!session) return null;

  try {
    await connectDB();
    const userDoc = await User.findById(session.userId)
      .select("role status tokenVersion isEmailVerified name bloodGroup district twoFactorEnabled")
      .lean();

    if (!userDoc || userDoc.status === "Blocked") {
      return null;
    }

    if (
      session.tokenVersion !== undefined &&
      userDoc.tokenVersion !== undefined &&
      session.tokenVersion !== userDoc.tokenVersion
    ) {
      return null;
    }

    // If user has 2FA enabled on account, the access token MUST carry twoFactorVerified=true
    if (userDoc.twoFactorEnabled && !session.twoFactorVerified) {
      return null;
    }

    return {
      ...session,
      name: userDoc.name || session.name,
      role: userDoc.role as UserRole,
      bloodGroup: userDoc.bloodGroup || session.bloodGroup,
      district: userDoc.district || session.district,
      isEmailVerified: userDoc.isEmailVerified,
      tokenVersion: userDoc.tokenVersion,
      twoFactorEnabled: Boolean(userDoc.twoFactorEnabled),
    };
  } catch (err) {
    console.error("Session DB validation error (fail-closed):", err instanceof Error ? err.message : "unknown");
    return null;
  }
}

export const getSession = getServerSession;

/**
 * Issues a short-lived 15m Access JWT and a 7d rotating opaque Refresh Token stored hashed in MongoDB.
 */
export async function issueSessionTokens({
  user,
  twoFactorVerified = true,
  existingFamilyId,
  ipAddress,
  userAgent,
}: {
  user: {
    _id: unknown;
    email: string;
    name: string;
    role: UserRole | string;
    bloodGroup: string;
    district: string;
    isEmailVerified?: boolean;
    tokenVersion?: number;
    twoFactorEnabled?: boolean;
  };
  twoFactorVerified?: boolean;
  existingFamilyId?: string;
  ipAddress?: string;
  userAgent?: string;
}): Promise<{ accessToken: string; refreshToken: string; refreshHash: string; familyId: string }> {
  const userId = String(user._id);
  const accessToken = await signSessionJWT({
    userId,
    email: user.email,
    name: user.name,
    role: user.role as UserRole,
    bloodGroup: user.bloodGroup,
    district: user.district,
    isEmailVerified: user.isEmailVerified ?? true,
    tokenVersion: user.tokenVersion || 0,
    twoFactorVerified: user.twoFactorEnabled ? twoFactorVerified : true,
    twoFactorEnabled: Boolean(user.twoFactorEnabled),
  });

  const refreshToken = crypto.randomBytes(48).toString("base64url");
  const refreshHash = hashRefreshToken(refreshToken);
  const familyId = existingFamilyId || crypto.randomUUID();
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_MAX_AGE_SEC * 1000);

  await RefreshToken.create({
    userId,
    familyId,
    tokenHash: refreshHash,
    expiresAt,
    ipAddress,
    userAgent,
  });

  return { accessToken, refreshToken, refreshHash, familyId };
}

export function setAuthCookies(
  response: NextResponse,
  tokens: { accessToken: string; refreshToken: string }
) {
  const isProd = process.env.NODE_ENV === "production";

  response.cookies.set(SESSION_COOKIE_NAME, tokens.accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    maxAge: ACCESS_TOKEN_MAX_AGE_SEC,
    path: "/",
  });

  response.cookies.set(REFRESH_COOKIE_NAME, tokens.refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    maxAge: REFRESH_TOKEN_MAX_AGE_SEC,
    path: "/",
  });
}

export function clearAuthCookies(response: NextResponse) {
  const isProd = process.env.NODE_ENV === "production";

  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    expires: new Date(0),
    path: "/",
  });

  response.cookies.set(REFRESH_COOKIE_NAME, "", {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    expires: new Date(0),
    path: "/",
  });
}

export async function revokeAllUserRefreshTokens(userId: string) {
  await RefreshToken.updateMany(
    { userId, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  ).catch(() => {});
}

export async function requireAuth(options?: { validateDb?: boolean }): Promise<SessionPayload> {
  const session = options?.validateDb ? await getValidatedSession() : await getServerSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

export async function requireRole(
  allowedRoles: UserRole[],
  options?: { validateDb?: boolean }
): Promise<SessionPayload> {
  const session = await requireAuth(options);
  if (!allowedRoles.includes(session.role)) {
    throw new Error("FORBIDDEN");
  }
  return session;
}
