import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getServerSession, REFRESH_COOKIE_NAME } from "@/lib/auth/session";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

const NO_STORE = { "Cache-Control": "no-store, private" };

export async function GET() {
  try {
    const [session, cookieStore] = await Promise.all([getServerSession(), cookies()]);
    const hasRefreshCookie = Boolean(cookieStore.get(REFRESH_COOKIE_NAME)?.value);

    if (!session) {
      return NextResponse.json(
        { authenticated: false, canRefresh: hasRefreshCookie, user: null },
        { headers: NO_STORE }
      );
    }

    await connectDB();
    const userDoc = await User.findById(session.userId).select("-password -__v").lean();

    if (!userDoc || userDoc.status === "Blocked") {
      return NextResponse.json(
        { authenticated: false, canRefresh: false, user: null, reason: "Account suspended or not found" },
        { headers: NO_STORE }
      );
    }

    if (
      session.tokenVersion !== undefined &&
      userDoc.tokenVersion !== undefined &&
      session.tokenVersion !== userDoc.tokenVersion
    ) {
      return NextResponse.json(
        { authenticated: false, canRefresh: false, user: null, reason: "Session revoked" },
        { headers: NO_STORE }
      );
    }

    if (userDoc.twoFactorEnabled && !session.twoFactorVerified) {
      return NextResponse.json(
        { authenticated: false, canRefresh: false, user: null, reason: "2FA required" },
        { headers: NO_STORE }
      );
    }

    return NextResponse.json(
      {
        authenticated: true,
        canRefresh: false,
        user: userDoc,
      },
      { headers: NO_STORE }
    );
  } catch {
    return NextResponse.json({ authenticated: false, canRefresh: false, user: null }, { status: 500, headers: NO_STORE });
  }
}
