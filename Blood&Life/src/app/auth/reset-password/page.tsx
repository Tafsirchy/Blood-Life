"use client";

import React, { useState, Suspense } from "react";
import { useLanguage } from "@/lib/i18n/context";
import { BloodLagbeLogo } from "@/components/brand/BloodLagbeLogo";
import { Lock, CheckCircle2, ShieldCheck, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function ResetPasswordForm() {
  const { language } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token") || "";
  const email = searchParams.get("email") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token || !email) {
      setError(
        language === "bn"
          ? "অবৈধ রিসেট লিংক। দয়া করে আবার নতুন লিংক চেয়ে আবেদন করুন।"
          : "Invalid reset parameters. Please request a new recovery link."
      );
      return;
    }

    if (password.length < 8) {
      setError(
        language === "bn"
          ? "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।"
          : "Password must be at least 8 characters long."
      );
      return;
    }

    if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError(
        language === "bn"
          ? "পাসওয়ার্ডে অন্তত একটি অক্ষর ও একটি সংখ্যা থাকতে হবে।"
          : "Password must contain both letters and numbers."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(
        language === "bn"
          ? "পাসওয়ার্ড দুটি মেলেনি।"
          : "Passwords do not match."
      );
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to reset password");
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/auth/login");
      }, 3500);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl bg-[var(--bg-surface)] p-6 border border-[var(--border-strong)] space-y-4">
      {error && (
        <div className="p-3 rounded-xl bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/25 text-[var(--color-brand-red)] text-xs sm:text-sm font-semibold">
          {error}
        </div>
      )}

      {success ? (
        <div className="space-y-4 text-center py-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto">
            <CheckCircle2 size={24} />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              {language === "bn" ? "পাসওয়ার্ড সফলভাবে পরিবর্তিত হয়েছে!" : "Password Reset Successfully!"}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              {language === "bn"
                ? "আপনার সমস্ত পূর্ববর্তী সেশন বন্ধ করা হয়েছে। আপনাকে কয়েক সেকেন্ডের মধ্যে লগইন পেজে নিয়ে যাওয়া হচ্ছে..."
                : "All prior sessions have been securely invalidated. Redirecting you to the sign-in page..."}
            </p>
          </div>
          <Link
            href="/auth/login"
            className="min-h-[40px] inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-[var(--color-brand-red)] hover:underline pt-1"
          >
            <span>{language === "bn" ? "এখনই লগইন করুন" : "Sign In Now"}</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              {language === "bn" ? "নতুন পাসওয়ার্ড" : "New Password"}
            </label>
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
            <span className="text-xs text-[var(--text-muted)] mt-1.5 block">
              {language === "bn"
                ? "কমপক্ষে ৮ অক্ষর (অক্ষর ও সংখ্যা সংমিশ্রণ)"
                : "Minimum 8 characters with letters & numbers"}
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              {language === "bn" ? "পাসওয়ার্ড নিশ্চিত করুন" : "Confirm New Password"}
            </label>
            <div className="relative">
              <ShieldCheck size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
            <Lock size={15} />
            <span>
              {loading
                ? language === "bn"
                  ? "আপডেট হচ্ছে..."
                  : "Updating password..."
                : language === "bn"
                ? "পাসওয়ার্ড পরিবর্তন সম্পন্ন করুন"
                : "Set New Password"}
            </span>
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  const { language } = useLanguage();

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BloodLagbeLogo size="lg" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            {language === "bn" ? "নতুন পাসওয়ার্ড নির্ধারণ" : "Create New Password"}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            {language === "bn"
              ? "একটি শক্তিশালী এবং নিরাপদ পাসওয়ার্ড নির্বাচন করুন।"
              : "Choose a strong, unique password to protect your account."}
          </p>
        </div>

        <Suspense
          fallback={
            <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-8 text-center text-sm text-[var(--text-muted)]">
              Loading recovery details...
            </div>
          }
        >
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
