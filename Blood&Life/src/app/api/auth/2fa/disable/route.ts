import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import {
  getValidatedSession,
  issueSessionTokens,
  setAuthCookies,
  revokeAllUserRefreshTokens,
} from "@/lib/auth/session";
import { decryptTotpSecret, verifyTotpCode, hashBackupCode } from "@/lib/security/totp";
import { getClientIp } from "@/lib/security/rateLimiter";
import { recordSecurityEvent } from "@/lib/security/securityMonitor";
import bcrypt from "bcryptjs";
import { z } from "zod";

const disable2faSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  code: z.string().min(4).max(20),
});

const NO_STORE = { "Cache-Control": "no-store, private" };

export async function POST(req: NextRequest) {
  try {
    const session = await getValidatedSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE });
    }

    const body = await req.json();
    const { currentPassword, code } = disable2faSchema.parse(body);

    await connectDB();
    const user = await User.findById(session.userId).select(
      "+password +tokenVersion +twoFactorSecret +twoFactorBackupCodes"
    );
    if (!user || !user.password) {
      return NextResponse.json({ error: "User not found" }, { status: 404, headers: NO_STORE });
    }

    const isPwdOk = await bcrypt.compare(currentPassword, user.password);
    if (!isPwdOk) {
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 403, headers: NO_STORE });
    }

    if (!user.twoFactorEnabled || !user.twoFactorSecret) {
      return NextResponse.json({ error: "2FA is not enabled on this account" }, { status: 400, headers: NO_STORE });
    }

    const secret = decryptTotpSecret(user.twoFactorSecret);
    const isTotpOk = verifyTotpCode(secret, code);
    const hashedInput = hashBackupCode(code);
    const isBackupOk = (user.twoFactorBackupCodes || []).includes(hashedInput);

    if (!isTotpOk && !isBackupOk) {
      return NextResponse.json({ error: "Invalid authenticator or backup code" }, { status: 403, headers: NO_STORE });
    }

    user.twoFactorEnabled = false;
    user.twoFactorSecret = undefined;
    user.twoFactorBackupCodes = [];
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    await revokeAllUserRefreshTokens(String(user._id));

    const ip = getClientIp(req);
    const userAgent = req.headers.get("user-agent") || "unknown";
    const tokens = await issueSessionTokens({
      user,
      twoFactorVerified: true,
      ipAddress: ip,
      userAgent,
    });

    await recordSecurityEvent({
      action: "TWO_FACTOR_DISABLED",
      severity: "warn",
      performedBy: String(user._id),
      targetId: String(user._id),
      targetType: "USER",
      ipAddress: ip,
      userAgent,
      metadata: { role: user.role },
    });

    const response = NextResponse.json(
      {
        success: true,
        message: "Two-Factor Authentication has been disabled.",
      },
      { headers: NO_STORE }
    );

    setAuthCookies(response, tokens);
    return response;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message || "Invalid input" },
        { status: 400, headers: NO_STORE }
      );
    }
    return NextResponse.json({ error: "Failed to disable 2FA" }, { status: 500, headers: NO_STORE });
  }
}
