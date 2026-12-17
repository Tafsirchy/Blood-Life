"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/i18n/context";
import { AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";
import Link from "next/link";

export function EligibilityCalculator() {
  const { language } = useLanguage();
  const [lastDonationDate, setLastDonationDate] = useState<string>("");
  const [weightKg, setWeightKg] = useState<number>(62);
  const [ageYears, setAgeYears] = useState<number>(24);
  const [hasTattooOrSurgery, setHasTattooOrSurgery] = useState<boolean>(false);

  const calculateEligibility = () => {
    const minWeight = 48;
    const minAge = 18;
    const maxAge = 65;

    let eligible = true;
    const reasons: string[] = [];
    let nextEligibleDateString = "";

    if (ageYears < minAge || ageYears > maxAge) {
      eligible = false;
      reasons.push(
        language === "bn"
          ? `বয়স ১৮ থেকে ৬৫ বছরের মধ্যে হতে হবে (বর্তমান: ${ageYears})`
          : `Age must be between 18 and 65 (current: ${ageYears})`
      );
    }

    if (weightKg < minWeight) {
      eligible = false;
      reasons.push(
        language === "bn"
          ? `ওজন কমপক্ষে ৪৮ কেজি হতে হবে (বর্তমান: ${weightKg} কেজি)`
          : `Weight must be at least 48 kg (current: ${weightKg} kg)`
      );
    }

    if (hasTattooOrSurgery) {
      eligible = false;
      reasons.push(
        language === "bn"
          ? "গত ৬ মাসের মধ্যে ট্যাটু বা বড় কোনো সার্জারি থাকলে সাময়িক বিরতি প্রয়োজন"
          : "Tattoo, piercing, or major surgery within the last 6 months requires temporary deferral"
      );
    }

    if (lastDonationDate) {
      const last = new Date(lastDonationDate);
      const today = new Date();
      const diffTime = today.getTime() - last.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      const cooldownDays = 90;

      if (diffDays < cooldownDays) {
        eligible = false;
        const daysRemaining = cooldownDays - diffDays;
        const nextDate = new Date(last);
        nextDate.setDate(nextDate.getDate() + cooldownDays);
        nextEligibleDateString = nextDate.toLocaleDateString(
          language === "bn" ? "bn-BD" : "en-US",
          { year: "numeric", month: "short", day: "numeric" }
        );
        reasons.push(
          language === "bn"
            ? `৯০ দিনের বিরতি আবশ্যক। আরও ${daysRemaining} দিন পর (${nextEligibleDateString}) রক্তদান করতে পারবেন।`
            : `A 90-day cooldown is required. Eligible again in ${daysRemaining} days (${nextEligibleDateString}).`
        );
      }
    }

    return { eligible, reasons };
  };

  const result = calculateEligibility();

  const whoStandards = [
    {
      labelEn: "Age Range",
      labelBn: "বয়সের সীমা",
      valEn: "18 – 65 Years",
      valBn: "১৮ – ৬৫ বছর",
    },
    {
      labelEn: "Minimum Weight",
      labelBn: "ন্যূনতম ওজন",
      valEn: "48 kg+",
      valBn: "৪৮+ কেজি",
    },
    {
      labelEn: "Hemoglobin Threshold",
      labelBn: "হিমোগ্লোবিন মাত্রা",
      valEn: "≥ 12.5 g/dL",
      valBn: "≥ ১২.৫ g/dL",
    },
    {
      labelEn: "Recovery Cooldown",
      labelBn: "নিরাপদ বিরতি",
      valEn: "90 Days",
      valBn: "৯০ দিন",
    },
  ];

  return (
    <section className="py-12 sm:py-16 border-b border-[var(--border-subtle)] bg-[var(--bg-main)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column (5 cols): Editorial Guidelines + WHO Standard Ledger */}
          <div className="lg:col-span-5 space-y-5">
            <div className="editorial-rule-crimson" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight leading-tight">
              {language === "bn" ? "আপনি কি আজ রক্তদান করতে প্রস্তুত?" : "Are You Ready to Donate Today?"}
            </h2>

            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {language === "bn"
                ? "রক্তদাতার শারীরিক সুস্থতা আমাদের সর্বোচ্চ অগ্রাধিকার। আন্তর্জাতিক স্বাস্থ্য মানদণ্ড অনুযায়ী তাৎক্ষণিক আপনার উপযুক্ততা যাচাই করুন।"
                : "Donor health comes first. Verify your biological readiness against clinical WHO and Red Crescent benchmarks."}
            </p>

            {/* Clean Typographic Reference Ledger (no nested card inside a card) */}
            <div className="pt-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] pb-2">
                {language === "bn" ? "WHO ও মেডিকেল মানদণ্ড" : "Clinical Reference Standards"}
              </div>
              <dl className="border-y border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                {whoStandards.map((item) => (
                  <div key={item.labelEn} className="py-3 flex items-center justify-between text-sm">
                    <dt className="font-medium text-[var(--text-secondary)]">
                      {language === "bn" ? item.labelBn : item.labelEn}
                    </dt>
                    <dd className={`${language === "en" ? "font-mono" : "font-sans"} font-bold text-[var(--text-primary)] tabular-nums`}>
                      {language === "bn" ? item.valBn : item.valEn}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Right Column (7 cols): Interactive Diagnostic Form */}
          <div className="lg:col-span-7">
            <div className="rounded-xl bg-[var(--bg-surface)] p-6 sm:p-8 border border-[var(--border-subtle)] space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="eligibility-age"
                    className="block text-xs sm:text-sm font-bold text-[var(--text-secondary)] mb-1.5"
                  >
                    {language === "bn" ? "আপনার বয়স (বছর)" : "Your Age (Years)"}
                  </label>
                  <input
                    id="eligibility-age"
                    type="number"
                    min={15}
                    max={80}
                    value={ageYears}
                    onChange={(e) => setAgeYears(Number(e.target.value))}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] font-mono text-base font-bold text-[var(--text-primary)] focus:border-[#c8102e] outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="eligibility-weight"
                    className="block text-xs sm:text-sm font-bold text-[var(--text-secondary)] mb-1.5"
                  >
                    {language === "bn" ? "শারীরিক ওজন (কেজি)" : "Body Weight (kg)"}
                  </label>
                  <input
                    id="eligibility-weight"
                    type="number"
                    min={35}
                    max={150}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] font-mono text-base font-bold text-[var(--text-primary)] focus:border-[#c8102e] outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="eligibility-last-donation"
                  className="block text-xs sm:text-sm font-bold text-[var(--text-secondary)] mb-1.5"
                >
                  {language === "bn"
                    ? "সর্বশেষ রক্তদানের তারিখ (যদি পূর্বে দিয়ে থাকেন)"
                    : "Last Donation Date (leave blank if first time)"}
                </label>
                <input
                  id="eligibility-last-donation"
                  type="date"
                  value={lastDonationDate}
                  onChange={(e) => setLastDonationDate(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] font-mono text-base font-bold text-[var(--text-primary)] focus:border-[#c8102e] outline-none"
                />
              </div>

              <label className="flex items-start sm:items-center gap-3 cursor-pointer p-3.5 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors">
                <input
                  type="checkbox"
                  checked={hasTattooOrSurgery}
                  onChange={(e) => setHasTattooOrSurgery(e.target.checked)}
                  className="w-4 h-4 mt-1 sm:mt-0 rounded accent-[#c8102e] shrink-0"
                />
                <span className="text-xs sm:text-sm text-[var(--text-secondary)] font-medium leading-snug">
                  {language === "bn"
                    ? "গত ৬ মাসে কোনো ট্যাটু, পাইয়ার্সিং বা বড় ধরনের সার্জারি করিয়েছেন?"
                    : "Had a tattoo, piercing, or major surgical procedure in the last 6 months?"}
                </span>
              </label>

              {/* Diagnostic Result */}
              <div
                aria-live="polite"
                className={`p-4 sm:p-5 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  result.eligible
                    ? "bg-emerald-500/8 border-emerald-600/30 text-emerald-900 dark:text-emerald-200"
                    : "bg-amber-500/8 border-amber-600/30 text-amber-900 dark:text-amber-200"
                }`}
              >
                <div className="flex items-start gap-3">
                  {result.eligible ? (
                    <CheckCircle2 size={20} className="shrink-0 text-[#047857] dark:text-[#34d399] mt-0.5" aria-hidden="true" />
                  ) : (
                    <AlertCircle size={20} className="shrink-0 text-[#b45309] dark:text-[#fbbf24] mt-0.5" aria-hidden="true" />
                  )}

                  <div className="space-y-1">
                    <h3 className="text-sm sm:text-base font-extrabold">
                      {result.eligible
                        ? language === "bn"
                          ? "অভিনন্দন! আপনি রক্তদানের জন্য সম্পূর্ণ উপযুক্ত।"
                          : "Eligible to Donate — All WHO Criteria Met"
                        : language === "bn"
                        ? "সাময়িক বিরতি বা পর্যবেক্ষণ প্রয়োজন"
                        : "Temporary Deferral Applies"}
                    </h3>

                    {result.eligible ? (
                      <p className="text-xs sm:text-sm font-medium opacity-90">
                        {language === "bn"
                          ? "আপনার এক ব্যাগ রক্ত ৩ জন মুমূর্ষু রোগীর জীবন বাঁচাতে পারে।"
                          : "One 450ml donation can help save up to three hospital patients."}
                      </p>
                    ) : (
                      <ul className="text-xs sm:text-sm list-disc pl-4 space-y-1 font-medium opacity-90">
                        {result.reasons.map((reason, i) => (
                          <li key={i}>{reason}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {result.eligible && (
                  <Link
                    href="/donate"
                    className="min-h-[42px] px-4 py-2 rounded-lg bg-[#047857] hover:bg-[#065f46] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors self-start sm:self-center"
                  >
                    <span>{language === "bn" ? "রক্তদাতা হোন" : "Register Now"}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
