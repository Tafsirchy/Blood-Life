"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useLanguage } from "@/lib/i18n/context";
import { BloodLagbeLogo } from "@/components/brand/BloodLagbeLogo";
import { LogIn, ShieldCheck, Mail, Lock, ArrowLeft, Home, KeyRound, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { sanitizeRedirectPath } from "@/lib/security/validators";

function LoginForm() {
  const { language } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") || "/dashboard";
  const shouldAutoRefresh = searchParams.get("refresh") === "1";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshingSession, setRefreshingSession] = useState(shouldAutoRefresh);
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);

  useEffect(() => {
    if (!shouldAutoRefresh) return;
    let active = true;

    (async () => {
      try {
        const res = await fetch("/api/auth/refresh", { method: "POST" });
        const data = await res.json().catch(() => ({}));
        if (!active) return;

        if (res.ok && data.user) {
          try {
            localStorage.setItem(
              "bloodlife_cached_user",
              JSON.stringify({
                name: data.user.name,
                role: data.user.role,
                bloodGroup: data.user.bloodGroup,
              })
            );
            window.dispatchEvent(new Event("bloodlife-auth-changed"));
          } catch {}
          const destination = sanitizeRedirectPath(from, "/dashboard");
          router.replace(destination);
          router.refresh();
          return;
        }
      } catch {
        // Fall through to standard login form
      }
      if (active) setRefreshingSession(false);
    })();

    return () => {
      active = false;
    };
  }, [shouldAutoRefresh, from, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNeedsVerification(false);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.requiresEmailVerification) {
          setError(
            language === "bn"
              ? "আপনার ইমেইল এখনও ভেরিফাই করা হয়নি। অনুগ্রহ করে আপনার ইনবক্স চেক করুন অথবা নিচে ক্লিক করুন:"
              : "Email not verified. Please check your inbox or click below to verify:"
          );
          setNeedsVerification(true);
          return;
        }
        throw new Error(data.error || "Login failed");
      }

      if (data.requiresTwoFactor && data.challengeToken) {
        setChallengeToken(data.challengeToken);
        setTotpCode("");
        return;
      }

      if (data.user) {
        try {
          localStorage.setItem(
            "bloodlife_cached_user",
            JSON.stringify({
              name: data.user.name,
              role: data.user.role,
              bloodGroup: data.user.bloodGroup,
            })
          );
          window.dispatchEvent(new Event("bloodlife-auth-changed"));
        } catch {}
      }
      const destination = sanitizeRedirectPath(from, "/dashboard");
      router.push(destination);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyTwoFactor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeToken) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/2fa/verify-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeToken, code: totpCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Invalid authenticator or backup code");
      }

      if (data.user) {
        try {
          localStorage.setItem(
            "bloodlife_cached_user",
            JSON.stringify({
              name: data.user.name,
              role: data.user.role,
              bloodGroup: data.user.bloodGroup,
            })
          );
          window.dispatchEvent(new Event("bloodlife-auth-changed"));
        } catch {}
      }
      const destination = sanitizeRedirectPath(from, "/dashboard");
      router.push(destination);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex flex-col items-center justify-center p-4 py-8">
      <div className="w-full max-w-md space-y-4">
        {/* Top Back to Home Button */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="min-h-[40px] inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--color-brand-red)] transition-colors px-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--brand-primary)]/40"
          >
            <ArrowLeft size={14} />
            <span>{language === "bn" ? "হোম পেজে ফিরে যান" : "Back to Home"}</span>
          </Link>
        </div>

        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BloodLagbeLogo size="lg" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            {language === "bn" ? "অ্যাকাউন্টে প্রবেশ করুন" : "Sign In to BLOOD&LIFE"}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            {language === "bn"
              ? "জরুরী রক্তদান ও রোগী সেবা পরিচালনা করতে লগইন করুন"
              : "Access your donor health dial, case progress, or volunteer desk"}
          </p>
        </div>

        <div className="rounded-xl bg-[var(--bg-surface)] p-6 border border-[var(--border-strong)] space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/25 text-[var(--color-brand-red)] text-xs sm:text-sm font-semibold space-y-1.5">
              <div>{error}</div>
              {needsVerification && (
                <Link
                  href={`/auth/verify-email?email=${encodeURIComponent(email)}`}
                  className="inline-block underline font-bold mt-1"
                >
                  {language === "bn" ? "ভেরিফিকেশন পেজে যান ও নতুন লিঙ্ক চান →" : "Verify Email Now →"}
                </Link>
              )}
            </div>
          )}

          {refreshingSession ? (
            <div className="py-10 flex flex-col items-center justify-center text-center space-y-3">
              <Loader2 size={24} className="animate-spin text-[var(--color-brand-red)]" />
              <p className="text-xs sm:text-sm font-semibold text-[var(--text-secondary)]">
                {language === "bn" ? "সেশন নবায়ন করা হচ্ছে..." : "Refreshing your secure session..."}
              </p>
            </div>
          ) : challengeToken ? (
            <form onSubmit={handleVerifyTwoFactor} className="space-y-4">
              <div className="p-3.5 rounded-xl bg-[var(--brand-primary)]/5 border border-[var(--brand-primary)]/20 flex items-start gap-2.5">
                <ShieldCheck size={18} className="text-[var(--color-brand-red)] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-bold text-[var(--text-primary)]">
                    {language === "bn" ? "টু-ফ্যাক্টর ভেরিফিকেশন (2FA)" : "Two-Factor Authentication Required"}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                    {language === "bn"
                      ? "আপনার অথেন্টিকেটর অ্যাপের ৬-ডিজিটের কোড বা একটি ব্যাকআপ রিকভারি কোড দিন।"
                      : "Enter the 6-digit code from your authenticator app, or an unused backup recovery code."}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                  {language === "bn" ? "অথেন্টিকেটর বা ব্যাকআপ কোড" : "6-Digit Code or Backup Code"}
                </label>
                <div className="relative">
                  <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="text"
                    required
                    autoFocus
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    placeholder="123456 or ABCD-EFGH"
                    className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm font-mono tracking-wider outline-none focus:border-[var(--brand-primary)]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[44px] rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <ShieldCheck size={15} />
                <span>
                  {loading
                    ? language === "bn"
                      ? "যাচাই হচ্ছে..."
                      : "Verifying..."
                    : language === "bn"
                    ? "ভেরিফাই ও প্রবেশ করুন"
                    : "Verify & Sign In"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setChallengeToken(null);
                  setTotpCode("");
                  setError(null);
                }}
                className="w-full min-h-[40px] text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                {language === "bn" ? "← ইমেইল/পাসওয়ার্ডে ফিরে যান" : "← Back to Email & Password"}
              </button>
            </form>
          ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                {language === "bn" ? "ইমেইল এড্রেস" : "Email Address"}
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-primary)] transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                  {language === "bn" ? "পাসওয়ার্ড" : "Password"}
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="text-xs font-semibold text-[var(--color-brand-red)] hover:underline"
                >
                  {language === "bn" ? "পাসওয়ার্ড ভুলে গেছেন?" : "Forgot password?"}
                </Link>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-primary)] transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <LogIn size={15} />
              <span>
                {loading
                  ? language === "bn"
                    ? "যাচাই হচ্ছে..."
                    : "Signing in..."
                  : language === "bn"
                  ? "লগইন করুন"
                  : "Sign In"}
              </span>
            </button>
          </form>
          )}

          <div className="pt-3 text-center border-t border-[var(--border-subtle)] space-y-2">
            <div className="text-xs sm:text-sm">
              <span className="text-[var(--text-muted)]">
                {language === "bn" ? "অ্যাকাউন্ট নেই? " : "Don't have an account? "}
              </span>
              <Link
                href="/auth/register"
                className="font-semibold text-[var(--color-brand-red)] hover:underline"
              >
                {language === "bn" ? "নতুন একাউন্ট খুলুন" : "Create Account"}
              </Link>
            </div>
            <div>
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--color-brand-red)] transition-colors pt-1"
              >
                <Home size={13} />
                <span>{language === "bn" ? "হোম পেজে ফিরে যান" : "Back to Home"}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
