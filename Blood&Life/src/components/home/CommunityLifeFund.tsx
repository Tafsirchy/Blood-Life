"use client";

import React from "react";
import { useLanguage } from "@/lib/i18n/context";
import { Heart, ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export function CommunityLifeFund() {
  const { language } = useLanguage();

  const ledgerItems = [
    {
      itemEn: "Cloud Database & Serverless Runtime",
      itemBn: "ক্লাউড ডেটাবেস ও সার্ভার পরিচালনা",
      cost: "$0.00",
      noteEn: "Open architecture · Zero fee",
      noteBn: "সম্পূর্ণ উন্মুক্ত ও টেকসই",
    },
    {
      itemEn: "Emergency Push & Email Dispatch",
      itemBn: "জরুরী পুশ ও ইমেইল ডিসপ্যাচ ইঞ্জিন",
      cost: "$0.00",
      noteEn: "Free VAPID & transactional relay",
      noteBn: "বিনামূল্যে VAPID প্রযুক্তি",
    },
    {
      itemEn: "Prescription Verification Desk",
      itemBn: "ভলান্টিয়ার যাচাই ও হেল্পডেস্ক",
      cost: "Volunteer",
      noteEn: "Verified community triage team",
      noteBn: "স্বেচ্ছাসেবী ভলান্টিয়ার টিম",
    },
    {
      itemEn: "Destitute Patient Cross-Match & Bags",
      itemBn: "অসহায় রোগীদের রক্ত পরীক্ষা ও ব্যাগ অনুদান",
      cost: "100% Direct",
      noteEn: "Allocated solely to patient bills",
      noteBn: "সরাসরি রোগীর বিল পরিশোধ",
    },
  ];

  return (
    <section
      id="life-fund"
      className="scroll-mt-20 py-12 sm:py-16 border-b border-[var(--border-subtle)] bg-[var(--bg-main)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start lg:items-center">
          {/* Left Narrative & Actions */}
          <div className="lg:col-span-6 space-y-5">
            <div className="editorial-rule-crimson" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight leading-tight">
              {language === "bn" ? "ব্লাড অ্যান্ড লাইফ কমিউনিটি ফান্ড" : "The BLOOD&LIFE Community Life Fund"}
            </h2>

            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-xl">
              {language === "bn"
                ? "ব্লাড অ্যান্ড লাইফ ব্যবহারে রোগী বা রক্তদাতার কোনো ফি নেই। তবে অসচ্ছল রোগীদের রক্তের ক্রস-ম্যাচিং পরীক্ষা ও ব্যাগ কেনার সামর্থ্য না থাকলে কমিউনিটি ফান্ড থেকে সরাসরি সহায়তা দেওয়া হয়।"
                : "BLOOD&LIFE charges zero fees to patients or donors. When impoverished ICU patients cannot afford screening kits or blood bags, 100% of our Community Fund goes directly to their hospital bill."}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/funding" className="btn-emergency text-sm">
                <Heart size={15} className="fill-current" aria-hidden="true" />
                <span>{language === "bn" ? "অসহায় রোগীর পাশে দাঁড়ান" : "Support Life Fund"}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>

              <Link
                href="/funding#transparency"
                className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[var(--border-strong)] hover:border-[#c8102e] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 transition-colors"
              >
                <span>{language === "bn" ? "অডিট রিপোর্ট দেখুন" : "View Full Audit"}</span>
              </Link>
            </div>
          </div>

          {/* Right Authentic Financial Statement Ledger */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
              <div className="px-5 py-3.5 bg-[var(--surface-card)] border-b border-[var(--border-subtle)] flex items-center justify-between">
                <span className={`${language === "en" ? "font-mono uppercase" : "font-sans"} text-xs sm:text-sm font-bold tracking-wider text-[var(--text-primary)]`}>
                  {language === "bn" ? "পাবলিক ট্রান্সপারেন্সি লেজার" : "PUBLIC TRANSPARENCY LEDGER"}
                </span>
                <span className="text-xs font-bold text-[#047857] dark:text-[#34d399] inline-flex items-center gap-1">
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>{language === "bn" ? "অডিট ভেরিফাইড" : "Audit Verified"}</span>
                </span>
              </div>

              <div className="divide-y divide-[var(--border-subtle)]">
                {ledgerItems.map((item) => (
                  <div
                    key={item.itemEn}
                    className="px-5 py-4 flex items-center justify-between gap-4 text-sm"
                  >
                    <div>
                      <div className="font-bold text-[var(--text-primary)]">
                        {language === "bn" ? item.itemBn : item.itemEn}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">
                        {language === "bn" ? item.noteBn : item.noteEn}
                      </div>
                    </div>
                    <div className="font-mono font-bold text-[#047857] dark:text-[#34d399] tabular-nums shrink-0 text-right">
                      {item.cost}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
