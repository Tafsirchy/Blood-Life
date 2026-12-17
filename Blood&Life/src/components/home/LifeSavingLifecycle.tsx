"use client";

import React from "react";
import { useLanguage } from "@/lib/i18n/context";
import { Radio, ShieldCheck, HeartHandshake, CheckCircle2 } from "lucide-react";

export function LifeSavingLifecycle() {
  const { language } = useLanguage();

  const steps = [
    {
      num: "01",
      stageEn: "Dispatch",
      stageBn: "সম্প্রচার",
      icon: Radio,
      titleEn: "Instant Emergency Broadcast",
      titleBn: "তাৎক্ষণিক জরুরী ব্রডকাস্ট",
      descEn:
        "Patient or attendant posts an emergency request with hospital ward location and prescription verification in under 60 seconds.",
      descBn:
        "রোগী বা স্বজন মাত্র ৬০ সেকেন্ডে হাসপাতালের ঠিকানা ও প্রেসক্রিপশন দিয়ে জরুরী রক্তের আবেদন সাবমিট করেন।",
      highlightEn: "Sub-minute dispatch",
      highlightBn: "৬০ সেকেন্ডে সম্প্রচার",
      accentColor: "text-[#c8102e] dark:text-[#fb7185]",
    },
    {
      num: "02",
      stageEn: "Triage",
      stageBn: "যাচাই ও ম্যাচিং",
      icon: ShieldCheck,
      titleEn: "Volunteer Triage & Geo-Match",
      titleBn: "ভলান্টিয়ার যাচাই ও নিকটস্থ ম্যাচিং",
      descEn:
        "Medical volunteers validate the hospital bed ticket while matching algorithms alert eligible donors within a 5–10 km radius.",
      descBn:
        "ভলান্টিয়াররা প্রেসক্রিপশন যাচাই করেন এবং অ্যালগরিদম হাসপাতালের ৫–১০ কিমি ব্যাসার্ধের উপযুক্ত রক্তদাতাদের সতর্ক করে।",
      highlightEn: "Zero broker guarantee",
      highlightBn: "শতভাগ দালালমুক্ত ও নিরাপদ",
      accentColor: "text-[#b45309] dark:text-[#fbbf24]",
    },
    {
      num: "03",
      stageEn: "Transfusion",
      stageBn: "রক্তদান ও সুরক্ষা",
      icon: HeartHandshake,
      titleEn: "Direct Transfusion & Cooldown",
      titleBn: "সরাসরি রক্তদান ও ৯০ দিনের বিরতি",
      descEn:
        "The donor reaches the ward directly, donates at zero cost, and enters a protected 90-day biological recovery lock.",
      descBn:
        "স্বেচ্ছাসেবী রক্তদাতা সরাসরি হাসপাতালে গিয়ে বিনামূল্যে রক্তদান করেন এবং তাঁর অ্যাকাউন্টে ৯০ দিনের বিশ্রাম চালু হয়।",
      highlightEn: "100% Free & Transparent",
      highlightBn: "১০০% বিনামূল্যে সেবা",
      accentColor: "text-[#047857] dark:text-[#34d399]",
    },
  ];

  return (
    <section className="py-12 sm:py-16 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8 sm:space-y-10">
        {/* Left-Aligned Architectural Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="editorial-rule-crimson" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
              {language === "bn" ? "কীভাবে কাজ করে ব্লাড অ্যান্ড লাইফ?" : "The Three-Stage Clinical Dispatch Protocol"}
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-md leading-relaxed">
            {language === "bn"
              ? "রোগী থেকে রক্তদাতা — দালালমুক্ত, প্রেসক্রিপশন-যাচাইকৃত ও স্বচ্ছ ডিজিটাল সংযোগ।"
              : "From hospital ward requisition to direct donor arrival in a verified clinical workflow."}
          </p>
        </div>

        {/* Connected Architectural 3-Column Blueprint (No redundant nested boxes) */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)] overflow-hidden">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.num} className="p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-2.5">
                      <span className={`font-mono text-2xl sm:text-3xl font-bold tabular-nums ${step.accentColor}`}>
                        {step.num}
                      </span>
                      <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        {language === "bn" ? step.stageBn : step.stageEn}
                      </span>
                    </div>
                    <Icon size={20} className={step.accentColor} aria-hidden="true" />
                  </div>

                  <h3 className="text-lg sm:text-xl font-extrabold text-[var(--text-primary)] tracking-tight">
                    {language === "bn" ? step.titleBn : step.titleEn}
                  </h3>

                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {language === "bn" ? step.descBn : step.descEn}
                  </p>
                </div>

                <div className="pt-4 border-t border-[var(--border-subtle)] inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#047857] dark:text-[#34d399]">
                  <CheckCircle2 size={15} className="shrink-0" aria-hidden="true" />
                  <span>{language === "bn" ? step.highlightBn : step.highlightEn}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
