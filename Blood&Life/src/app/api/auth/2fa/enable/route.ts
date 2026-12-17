import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import {
  getValidatedSession,
  issueSessionTokens,
  setAuthCookies,
  revokeAllUserRefreshTokens,
} from "@/lib/auth/session";
import { verifyTwoFactorSetupJWT } from "@/lib/auth/jwt";
import { verifyTotpCode, encryptTotpSecret, generateBackupCodes } from "@/lib/security/totp";
import { getClientIp } from "@/lib/security/rateLimiter";
import { recordSecurityEvent } from "@/lib/security/securityMonitor";
import { z } from "zod";

const enable2faSchema = z.object({
  setupToken: z.string().min(10).max(1000),
  code: z.string().min(6).max(12),
});

const NO_STORE = { "Cache-Control": "no-store, private" };

export async function POST(req: NextRequest) {
  try {
    const session = await getValidatedSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE });
    }

    const body = await req.json();
    const { setupToken, code } = enable2faSchema.parse(body);

    const parsedSetup = await verifyTwoFactorSetupJWT(setupToken);
    if (!parsedSetup || parsedSetup.userId !== session.userId) {
      return NextResponse.json(
        { error: "Invalid or expired 2FA setup session. Please restart setup." },
        { status: 400, headers: NO_STORE }
      );
    }

    if (!verifyTotpCode(parsedSetup.secret, code)) {
      return NextResponse.json(
        { error: "Incorrect 6-digit authenticator code. Ensure your device clock is accurate." },
        { status: 400, headers: NO_STORE }
      );
    }

    await connectDB();
    const user = await User.findById(session.userId).select("+tokenVersion +twoFactorSecret +twoFactorBackupCodes");
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404, headers: NO_STORE });
    }

    const { plainCodes, hashedCodes } = generateBackupCodes(8);

    user.twoFactorEnabled = true;
    user.twoFactorSecret = encryptTotpSecret(parsedSetup.secret);
    user.twoFactorBackupCodes = hashedCodes;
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
      action: "TWO_FACTOR_ENABLED",
      severity: "info",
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
        message: "Two-Factor Authentication (2FA) is now active on your account.",
        backupCodes: plainCodes,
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
    return NextResponse.json({ error: "Failed to enable 2FA" }, { status: 500, headers: NO_STORE });
  }
}
