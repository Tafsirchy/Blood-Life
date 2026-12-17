"use client";

import React from "react";
import { useLanguage } from "@/lib/i18n/context";
import { HeartPulse, Users, Clock, ShieldCheck, CheckCircle2 } from "lucide-react";

export function PlatformTelemetry() {
  const { language } = useLanguage();

  const metrics = [
    {
      icon: HeartPulse,
      value: "42,850+",
      labelEn: "Verified Transfusions",
      labelBn: "সফল রক্তদান ও জীবন রক্ষা",
      descEn: "100% voluntary & zero-cost",
      descBn: "সরাসরি হাসপাতালে সম্পূর্ণ বিনামূল্যে",
      badgeEn: "Hospital Audited",
      badgeBn: "হাসপাতাল ভেরিফাইড",
    },
    {
      icon: Users,
      value: "38,400+",
      labelEn: "Registered Donors",
      labelBn: "নিবন্ধিত স্বেচ্ছাসেবী রক্তদাতা",
      descEn: "Standby across 64 districts",
      descBn: "৮টি বিভাগ ও ৬৪টি জেলায় প্রস্তুত",
      badgeEn: "Live Reserve",
      badgeBn: "সারাদেশে প্রস্তুত",
    },
    {
      icon: Clock,
      value: "18",
      unitEn: "mins",
      unitBn: "মিনিট",
      labelEn: "Median Match Time",
      labelBn: "গড় জরুরী ম্যাচিং সময়",
      descEn: "Rapid geo-radius dispatch",
      descBn: "নিকটবর্তী ডোনারদের দ্রুত অ্যালার্ট",
      badgeEn: "Rapid Triage",
      badgeBn: "২০ মিনিটের মধ্যে সাড়া",
    },
    {
      icon: ShieldCheck,
      value: "100%",
      labelEn: "Prescription Audited",
      labelBn: "প্রেসক্রিপশন ও বেড যাচাই",
      descEn: "Zero-broker clinical protocol",
      descBn: "দালালমুক্ত ও শতভাগ নিরাপদ নিশ্চয়তা",
      badgeEn: "Verified Safe",
      badgeBn: "ডাক্তার অনুমোদিত",
    },
  ];

  return (
    <section className="py-14 sm:py-20 bg-[#5f0a19] dark:bg-[#3f0711] text-white border-y border-[#4a0713]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10 sm:space-y-12">
        {/* Top Editorial Telemetry Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5">
            <div className="w-9 h-0.5 bg-rose-300" aria-hidden="true" />
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              {language === "bn" ? "স্বচ্ছতা ও জীবন বাঁচানোর বাস্তব চিত্র" : "National Life-Saving Telemetry"}
            </h2>
          </div>

          <p className="text-sm sm:text-base text-rose-100/90 max-w-lg leading-relaxed">
            {language === "bn"
              ? "প্রতিটি সংখ্যা বাংলাদেশের ৬৪ জেলার স্বেচ্ছাসেবী রক্তদাতাদের নিঃস্বার্থ সহমর্মিতার বাস্তব প্রতীক।"
              : "Every audited figure reflects voluntary donor solidarity across Bangladesh's hospital network."}
          </p>
        </div>

        {/* Crisp 4-Column Tabular Hairline Grid (No glassmorphism or ambient blur orbs) */}
        <div className="rounded-xl border border-white/15 bg-black/15 overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 [&>*]:border-r [&>*]:border-b [&>*]:border-white/15 -mr-[1px] -mb-[1px]">
          {metrics.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.labelEn} className="p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold tracking-wider text-rose-200 ${
                        language === "en" ? "font-mono uppercase" : ""
                      }`}
                    >
                      {language === "bn" ? m.badgeBn : m.badgeEn}
                    </span>
                    <Icon size={19} className="text-rose-200" aria-hidden="true" />
                  </div>

                  <div>
                    <div className="font-mono text-3xl sm:text-4xl font-bold text-white tracking-tight tabular-nums flex items-baseline gap-2">
                      <span>{m.value}</span>
                      {"unitEn" in m && m.unitEn && (
                        <span className="font-sans text-xl sm:text-2xl font-bold text-rose-100">
                          {language === "bn" ? m.unitBn : m.unitEn}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-rose-50 mt-1.5">
                      {language === "bn" ? m.labelBn : m.labelEn}
                    </h3>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 text-xs sm:text-sm text-rose-100/90 flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-rose-200 shrink-0" aria-hidden="true" />
                  <span>{language === "bn" ? m.descBn : m.descEn}</span>
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </div>
    </section>
  );
}
