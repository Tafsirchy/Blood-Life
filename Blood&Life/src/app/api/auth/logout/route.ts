import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { RefreshToken } from "@/models/RefreshToken";
import {
  getServerSession,
  REFRESH_COOKIE_NAME,
  hashRefreshToken,
  clearAuthCookies,
} from "@/lib/auth/session";
import { getClientIp } from "@/lib/security/rateLimiter";
import { recordSecurityEvent } from "@/lib/security/securityMonitor";

export async function POST(req: NextRequest) {
  try {
    const [session, cookieStore] = await Promise.all([getServerSession(), cookies()]);
    const rawRefresh = cookieStore.get(REFRESH_COOKIE_NAME)?.value;

    await connectDB();

    if (rawRefresh) {
      const tokenHash = hashRefreshToken(rawRefresh);
      const tokenDoc = await RefreshToken.findOne({ tokenHash });
      if (tokenDoc) {
        await RefreshToken.updateMany(
          { familyId: tokenDoc.familyId, revokedAt: null },
          { $set: { revokedAt: new Date() } }
        );
      }
    }

    if (session?.userId) {
      await User.findByIdAndUpdate(session.userId, { $inc: { tokenVersion: 1 } }).catch(() => {});
      await recordSecurityEvent({
        action: "LOGOUT",
        severity: "info",
        performedBy: session.userId,
        targetId: session.userId,
        targetType: "USER",
        ipAddress: getClientIp(req),
        userAgent: req.headers.get("user-agent") || "unknown",
      });
    }
  } catch {
    // Always clear client cookies even on transient DB errors
  }

  const response = NextResponse.json(
    { success: true, message: "Logged out" },
    { headers: { "Cache-Control": "no-store, private" } }
  );
  clearAuthCookies(response);
  return response;
}
