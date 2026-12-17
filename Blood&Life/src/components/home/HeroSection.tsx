"use client";

import React from "react";
import { useLanguage } from "@/lib/i18n/context";
import { ShieldAlert, Heart, ArrowRight, Search } from "lucide-react";
import Link from "next/link";

interface HeroSectionProps {
  onOpenSos: () => void;
}

const QUICK_GROUPS = ["O-", "O+", "A+", "B+", "AB-", "AB+"];

export function HeroSection({ onOpenSos }: HeroSectionProps) {
  const { t, language } = useLanguage();

  return (
    <section className="relative bg-[var(--bg-main)] py-12 sm:py-16 lg:py-20 border-b border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start lg:items-center">
          {/* Left Column (7 cols): Editorial Statement + Specification Ledger */}
          <div className="lg:col-span-7 text-left space-y-6">
            <div className="editorial-rule-crimson" aria-hidden="true" />

            <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-[-0.03em] leading-[1.12] text-[var(--text-primary)] max-w-2xl">
              {t.hero.titleStart}
              <span
                className={
                  language === "bn"
                    ? "text-[#c8102e] dark:text-[#fb7185]"
                    : "font-serif italic font-semibold text-[#c8102e] dark:text-[#fb7185]"
                }
              >
                {t.hero.titleHighlight}
              </span>
              {t.hero.titleEnd}
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-[60ch]">
              {t.hero.subtitle}
            </p>

            {/* Clean Architectural 3-Column Metric Ledger */}
            <div className="pt-5 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x divide-[var(--border-subtle)]">
              <div className="sm:pr-5">
                <div className={`${language === "en" ? "font-mono" : "font-sans"} text-xl sm:text-2xl font-bold text-[var(--text-primary)] tabular-nums`}>
                  {language === "bn" ? "৩৮,৪০০+" : "38,400+"}
                </div>
                <div className="text-xs sm:text-sm text-[var(--text-muted)] font-medium mt-0.5">
                  {t.hero.activeDonorsCount}
                </div>
              </div>

              <div className="sm:px-5">
                <div className={`${language === "en" ? "font-mono" : "font-sans"} text-xl sm:text-2xl font-bold text-[#047857] dark:text-[#34d399] tabular-nums`}>
                  {language === "bn" ? "< ১৮ মিনিট" : "< 18 min"}
                </div>
                <div className="text-xs sm:text-sm text-[var(--text-muted)] font-medium mt-0.5">
                  {t.hero.medianResponseTime}
                </div>
              </div>

              <div className="sm:pl-5">
                <div className={`${language === "en" ? "font-mono" : "font-sans"} text-xl sm:text-2xl font-bold text-[#c8102e] dark:text-[#fb7185] tabular-nums`}>
                  {language === "bn" ? "৳০ চার্জ" : "100% Free"}
                </div>
                <div className="text-xs sm:text-sm text-[var(--text-muted)] font-medium mt-0.5">
                  {t.hero.zeroCostLabel}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (5 cols): Emergency Dispatch Desk */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-7 shadow-[0_8px_30px_-12px_rgba(17,19,21,0.12)] space-y-5">
              <div className="flex items-center justify-between pb-3.5 border-b border-[var(--border-subtle)]">
                <div>
                  <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight">
                    {language === "bn" ? "তাৎক্ষণিক ইমার্জেন্সি ডিসপ্যাচ" : "Emergency Dispatch Desk"}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
                    {language === "bn"
                      ? "সারাদেশের ৬৪ জেলায় সরাসরি ডোনার সংযোগ"
                      : "Direct patient-to-donor routing across 64 districts"}
                  </p>
                </div>
                <span className={`inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#047857] dark:text-[#34d399] ${language === "en" ? "font-mono uppercase" : ""}`}>
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>{language === "bn" ? "সক্রিয়" : "ONLINE"}</span>
                </span>
              </div>

              <div className="space-y-3">
                {/* Action 1: Emergency SOS */}
                <button
                  type="button"
                  onClick={onOpenSos}
                  className="w-full min-h-[64px] p-4 rounded-lg bg-[#c8102e] hover:bg-[#a60d26] text-white text-left flex items-center justify-between group transition-colors cursor-pointer"
                >
                  <div>
                    <div className="text-base font-bold flex items-center gap-2">
                      <ShieldAlert size={18} aria-hidden="true" />
                      <span>{t.hero.btnNeedBlood}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-red-100 font-normal mt-0.5">
                      {language === "bn"
                        ? "৩ ধাপে নিকটস্থ রক্তদাতাদের কাছে জরুরি বার্তা পাঠান"
                        : "3-step verified broadcast to nearby matched donors"}
                    </p>
                  </div>
                  <ArrowRight
                    size={18}
                    className="shrink-0 group-hover:translate-x-1 transition-transform"
                    aria-hidden="true"
                  />
                </button>

                {/* Action 2: Become a Donor */}
                <Link
                  href="/donate"
                  className="w-full min-h-[64px] p-4 rounded-lg border border-[var(--border-strong)] hover:border-[#c8102e] bg-[var(--bg-main)] text-[var(--text-primary)] text-left flex items-center justify-between group transition-colors"
                >
                  <div>
                    <div className="text-base font-bold flex items-center gap-2">
                      <Heart size={18} className="text-[#c8102e] dark:text-[#fb7185]" aria-hidden="true" />
                      <span>{t.hero.btnDonate}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] font-normal mt-0.5">
                      {language === "bn"
                        ? "স্বেচ্ছাসেবী রক্তদাতা হিসেবে নাম যুক্ত করুন"
                        : "Register as a voluntary donor & save lives"}
                    </p>
                  </div>
                  <ArrowRight
                    size={18}
                    className="shrink-0 text-[var(--text-muted)] group-hover:text-[#c8102e] group-hover:translate-x-1 transition-all"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              {/* Direct Blood Group Quick Filter */}
              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
                  <span>{language === "bn" ? "গ্রুপ অনুযায়ী দ্রুত খুঁজুন:" : "Quick Search by Group:"}</span>
                  <Link
                    href="/search"
                    className="inline-flex items-center gap-1 text-[#c8102e] dark:text-[#fb7185] hover:underline font-bold"
                  >
                    <Search size={12} aria-hidden="true" />
                    <span>{language === "bn" ? "সম্পূর্ণ সার্চ" : "All Groups"}</span>
                  </Link>
                </div>

                <div className="grid grid-cols-6 gap-1.5">
                  {QUICK_GROUPS.map((grp) => (
                    <Link
                      key={grp}
                      href={`/search?bloodGroup=${encodeURIComponent(grp)}`}
                      className="min-h-[42px] flex items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] hover:border-[#c8102e] hover:bg-[#c8102e]/5 text-sm font-mono font-bold text-[var(--text-primary)] hover:text-[#c8102e] dark:hover:text-[#fb7185] transition-colors"
                    >
                      {grp}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
