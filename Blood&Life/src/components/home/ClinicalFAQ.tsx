"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/i18n/context";
import { ChevronDown } from "lucide-react";

export function ClinicalFAQ() {
  const { language } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      qEn: "Does donating blood cause physical weakness or harm the donor?",
      qBn: "রক্তদান করলে কি কোনো শারীরিক ক্ষতি বা স্থায়ী দুর্বলতা হয়?",
      aEn: "No. The human body restores blood plasma volume within 24–48 hours, and red blood cells are replenished by bone marrow within a few weeks. Regular donation also lowers excess iron stores.",
      aBn: "একদমই না। রক্তদানের পর ২৪ থেকে ৪৮ ঘণ্টার মধ্যে শরীরে প্লাজমা পূরণ হয়ে যায় এবং কয়েক সপ্তাহে নতুন লোহিত রক্তকণিকা তৈরি হয়। নিয়মিত রক্তদানে অতিরিক্ত আয়রন জমা হওয়াও কমে।",
    },
    {
      qEn: "Why is a 90-day (3 months) cooldown interval enforced between donations?",
      qBn: "রক্তদানের মাঝে কেন বাধ্যতামূলক ৯০ দিন (৩ মাস) বিরতি রাখা আবশ্যক?",
      aEn: "The 90-day cooldown follows WHO donor safety guidelines so hemoglobin and ferritin reserves recover completely. BLOOD&LIFE enforces this interval automatically on donor accounts.",
      aBn: "রক্তদাতার স্বাস্থ্য সুরক্ষার জন্য ৯০ দিনের বিরতি বিশ্ব স্বাস্থ্য সংস্থার (WHO) মানদণ্ড। এতে শরীরের হিমোগ্লোবিন ও ফেরিটিন রিজার্ভ স্বাভাবিক মাত্রায় ফিরে আসে।",
    },
    {
      qEn: "Is my phone number hidden from public scrapers and marketing callers?",
      qBn: "আমার ফোন নম্বর কি সাধারণ ভিজিটর বা অপ্রয়োজনীয় কল থেকে সুরক্ষিত থাকবে?",
      aEn: "Yes. Donor telephone numbers are never exposed on public pages. Only authenticated emergency requesters can unlock contact details, rate-limited strictly and recorded in security audit logs.",
      aBn: "হ্যাঁ, সম্পূর্ণ সুরক্ষিত। ডোনারের ফোন নম্বর কখনোই পাবলিক পেজে দেখানো হয় না; শুধুমাত্র যাচাইকৃত জরুরি অনুরোধকারী সীমিত সংখ্যক কন্টাক্ট দেখতে পারেন এবং প্রতিটি অ্যাক্সেস অডিট লগে থাকে।",
    },
    {
      qEn: "Are there any fees or hidden charges for patients or donors?",
      qBn: "রোগী বা রক্তদাতার জন্য কি কোনো চার্জ বা গোপন ফি আছে?",
      aEn: "Never. BLOOD&LIFE is a 100% voluntary, non-profit emergency dispatch network. Blood brokerage or solicitation is strictly prohibited.",
      aBn: "কখনোই নয়। ব্লাড অ্যান্ড লাইফ একটি শতভাগ অলাভজনক মানবিক সেবা; এখানে কোনো প্রকার ফি বা দালালির স্থান নেই।",
    },
  ];

  return (
    <section className="py-12 sm:py-16 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Sticky Editorial Heading (4 cols) */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-3">
            <div className="editorial-rule-crimson" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight leading-tight">
              {language === "bn" ? "সাধারণ জিজ্ঞাসা ও চিকিৎসা তথ্য" : "Clinical Guidelines & FAQ"}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {language === "bn"
                ? "রক্তদান নিয়ে প্রচলিত ভুল ধারণা, ৯০ দিনের বিরতি এবং ডোনার প্রাইভেসি নীতিমালার স্পষ্ট ব্যাখ্যা।"
                : "Evidence-based answers regarding donation recovery, WHO cooldown rules, and donor phone privacy."}
            </p>
          </div>

          {/* Right Clean Hairline Accordion (8 cols) */}
          <div className="lg:col-span-8 border-y border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
            {faqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              const panelId = `faq-panel-${idx}`;
              const btnId = `faq-btn-${idx}`;
              return (
                <div key={idx}>
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full min-h-[64px] py-4 sm:py-5 text-left flex items-center justify-between gap-4 font-bold text-base sm:text-lg text-[var(--text-primary)] hover:text-[#c8102e] dark:hover:text-[#fb7185] transition-colors cursor-pointer"
                  >
                    <span>{language === "bn" ? faq.qBn : faq.qEn}</span>
                    <ChevronDown
                      size={19}
                      className={`shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#c8102e] dark:text-[#fb7185]" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={btnId}
                      className="pb-5 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-[64ch]"
                    >
                      {language === "bn" ? faq.aBn : faq.aEn}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
