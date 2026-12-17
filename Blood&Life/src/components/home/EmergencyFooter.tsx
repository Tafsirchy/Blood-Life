"use client";

import React from "react";
import { useLanguage } from "@/lib/i18n/context";
import { BloodLagbeLogo } from "@/components/brand/BloodLagbeLogo";
import { PhoneCall, ShieldCheck } from "lucide-react";
import Link from "next/link";

export function EmergencyFooter() {
  const { t, language } = useLanguage();

  return (
    <footer className="bg-[var(--bg-main)] border-t border-[var(--border-subtle)] text-[var(--text-secondary)]">
      {/* 24/7 National Emergency Hotline Bar */}
      <div className="bg-[#c8102e] text-white px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm font-bold">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-white shrink-0" aria-hidden="true" />
            <span>
              {language === "bn"
                ? "২৪/৭ সার্বক্ষণিক জরুরী মেডিক্যাল হেল্পলাইন: ৯৯৯ / +৮৮০ ১৮০০-ব্লাড"
                : "24/7 National Emergency Hotline: 999 / +880 1800-BLOOD"}
            </span>
          </div>

          <a
            href="tel:999"
            className="min-h-[36px] px-4 py-1.5 bg-white text-[#c8102e] rounded-md hover:bg-rose-50 transition-colors font-extrabold text-xs inline-flex items-center gap-1.5 shrink-0"
          >
            <PhoneCall size={13} aria-hidden="true" />
            <span>{language === "bn" ? "কল করুন ৯৯৯" : "Call 999"}</span>
          </a>
        </div>
      </div>

      {/* Main Directory */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Summary */}
          <div className="lg:col-span-2 space-y-3">
            <BloodLagbeLogo size="md" />
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-sm">
              {language === "bn"
                ? "ব্লাড অ্যান্ড লাইফ (BLOOD&LIFE) বাংলাদেশের ৬৪ জেলায় জরুরী রোগী ও স্বেচ্ছাসেবী রক্তদাতাদের সরাসরি সংযুক্ত করার একটি অলাভজনক জীবনরক্ষাকারী নেটওয়ার্ক।"
                : "BLOOD&LIFE is a non-profit digital emergency network connecting critical hospital patients with verified voluntary donors across all 64 districts in Bangladesh."}
            </p>
            <div className="text-xs sm:text-sm font-bold text-[#047857] dark:text-[#34d399] inline-flex items-center gap-1.5">
              <ShieldCheck size={15} aria-hidden="true" />
              <span>{language === "bn" ? "১০০% বিনামূল্যে • দালালমুক্ত নীতি" : "100% Free & Verified • Zero Broker Policy"}</span>
            </div>
          </div>

          {/* Fast Services */}
          <div className="space-y-2.5">
            <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
              {language === "bn" ? "দ্রুত সেবা" : "Dispatch Services"}
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link href="/search" className="hover:text-[#c8102e] dark:hover:text-[#fb7185] transition-colors">
                  {language === "bn" ? "রক্তদাতা ও আবেদন খুঁজুন" : "Search Donors & Requests"}
                </Link>
              </li>
              <li>
                <Link href="/hospitals" className="hover:text-[#c8102e] dark:hover:text-[#fb7185] transition-colors font-semibold text-[var(--text-primary)]">
                  {language === "bn" ? "হাসপাতাল রক্তের চাহিদা" : "Hospital Demand & Surgeries"}
                </Link>
              </li>
              <li>
                <Link href="/directory" className="hover:text-[#c8102e] dark:hover:text-[#fb7185] transition-colors">
                  {language === "bn" ? "৪-স্তরের ডোনার ডিরেক্টরি" : "Geo-Donor Directory"}
                </Link>
              </li>
              <li>
                <Link href="/donate" className="hover:text-[#c8102e] dark:hover:text-[#fb7185] transition-colors">
                  {language === "bn" ? "রক্তদাতা হিসেবে নিবন্ধন" : "Become a Donor"}
                </Link>
              </li>
              <li>
                <Link href="/funding" className="hover:text-[#c8102e] dark:hover:text-[#fb7185] transition-colors">
                  {language === "bn" ? "কমিউনিটি লাইফ ফান্ড" : "Community Life Fund"}
                </Link>
              </li>
              <li>
                <Link href="/membership" className="hover:text-[#c8102e] dark:hover:text-[#fb7185] transition-colors">
                  {language === "bn" ? "ডিজিটাল মেম্বারশিপ ও স্টিকার" : "Membership & Stickers"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Guidelines & Trust */}
          <div className="space-y-2.5">
            <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
              {language === "bn" ? "নির্দেশিকা ও নীতি" : "Clinical Trust"}
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link href="/fraud-shield" className="hover:text-[#c8102e] dark:hover:text-[#fb7185] transition-colors font-semibold text-[var(--text-primary)]">
                  {language === "bn" ? "প্রতারক ও দালাল ব্ল্যাকলিস্ট" : "Fraud Donor Blacklist"}
                </Link>
              </li>
              <li>
                <Link href="/clinical-shield" className="hover:text-[#c8102e] dark:hover:text-[#fb7185] transition-colors">
                  {language === "bn" ? "রোগ ও রক্তের উপাদান শিল্ড" : "Clinical Disease Shield"}
                </Link>
              </li>
              <li>
                <Link href="/blood-info" className="hover:text-[#c8102e] dark:hover:text-[#fb7185] transition-colors">
                  {language === "bn" ? "রক্তের সামঞ্জস্য ও গাইড" : "Blood Compatibility Guide"}
                </Link>
              </li>
              <li>
                <Link href="/dashboard/volunteer" className="hover:text-[#c8102e] dark:hover:text-[#fb7185] transition-colors">
                  {language === "bn" ? "প্রেসক্রিপশন ভেরিফিকেশন" : "Prescription Verification"}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#c8102e] dark:hover:text-[#fb7185] transition-colors">
                  {language === "bn" ? "ডোনার প্রাইভেসি শিল্ড" : "Donor Privacy Shield"}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#c8102e] dark:hover:text-[#fb7185] transition-colors">
                  {language === "bn" ? "আমাদের মূল লক্ষ্য" : "About & Mission"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Division Coverage */}
          <div className="space-y-2.5">
            <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
              {language === "bn" ? "জাতীয় কভারেজ" : "Coverage"}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
              {language === "bn"
                ? "ঢাকা, চট্টগ্রাম, রাজশাহী, খুলনা, সিলেট, বরিশাল, রংপুর এবং ময়মনসিংহ বিভাগের সকল জেলা ও উপজেলায় সার্বক্ষণিক কার্যকর।"
                : "Active 24/7 across all 8 divisions and 64 districts nationwide."}
            </p>
          </div>
        </div>

        {/* Legal Footer Strip */}
        <div className="pt-6 mt-8 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-[var(--text-muted)]">
          <div>{t.footer.copyright}</div>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-[var(--text-primary)] transition-colors">
              {t.footer.privacy}
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/terms" className="hover:text-[var(--text-primary)] transition-colors">
              {t.footer.terms}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
