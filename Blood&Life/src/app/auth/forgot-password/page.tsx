"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/i18n/context";
import { BloodLagbeLogo } from "@/components/brand/BloodLagbeLogo";
import { Mail, ArrowLeft, Send, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const { language } = useLanguage();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit request");
      }

      setSubmitted(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BloodLagbeLogo size="lg" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            {language === "bn" ? "পাসওয়ার্ড ভুলে গেছেন?" : "Forgot Your Password?"}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            {language === "bn"
              ? "আপনার অ্যাকাউন্টের নিবন্ধিত ইমেইল দিন। আমরা পাসওয়ার্ড রিসেট লিঙ্ক পাঠিয়ে দেব।"
              : "Enter your registered email address to receive a secure recovery link."}
          </p>
        </div>

        <div className="rounded-xl bg-[var(--bg-surface)] p-6 border border-[var(--border-strong)] space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/25 text-[var(--color-brand-red)] text-xs sm:text-sm font-semibold">
              {error}
            </div>
          )}

          {submitted ? (
            <div className="space-y-4 text-center py-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto">
                <CheckCircle2 size={24} />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {language === "bn" ? "রিসেট লিংক পাঠানো হয়েছে!" : "Check Your Inbox"}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {language === "bn"
                    ? `যদি এই ইমেইল (${email}) দিয়ে অ্যাকাউন্ট খোলা থাকে, তবে ৩০ মিনিটের জন্য একটি রিসেট লিংক পাঠানো হয়েছে।`
                    : `If an account exists for ${email}, a password reset link has been dispatched. The link is valid for 30 minutes.`}
                </p>
              </div>
              <Link
                href="/auth/login"
                className="min-h-[40px] inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-[var(--color-brand-red)] hover:underline pt-1"
              >
                <ArrowLeft size={14} />
                <span>{language === "bn" ? "লগইন পেজে ফিরে যান" : "Return to Sign In"}</span>
              </Link>
            </div>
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

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[44px] rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <Send size={15} />
                <span>
                  {loading
                    ? language === "bn"
                      ? "প্রসেস হচ্ছে..."
                      : "Sending link..."
                    : language === "bn"
                    ? "রিসেট লিংক পাঠান"
                    : "Send Reset Link"}
                </span>
              </button>

              <div className="text-center pt-3 border-t border-[var(--border-subtle)]">
                <Link
                  href="/auth/login"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--color-brand-red)] transition-colors"
                >
                  <ArrowLeft size={14} />
                  <span>{language === "bn" ? "লগইনে ফিরে যান" : "Back to Sign In"}</span>
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
