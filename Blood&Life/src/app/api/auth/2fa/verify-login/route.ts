import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { verifyTwoFactorChallengeJWT } from "@/lib/auth/jwt";
import { issueSessionTokens, setAuthCookies } from "@/lib/auth/session";
import { decryptTotpSecret, verifyTotpCode, hashBackupCode } from "@/lib/security/totp";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimiter";
import { recordSecurityEvent } from "@/lib/security/securityMonitor";
import { z } from "zod";

const verifyLogin2faSchema = z.object({
  challengeToken: z.string().min(10).max(1000),
  code: z.string().min(4).max(20),
});

const NO_STORE = { "Cache-Control": "no-store, private" };

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const userAgent = req.headers.get("user-agent") || "unknown";

    const ipLimit = await checkRateLimit(`2fa-login-ip:${ip}`, 10, 900);
    if (!ipLimit.success) {
      return NextResponse.json(
        { error: "Too many 2FA verification attempts. Please wait 15 minutes." },
        { status: 429, headers: NO_STORE }
      );
    }

    const body = await req.json();
    const { challengeToken, code } = verifyLogin2faSchema.parse(body);

    const parsedChallenge = await verifyTwoFactorChallengeJWT(challengeToken);
    if (!parsedChallenge) {
      return NextResponse.json(
        { error: "2FA challenge expired or invalid. Please sign in again." },
        { status: 401, headers: NO_STORE }
      );
    }

    const userLimit = await checkRateLimit(`2fa-login-user:${parsedChallenge.userId}`, 5, 900);
    if (!userLimit.success) {
      await recordSecurityEvent({
        action: "BRUTE_FORCE_BLOCKED",
        severity: "warn",
        performedBy: parsedChallenge.userId,
        targetId: parsedChallenge.userId,
        targetType: "USER",
        ipAddress: ip,
        userAgent,
        metadata: { stage: "2fa_verify" },
      });
      return NextResponse.json(
        { error: "Too many failed 2FA attempts. Please wait 15 minutes." },
        { status: 429, headers: NO_STORE }
      );
    }

    await connectDB();
    const user = await User.findById(parsedChallenge.userId).select(
      "+tokenVersion +twoFactorSecret +twoFactorBackupCodes"
    );

    if (!user || user.status === "Blocked" || !user.twoFactorEnabled || !user.twoFactorSecret) {
      return NextResponse.json({ error: "Invalid 2FA state" }, { status: 403, headers: NO_STORE });
    }

    const secret = decryptTotpSecret(user.twoFactorSecret);
    const isTotpValid = verifyTotpCode(secret, code);
    let usedBackup = false;

    if (!isTotpValid) {
      const hashedInput = hashBackupCode(code);
      const existingBackups = user.twoFactorBackupCodes || [];
      if (existingBackups.includes(hashedInput)) {
        usedBackup = true;
        // Single-use backup code consumption
        user.twoFactorBackupCodes = existingBackups.filter((h) => h !== hashedInput);
        await user.save();
      } else {
        await recordSecurityEvent({
          action: "LOGIN_FAILED",
          severity: "warn",
          performedBy: String(user._id),
          targetId: String(user._id),
          targetType: "USER",
          ipAddress: ip,
          userAgent,
          metadata: { reason: "Invalid 2FA TOTP/backup code" },
        });
        return NextResponse.json(
          { error: "Invalid 6-digit authenticator or backup code." },
          { status: 401, headers: NO_STORE }
        );
      }
    }

    const tokens = await issueSessionTokens({
      user,
      twoFactorVerified: true,
      ipAddress: ip,
      userAgent,
    });

    await recordSecurityEvent({
      action: "LOGIN_SUCCESS",
      severity: "info",
      performedBy: String(user._id),
      targetId: String(user._id),
      targetType: "USER",
      ipAddress: ip,
      userAgent,
      metadata: { twoFactorMethod: usedBackup ? "backup_code" : "totp" },
    });

    const response = NextResponse.json(
      {
        success: true,
        usedBackupCode: usedBackup,
        user: {
          id: user._id,
          name: user.name,
          role: user.role,
          bloodGroup: user.bloodGroup,
          district: user.district,
          twoFactorEnabled: true,
        },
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
    return NextResponse.json({ error: "2FA verification failed" }, { status: 500, headers: NO_STORE });
  }
}
