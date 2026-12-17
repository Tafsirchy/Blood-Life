"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n/context";
import { Building2, ShieldCheck, MapPin, ArrowRight, Activity } from "lucide-react";

export function HospitalNetworkGrid() {
  const { language } = useLanguage();

  const hospitals = [
    {
      nameEn: "Dhaka Medical College Hospital",
      nameBn: "ঢাকা মেডিকেল কলেজ হাসপাতাল (DMCH)",
      locationEn: "Dhaka",
      locationBn: "ঢাকা",
      beds: "2,600+",
      badgeEn: "National Referral Center",
      badgeBn: "জাতীয় রেফারেল কেন্দ্র",
      specialtyEn: "Trauma & Emergency ICU",
      specialtyBn: "ট্রমা ও ইমার্জেন্সি আইসিইউ",
    },
    {
      nameEn: "BSMMU (PG Hospital)",
      nameBn: "বঙ্গবন্ধু শেখ মুজিব মেডিকেল বিশ্ববিদ্যালয়",
      locationEn: "Shahbagh, Dhaka",
      locationBn: "শাহবাগ, ঢাকা",
      beds: "1,900+",
      badgeEn: "Specialized Transfusion Unit",
      badgeBn: "বিশেষায়িত ট্রান্সফিউশন ইউনিট",
      specialtyEn: "Hematology & Dialysis",
      specialtyBn: "হেমাটোলজি ও ডায়ালাইসিস",
    },
    {
      nameEn: "Chittagong Medical College Hospital",
      nameBn: "চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল (CMCH)",
      locationEn: "Chittagong",
      locationBn: "চট্টগ্রাম",
      beds: "2,200+",
      badgeEn: "Division Trauma Center",
      badgeBn: "বিভাগীয় প্রধান ট্রমা সেন্টার",
      specialtyEn: "Burn & Critical Care",
      specialtyBn: "বার্ন ও ক্রিটিক্যাল কেয়ার",
    },
    {
      nameEn: "Rajshahi Medical College Hospital",
      nameBn: "রাজশাহী মেডিকেল কলেজ হাসপাতাল",
      locationEn: "Rajshahi",
      locationBn: "রাজশাহী",
      beds: "1,200+",
      badgeEn: "Northern Healthcare Hub",
      badgeBn: "উত্তরাঞ্চলীয় রেফারেল কেন্দ্র",
      specialtyEn: "Cardiology & Surgery",
      specialtyBn: "কার্ডিওলজি ও সার্জারি",
    },
    {
      nameEn: "Sylhet MAG Osmani Medical College",
      nameBn: "সিলেট এম এ জি ওসমানী মেডিকেল কলেজ",
      locationEn: "Sylhet",
      locationBn: "সিলেট",
      beds: "1,000+",
      badgeEn: "Eastern Trauma Center",
      badgeBn: "পূর্বাঞ্চলীয় রেফারেল হাব",
      specialtyEn: "Maternity & Pediatric ICU",
      specialtyBn: "মাতৃত্ব ও পেডিয়াট্রিক আইসিইউ",
    },
    {
      nameEn: "Sher-e-Bangla Medical College Hospital",
      nameBn: "শের-ই-বাংলা মেডিকেল কলেজ হাসপাতাল",
      locationEn: "Barishal",
      locationBn: "বরিশাল",
      beds: "1,000+",
      badgeEn: "Southern Healthcare Hub",
      badgeBn: "দক্ষিণাঞ্চলীয় প্রধান হাসপাতাল",
      specialtyEn: "General & Emergency Surgery",
      specialtyBn: "জেনারেল ও ইমার্জেন্সি সার্জারি",
    },
  ];

  return (
    <section className="py-12 sm:py-16 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="editorial-rule-crimson" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
              {language === "bn"
                ? "শীর্ষ হাসপাতাল ও জরুরি ট্রমা সেন্টার নেটওয়ার্ক"
                : "Institutional Hospital & Blood Bank Network"}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)]">
              {language === "bn"
                ? "জরুরী সার্জারি ও আইসিইউ ট্রান্সফিউশনে সরাসরি স্বেচ্ছাসেবী রক্তদাতাদের সমন্বিত নেটওয়ার্ক।"
                : "Coordinated volunteer response across major tertiary medical colleges and surgical ICUs."}
            </p>
          </div>

          <Link href="/hospitals" className="btn-emergency text-xs sm:text-sm shrink-0 self-start md:self-auto">
            <Activity size={15} aria-hidden="true" />
            <span>
              {language === "bn"
                ? "লাইভ হাসপাতাল চাহিদা ও অপারেশন শিডিউল"
                : "Live Hospital Demand Board"}
            </span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {/* Hairline-Divided 3x2 Institutional Directory Grid */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 [&>*]:border-r [&>*]:border-b [&>*]:border-[var(--border-subtle)] -mr-[1px] -mb-[1px]">
          {hospitals.map((hosp) => (
            <div
              key={hosp.nameEn}
              className="p-6 flex flex-col justify-between gap-5 hover:bg-[var(--surface-card)] transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--text-muted)]">
                    <MapPin size={14} className="text-[#c8102e] dark:text-[#fb7185] shrink-0" aria-hidden="true" />
                    <span>{language === "bn" ? hosp.locationBn : hosp.locationEn}</span>
                  </div>
                  <span className="text-xs font-bold text-[var(--text-primary)] tabular-nums">
                    <span className="font-mono">{hosp.beds}</span> {language === "bn" ? "শয্যা" : "Beds"}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)] leading-snug">
                  {language === "bn" ? hosp.nameBn : hosp.nameEn}
                </h3>

                <div className="text-xs sm:text-sm font-medium text-[var(--text-secondary)]">
                  {language === "bn" ? hosp.specialtyBn : hosp.specialtyEn}
                </div>
              </div>

              <div className="pt-3.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                <span className="font-bold text-[#047857] dark:text-[#34d399] inline-flex items-center gap-1">
                  <ShieldCheck size={14} aria-hidden="true" />
                  <span>{language === "bn" ? hosp.badgeBn : hosp.badgeEn}</span>
                </span>
                <span className="font-mono font-bold text-[var(--text-muted)]">24/7</span>
              </div>
            </div>
          ))}
          </div>
        </div>

        {/* Institutional Onboarding Strip */}
        <div className="rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
            <Building2 size={17} className="text-[#c8102e] dark:text-[#fb7185] shrink-0" aria-hidden="true" />
            <span className="font-medium">
              {language === "bn"
                ? "আপনার হাসপাতাল বা ব্লাড ব্যাংক তালিকায় যুক্ত করতে মেডিকেল কোঅর্ডিনেশন ডেস্কে যোগাযোগ করুন।"
                : "Hospital blood bank administrators can join the live BLOOD&LIFE clinical coordination desk."}
            </span>
          </div>
          <Link
            href="/about"
            className="inline-flex items-center gap-1 font-bold text-[#c8102e] dark:text-[#fb7185] hover:underline shrink-0"
          >
            <span>{language === "bn" ? "পার্টনারশিপ গাইডলাইন" : "Partner Guidelines"}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
