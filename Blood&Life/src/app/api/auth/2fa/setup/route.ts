import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { getValidatedSession } from "@/lib/auth/session";
import { signTwoFactorSetupJWT } from "@/lib/auth/jwt";
import { generateTotpSecret, buildOtpAuthUri } from "@/lib/security/totp";

const NO_STORE = { "Cache-Control": "no-store, private" };

export async function POST() {
  try {
    const session = await getValidatedSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE });
    }

    const secret = generateTotpSecret();
    const otpAuthUri = buildOtpAuthUri({
      secret,
      email: session.email,
      issuer: "BLOOD&LIFE",
    });

    // Generate QR data URL strictly server-side in memory (never send 2FA secret to external QR APIs)
    const qrDataUrl = await QRCode.toDataURL(otpAuthUri, {
      margin: 2,
      width: 220,
      color: { dark: "#0f172a", light: "#ffffff" },
    });

    const setupToken = await signTwoFactorSetupJWT(session.userId, secret);

    return NextResponse.json(
      {
        success: true,
        qrDataUrl,
        secret,
        otpAuthUri,
        setupToken,
      },
      { headers: NO_STORE }
    );
  } catch {
    return NextResponse.json({ error: "Failed to initialize 2FA setup" }, { status: 500, headers: NO_STORE });
  }
}
