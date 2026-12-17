import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { RefreshToken } from "@/models/RefreshToken";
import {
  REFRESH_COOKIE_NAME,
  hashRefreshToken,
  issueSessionTokens,
  setAuthCookies,
  clearAuthCookies,
  revokeAllUserRefreshTokens,
} from "@/lib/auth/session";
import { getClientIp, checkRateLimit } from "@/lib/security/rateLimiter";
import { recordSecurityEvent } from "@/lib/security/securityMonitor";

const NO_STORE = { "Cache-Control": "no-store, private" };

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const userAgent = req.headers.get("user-agent") || "unknown";

    const ipLimit = await checkRateLimit(`refresh-ip:${ip}`, 30, 900);
    if (!ipLimit.success) {
      return NextResponse.json(
        { error: "Too many refresh requests" },
        { status: 429, headers: NO_STORE }
      );
    }

    const cookieStore = await cookies();
    const rawRefreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;

    if (!rawRefreshToken) {
      return NextResponse.json(
        { error: "Refresh token missing" },
        { status: 401, headers: NO_STORE }
      );
    }

    await connectDB();

    const tokenHash = hashRefreshToken(rawRefreshToken);
    const storedToken = await RefreshToken.findOne({ tokenHash });

    if (!storedToken) {
      const res = NextResponse.json(
        { error: "Invalid refresh token" },
        { status: 401, headers: NO_STORE }
      );
      clearAuthCookies(res);
      return res;
    }

    // REUSE DETECTION: If a previously rotated/revoked refresh token is replayed,
    // revoke the entire token family and bump user.tokenVersion immediately!
    if (storedToken.revokedAt || storedToken.replacedByHash) {
      await Promise.all([
        RefreshToken.updateMany(
          { familyId: storedToken.familyId },
          { $set: { revokedAt: new Date() } }
        ),
        User.findByIdAndUpdate(storedToken.userId, { $inc: { tokenVersion: 1 } }),
      ]);

      await recordSecurityEvent({
        action: "TOKEN_REUSE_DETECTED",
        severity: "critical",
        performedBy: storedToken.userId,
        targetId: storedToken.userId,
        targetType: "USER",
        ipAddress: ip,
        userAgent,
        metadata: {
          familyId: storedToken.familyId,
          reason: "Replayed revoked or previously rotated refresh token",
        },
      });

      const res = NextResponse.json(
        { error: "Session compromised or revoked. Please sign in again." },
        { status: 401, headers: NO_STORE }
      );
      clearAuthCookies(res);
      return res;
    }

    if (storedToken.expiresAt <= new Date()) {
      storedToken.revokedAt = new Date();
      await storedToken.save();
      const res = NextResponse.json(
        { error: "Refresh token expired" },
        { status: 401, headers: NO_STORE }
      );
      clearAuthCookies(res);
      return res;
    }

    const user = await User.findById(storedToken.userId).select("+tokenVersion");
    if (!user || user.status === "Blocked") {
      await revokeAllUserRefreshTokens(storedToken.userId);
      const res = NextResponse.json(
        { error: "Account unavailable or suspended" },
        { status: 403, headers: NO_STORE }
      );
      clearAuthCookies(res);
      return res;
    }

    // Rotate token atomically: issue fresh 15m Access JWT + new Refresh Token in the same family
    const rotated = await issueSessionTokens({
      user,
      twoFactorVerified: true,
      existingFamilyId: storedToken.familyId,
      ipAddress: ip,
      userAgent,
    });

    storedToken.revokedAt = new Date();
    storedToken.replacedByHash = rotated.refreshHash;
    await storedToken.save();

    const response = NextResponse.json(
      {
        success: true,
        user: {
          id: user._id,
          name: user.name,
          role: user.role,
          bloodGroup: user.bloodGroup,
          district: user.district,
          twoFactorEnabled: Boolean(user.twoFactorEnabled),
        },
      },
      { headers: NO_STORE }
    );

    setAuthCookies(response, rotated);
    return response;
  } catch (err) {
    console.error("Refresh token rotation error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Failed to refresh session" }, { status: 500, headers: NO_STORE });
  }
}
