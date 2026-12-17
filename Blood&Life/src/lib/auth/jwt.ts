import { SignJWT, jwtVerify } from "jose";
import { UserRole } from "@/types";

declare global {
  // eslint-disable-next-line no-var
  var __ephemeralDevJwtSecret: string | undefined;
}

function getJwtSecretKey(): Uint8Array {
  const secretString = process.env.AUTH_SECRET || process.env.JWT_SECRET;

  if (process.env.NODE_ENV === "production") {
    if (!secretString || secretString.length < 32) {
      throw new Error(
        "FATAL: AUTH_SECRET (min 32 chars) must be set in production environment."
      );
    }
    return new TextEncoder().encode(secretString);
  }

  if (secretString && secretString.length >= 16) {
    return new TextEncoder().encode(secretString);
  }

  if (!global.__ephemeralDevJwtSecret) {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    global.__ephemeralDevJwtSecret = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }

  return new TextEncoder().encode(global.__ephemeralDevJwtSecret);
}

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  bloodGroup: string;
  district: string;
  isEmailVerified?: boolean;
  tokenVersion?: number;
  twoFactorVerified?: boolean;
  twoFactorEnabled?: boolean;
  tokenType?: "access";
}

/**
 * Signs a short-lived 15-minute access JWT.
 * Paired with a 7-day rotating opaque RefreshToken stored hashed in MongoDB.
 */
export async function signSessionJWT(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload, tokenType: "access" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(getJwtSecretKey());
}

export async function verifySessionJWT(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      algorithms: ["HS256"],
    });
    // Prevent token-type confusion from 2FA challenge/setup JWTs
    if ((payload as any).purpose && (payload as any).purpose !== "access") {
      return null;
    }
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function signTwoFactorChallengeJWT(userId: string): Promise<string> {
  return new SignJWT({ userId, purpose: "2fa_challenge" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(getJwtSecretKey());
}

export async function verifyTwoFactorChallengeJWT(token: string): Promise<{ userId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      algorithms: ["HS256"],
    });
    if (payload.purpose !== "2fa_challenge" || typeof payload.userId !== "string") {
      return null;
    }
    return { userId: payload.userId };
  } catch {
    return null;
  }
}

export async function signTwoFactorSetupJWT(userId: string, secret: string): Promise<string> {
  return new SignJWT({ userId, secret, purpose: "2fa_setup" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(getJwtSecretKey());
}

export async function verifyTwoFactorSetupJWT(
  token: string
): Promise<{ userId: string; secret: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      algorithms: ["HS256"],
    });
    if (
      payload.purpose !== "2fa_setup" ||
      typeof payload.userId !== "string" ||
      typeof payload.secret !== "string"
    ) {
      return null;
    }
    return { userId: payload.userId, secret: payload.secret };
  } catch {
    return null;
  }
}
