"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/i18n/context";
import { CLINICAL_CONDITIONS } from "@/lib/clinicalDiseases";
import { AlertTriangle, CheckCircle2, ArrowRight, Building2, Heart, ChevronRight } from "lucide-react";
import Link from "next/link";

export function ClinicalDiseaseShield() {
  const { language } = useLanguage();
  const featuredConditions = CLINICAL_CONDITIONS.filter((c) => c.isFeaturedHome);
  const [selectedId, setSelectedId] = useState<string>(featuredConditions[0]?.id || "thalassemia");

  const currentCondition =
    featuredConditions.find((c) => c.id === selectedId) || featuredConditions[0];

  const getComponentPill = (type: string) => {
    switch (type) {
      case "platelets":
        return {
          color: "bg-amber-500/10 text-[#b45309] dark:text-[#fbbf24] border-amber-500/30",
        };
      case "ffp":
        return {
          color: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30",
        };
      case "whole_blood":
        return {
          color: "bg-[#c8102e]/10 text-[#c8102e] dark:text-[#fb7185] border-[#c8102e]/30",
        };
      default:
        return {
          color: "bg-[#c8102e]/10 text-[#c8102e] dark:text-[#fb7185] border-[#c8102e]/30",
        };
    }
  };

  const currentPill = getComponentPill(currentCondition.componentType);

  return (
    <section className="py-12 sm:py-16 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Left-Aligned Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="editorial-rule-crimson" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
              {language === "bn"
                ? "রক্তজনিত জটিল রোগ ও সঠিক রক্তের উপাদান"
                : "Blood-Related Conditions & Component Protocols"}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)]">
              {language === "bn"
                ? "কোন রোগে রক্তের কোন উপাদান কত ব্যাগ লাগে এবং চিকিৎসকদের জরুরি নির্দেশনা জানুন।"
                : "Select a condition to review required blood components (PRBC, Platelets, FFP) and hospital guidance."}
            </p>
          </div>

          <Link
            href="/clinical-shield"
            className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[var(--border-strong)] hover:border-[#c8102e] text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:text-[#c8102e] dark:hover:text-[#fb7185] inline-flex items-center gap-1.5 shrink-0 transition-colors self-start md:self-auto"
          >
            <span>{language === "bn" ? "সম্পূর্ণ ক্লিনিক্যাল শিল্ড দেখুন" : "Explore All Conditions"}</span>
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>

        {/* Split-Pane Medical Console */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Selector List (4 cols) */}
          <div className="lg:col-span-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] divide-y divide-[var(--border-subtle)] overflow-hidden">
            <div className="px-4 py-3 bg-[var(--surface-card)] text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              {language === "bn" ? "রোগ নির্বাচন করুন" : "Select Condition"}
            </div>

            {featuredConditions.map((item) => {
              const isSelected = selectedId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-pressed={isSelected}
                  className={`w-full min-h-[64px] px-4 py-3.5 text-left transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? "bg-[var(--bg-surface)] text-[#c8102e] dark:text-[#fb7185]"
                      : "hover:bg-[var(--surface-card)] text-[var(--text-primary)]"
                  }`}
                >
                  <div>
                    <div className="text-sm sm:text-base font-bold flex items-center gap-2">
                      <span>
                        {language === "bn" ? item.nameBn.split("(")[0] : item.nameEn.split("&")[0]}
                      </span>
                      {item.urgency === "Critical" && (
                        <span className="font-mono text-xs uppercase font-semibold px-2 py-0.5 rounded bg-[#c8102e]/10 text-[#c8102e] dark:text-[#fb7185]">
                          Critical
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] font-medium mt-0.5">
                      {language === "bn" ? item.primaryComponentBn.split("(")[0] : item.primaryComponentEn.split("(")[0]}
                    </div>
                  </div>

                  <ChevronRight
                    size={16}
                    className={`shrink-0 transition-transform ${isSelected ? "translate-x-0.5" : "text-[var(--text-muted)]"}`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Right Dynamic Medical Dossier (8 cols) */}
          <div className="lg:col-span-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded text-xs font-bold border ${currentPill.color}`}>
                    {language === "bn" ? currentCondition.primaryComponentBn : currentCondition.primaryComponentEn}
                  </span>
                  <span className="text-xs font-semibold text-[var(--text-muted)]">
                    · {language === "bn" ? currentCondition.categoryBn : currentCondition.categoryEn}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] tracking-tight">
                  {language === "bn" ? currentCondition.nameBn : currentCondition.nameEn}
                </h3>
              </div>

              <div className="shrink-0 sm:text-right border-l-2 sm:border-l-0 sm:border-r-2 border-[#c8102e] pl-3 sm:pl-0 sm:pr-3">
                <span className="text-xs font-bold text-[var(--text-muted)] uppercase block">
                  {language === "bn" ? "প্রয়োজনীয় পরিমাণ" : "Required Units"}
                </span>
                <span className={`${language === "en" ? "font-mono" : "font-sans"} text-sm sm:text-base font-bold text-[#c8102e] dark:text-[#fb7185] tabular-nums`}>
                  {language === "bn" ? currentCondition.unitsNeededBn : currentCondition.unitsNeededEn}
                </span>
              </div>
            </div>

            {/* Symptoms & Precautions with crisp vertical hairline divider */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:divide-x divide-[var(--border-subtle)]">
              <div className="space-y-2.5 md:pr-2">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#c8102e] dark:text-[#fb7185]">
                  <AlertTriangle size={15} aria-hidden="true" />
                  <span>{language === "bn" ? "রোগের প্রধান লক্ষণসমূহ" : "Clinical Symptoms"}</span>
                </div>
                <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                  {(language === "bn" ? currentCondition.symptomsBn : currentCondition.symptomsEn)
                    .slice(0, 3)
                    .map((sym, sIdx) => (
                      <li key={sIdx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#c8102e] mt-2 shrink-0" />
                        <span>{sym}</span>
                      </li>
                    ))}
                </ul>
              </div>

              <div className="space-y-2.5 md:pl-6">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#047857] dark:text-[#34d399]">
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>{language === "bn" ? "জরুরি চিকিৎসা সতর্কতা" : "Clinical Precautions"}</span>
                </div>
                <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                  {(language === "bn" ? currentCondition.precautionsBn : currentCondition.precautionsEn)
                    .slice(0, 3)
                    .map((pre, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#047857] mt-2 shrink-0" />
                        <span>{pre}</span>
                      </li>
                    ))}
                </ul>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-start gap-3 text-sm text-[var(--text-secondary)]">
              <Building2 size={17} className="shrink-0 mt-0.5 text-[#b45309] dark:text-[#fbbf24]" aria-hidden="true" />
              <div>
                <strong className="font-bold text-[var(--text-primary)] block mb-0.5">
                  {language === "bn" ? "হাসপাতাল ও চিকিৎসকের জরুরি প্রটোকল" : "Hospital Clinical Protocol"}
                </strong>
                <span>
                  {language === "bn"
                    ? currentCondition.hospitalGuidelinesBn
                    : currentCondition.hospitalGuidelinesEn}
                </span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs sm:text-sm text-[var(--text-muted)] font-medium">
                {language === "bn"
                  ? `পৌনঃপুনিকতা: ${currentCondition.frequencyBn}`
                  : `Schedule: ${currentCondition.frequencyEn}`}
              </span>

              <div className="flex items-center gap-2.5">
                <Link href="/search" className="btn-emergency text-xs sm:text-sm">
                  <Heart size={14} className="fill-current" aria-hidden="true" />
                  <span>{language === "bn" ? "রক্তদাতা খুঁজুন" : "Find Matched Donors"}</span>
                </Link>

                <Link
                  href="/clinical-shield"
                  className="min-h-[42px] px-4 py-2 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--surface-card)] border border-[var(--border-subtle)] text-xs sm:text-sm font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>{language === "bn" ? "বিস্তারিত গাইড" : "Full Guide"}</span>
                  <ArrowRight size={12} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
