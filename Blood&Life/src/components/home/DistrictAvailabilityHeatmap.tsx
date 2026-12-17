"use client";

import React, { useState } from "react";
import { DIVISIONS, DISTRICTS } from "@/lib/geo/bangladeshData";
import { useLanguage } from "@/lib/i18n/context";
import { MapPin, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export function DistrictAvailabilityHeatmap() {
  const { language } = useLanguage();
  const [selectedDiv, setSelectedDiv] = useState<string>("dhaka");

  const divisionStats: Record<string, { donors: number; activeCases: number }> = {
    dhaka: { donors: 14200, activeCases: 42 },
    chittagong: { donors: 8900, activeCases: 26 },
    rajshahi: { donors: 4300, activeCases: 14 },
    khulna: { donors: 3800, activeCases: 11 },
    sylhet: { donors: 2900, activeCases: 9 },
    barishal: { donors: 1850, activeCases: 6 },
    rangpur: { donors: 2200, activeCases: 8 },
    mymensingh: { donors: 1750, activeCases: 5 },
  };

  const activeDivision = DIVISIONS.find((d) => d.id === selectedDiv) || DIVISIONS[0];
  const activeStats = divisionStats[selectedDiv] || { donors: 1000, activeCases: 5 };
  const districtsInDiv = DISTRICTS.filter(
    (d) => d.division.toLowerCase() === activeDivision.nameEn.toLowerCase()
  );

  return (
    <section className="py-12 sm:py-16 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-7">
        {/* Asymmetric Header + Division Telemetry Summary */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <div className="editorial-rule-crimson" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
              {language === "bn"
                ? "৬৪ জেলায় রক্তদাতা ও চাহিদার লাইভ প্রাপ্যতা"
                : "National Availability Across 64 Districts"}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {language === "bn"
                ? "বিভাগ নির্বাচন করে সরাসরি আপনার জেলার রক্তদাতা ও উপজেলাভিত্তিক রিজার্ভ দেখুন।"
                : "Select a division below to inspect district readiness and dispatch donors directly."}
            </p>
          </div>

          {/* Crisp Division Metrics Ledger */}
          <div className="grid grid-cols-3 border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-main)] divide-x divide-[var(--border-subtle)] shrink-0">
            <div className="px-4 py-3">
              <span className="text-xs font-medium text-[var(--text-muted)] block">
                {language === "bn" ? "সক্রিয় জেলা" : "Districts"}
              </span>
              <span className="font-mono text-lg sm:text-xl font-bold text-[var(--text-primary)] tabular-nums">
                {districtsInDiv.length}
              </span>
            </div>
            <div className="px-4 py-3">
              <span className="text-xs font-medium text-[var(--text-muted)] block">
                {language === "bn" ? "প্রস্তুত দাতা" : "Ready Donors"}
              </span>
              <span className="font-mono text-lg sm:text-xl font-bold text-[#047857] dark:text-[#34d399] tabular-nums">
                {activeStats.donors.toLocaleString()}
              </span>
            </div>
            <div className="px-4 py-3">
              <span className="text-xs font-medium text-[var(--text-muted)] block">
                {language === "bn" ? "চলমান কেস" : "Live Cases"}
              </span>
              <span className="font-mono text-lg sm:text-xl font-bold text-[#c8102e] dark:text-[#fb7185] tabular-nums">
                {activeStats.activeCases}
              </span>
            </div>
          </div>
        </div>

        {/* Architectural Division Tabs */}
        <div
          role="tablist"
          aria-label={language === "bn" ? "বিভাগ নির্বাচন" : "Bangladesh Divisions"}
          className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[var(--border-subtle)]"
        >
          {DIVISIONS.map((div) => {
            const isActive = selectedDiv === div.id;
            return (
              <button
                key={div.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedDiv(div.id)}
                className={`min-h-[44px] px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? "border-[#c8102e] text-[#c8102e] dark:border-[#fb7185] dark:text-[#fb7185] bg-[#c8102e]/5"
                    : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-main)]"
                }`}
              >
                {language === "bn" ? div.nameBn : div.nameEn}
              </button>
            );
          })}
        </div>

        {/* Crisp Hairline Architectural District Matrix (Zero nested rounded boxes) */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="px-4 py-3.5 bg-[var(--surface-card)] border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
              <MapPin size={16} className="text-[#c8102e] dark:text-[#fb7185]" aria-hidden="true" />
              <span>
                {language === "bn"
                  ? `${activeDivision.nameBn} বিভাগের জেলাসমূহ`
                  : `${activeDivision.nameEn} Division District Index`}
              </span>
            </div>
            <Link
              href={`/directory?division=${encodeURIComponent(activeDivision.nameEn)}`}
              className="text-xs sm:text-sm font-bold text-[#c8102e] dark:text-[#fb7185] hover:underline inline-flex items-center gap-1"
            >
              <span>{language === "bn" ? "ডিরেক্টরিতে দেখুন" : "Open Directory"}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 [&>*]:border-r [&>*]:border-b [&>*]:border-[var(--border-subtle)] -mr-[1px] -mb-[1px]">
            {districtsInDiv.map((dst) => (
              <Link
                key={dst.id}
                href={`/search?division=${encodeURIComponent(activeDivision.nameEn)}&district=${encodeURIComponent(dst.nameEn)}`}
                className="min-h-[64px] p-4 hover:bg-[var(--surface-card)] transition-colors flex items-center justify-between group"
              >
                <div>
                  <span className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[#c8102e] dark:group-hover:text-[#fb7185] transition-colors block">
                    {language === "bn" ? dst.nameBn : dst.nameEn}
                  </span>
                  <span className="text-xs text-[var(--text-muted)] tabular-nums">
                    <span className="font-mono">{dst.upazilas.length}</span> {language === "bn" ? "উপজেলা" : "Upazilas"}
                  </span>
                </div>
                <ArrowUpRight
                  size={14}
                  className="text-[var(--text-muted)] opacity-40 group-hover:opacity-100 group-hover:text-[#c8102e] dark:group-hover:text-[#fb7185] transition-all shrink-0"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
