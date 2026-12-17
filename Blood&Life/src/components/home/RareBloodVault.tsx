"use client";

import React from "react";
import { useLanguage } from "@/lib/i18n/context";
import { Shield, ArrowRight, Droplet, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export function RareBloodVault() {
  const { language } = useLanguage();

  const standardRareGroups = [
    { group: "O-", prevalence: "< 1.5%", roleEn: "Universal Red Cell Hero", roleBn: "সার্বজনীন লোহিত রক্তদাতা" },
    { group: "AB-", prevalence: "< 0.5%", roleEn: "Ultra-Rare Plasma Asset", roleBn: "বিরলতম প্লাজমা রক্তদাতা" },
    { group: "A-", prevalence: "< 1.0%", roleEn: "Critical Surgery Match", roleBn: "জরুরি সার্জারি রক্তদাতা" },
    { group: "B-", prevalence: "< 1.2%", roleEn: "High-Demand Negative", roleBn: "উচ্চ চাহিদার বিরল গ্রুপ" },
  ];

  const goldenBlood = {
    group: "Bombay (hh)",
    prevalence: "0.0004%",
    roleEn: "National Golden Blood Reserve",
    roleBn: "স্বর্ণরক্ত ও জাতীয় বিশেষায়িত রিজার্ভ",
  };

  return (
    <section className="py-12 sm:py-16 border-b border-[var(--border-subtle)] bg-[var(--bg-main)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Narrative Column (6 cols) */}
          <div className="lg:col-span-6 space-y-5">
            <div className="editorial-rule-crimson" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight leading-tight">
              {language === "bn"
                ? "নেগেটিভ ও বোম্বে ব্লাড গ্রুপের বিশেষ রিজার্ভ ভল্ট"
                : "The Specialized Rare & Rh-Negative Blood Vault"}
            </h2>

            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-xl">
              {language === "bn"
                ? "বাংলাদেশে নেগেটিভ ব্লাড গ্রুপের রক্তদাতার হার মাত্র ২–৩%। জরুরি মুহূর্তে অপারেশন বিলম্ব এড়াতে আমরা বজায় রাখি ভেরিফাইড রেয়ার ডোনার রিজার্ভ। আপনার নেগেটিভ গ্রুপ থাকলে আজই তালিকাভুক্ত হোন।"
                : "Rh-negative groups account for under 3% of Bangladesh's population. Our standby rare registry routes emergency matches immediately to prevent surgical delays."}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link href="/auth/register" className="btn-emergency text-sm">
                <Shield size={16} aria-hidden="true" />
                <span>{language === "bn" ? "রেয়ার ভল্টে যুক্ত হন" : "Join Rare Donor Vault"}</span>
              </Link>
              <Link
                href="/search?bloodGroup=O-"
                className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[var(--border-strong)] hover:border-[#c8102e] bg-[var(--bg-main)] text-sm font-bold text-[var(--text-primary)] inline-flex items-center gap-2 transition-colors"
              >
                <span>{language === "bn" ? "রেয়ার ডোনার খুঁজুন" : "Search Negative Donors"}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right Direct-Link Rare Group Matrix (6 cols) */}
          <div className="lg:col-span-6 space-y-3">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] overflow-hidden">
              <div className="grid grid-cols-2 [&>*]:border-r [&>*]:border-b [&>*]:border-[var(--border-subtle)] -mr-[1px] -mb-[1px]">
              {standardRareGroups.map((item) => (
                <Link
                  key={item.group}
                  href={`/search?bloodGroup=${encodeURIComponent(item.group)}`}
                  className="p-4 sm:p-5 hover:bg-[var(--surface-card)] transition-colors flex flex-col justify-between gap-2 group"
                >
                  <div className="flex items-start justify-between">
                    <span className="font-mono text-2xl sm:text-3xl font-bold text-[#c8102e] dark:text-[#fb7185] tracking-tight tabular-nums">
                      {item.group}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-[var(--text-muted)] tabular-nums">
                        {item.prevalence}
                      </span>
                      <ArrowUpRight
                        size={15}
                        className="text-[var(--text-muted)] opacity-50 group-hover:opacity-100 group-hover:text-[#c8102e] transition-all"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-[var(--text-secondary)]">
                    {language === "bn" ? item.roleBn : item.roleEn}
                  </span>
                </Link>
              ))}
              </div>
            </div>

            {/* Bombay (hh) Golden Blood Reserve Strip */}
            <Link
              href="/search?bloodGroup=Bombay"
              className="p-4 sm:p-5 rounded-lg bg-amber-500/8 dark:bg-amber-500/10 border border-amber-600/30 hover:border-amber-600/60 flex items-center justify-between gap-4 transition-colors group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-amber-500/15 border border-amber-600/30 flex items-center justify-center shrink-0">
                  <Droplet size={18} className="text-[#b45309] dark:text-[#fbbf24]" aria-hidden="true" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-lg sm:text-xl font-bold text-[#78350f] dark:text-[#fde68a]">
                      {goldenBlood.group}
                    </span>
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-amber-500/15 text-[#92400e] dark:text-[#fbbf24] tabular-nums">
                      {goldenBlood.prevalence}
                    </span>
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-[var(--text-secondary)] block mt-0.5">
                    {language === "bn" ? goldenBlood.roleBn : goldenBlood.roleEn}
                  </span>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#92400e] dark:text-[#fbbf24] shrink-0">
                <span className="hidden sm:inline">{language === "bn" ? "খুঁজুন" : "Inspect"}</span>
                <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
