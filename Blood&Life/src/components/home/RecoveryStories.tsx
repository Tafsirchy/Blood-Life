"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/i18n/context";
import { ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";

export function RecoveryStories() {
  const { language } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);

  const stories = [
    {
      nameEn: "Ayesha Siddiqua",
      nameBn: "আয়েশা সিদ্দিকা",
      roleEn: "Mother of 4-year-old child (Thalassemia)",
      roleBn: "থ্যালাসেমিয়া আক্রান্ত শিশুর মা",
      hospitalEn: "Dhaka Shishu Hospital",
      hospitalBn: "ঢাকা শিশু হাসপাতাল",
      bloodGroup: "O-",
      storyEn:
        "My son needed O-negative blood in the middle of midnight. Within 12 minutes of posting on BLOOD&LIFE, a university donor confirmed and reached the hospital. I can never repay this gratitude.",
      storyBn:
        "মধ্যরাতে আমার ৪ বছরের ছেলের জন্য O নেগেটিভ রক্তের খুব প্রয়োজন ছিল। ব্লাড অ্যান্ড লাইফ (BLOOD&LIFE)-এ পোস্ট করার মাত্র ১২ মিনিটের মধ্যে একজন রক্তদাতা যোগাযোগ করেন এবং দ্রুত হাসপাতালে পৌঁছান। এই নিঃস্বার্থ সহায়তা কোনোদিন ভুলব না।",
    },
    {
      nameEn: "Tanvir Ahmed",
      nameBn: "তানভীর আহমেদ",
      roleEn: "Road Accident Survivor & Volunteer Donor",
      roleBn: "সড়ক দুর্ঘটনা থেকে সুস্থ হওয়া রোগী ও রক্তদাতা",
      hospitalEn: "National Institute of Traumatology (NITOR)",
      hospitalBn: "পঙ্গু হাসপাতাল (নিটোর), ঢাকা",
      bloodGroup: "B+",
      storyEn:
        "I was in urgent need of 4 bags of blood during emergency surgery. Unknown brothers gave me blood through this platform. Today I am fully recovered and donate blood regularly on this platform.",
      storyBn:
        "জরুরী অপারেশনের সময় আমার ৪ ব্যাগ রক্তের প্রয়োজন হয়েছিল। প্ল্যাটফর্মের মাধ্যমে অচেনা ভাইয়েরা রক্ত দিয়ে আমাকে জীবনদান করেছেন। আজ আমি সম্পূর্ণ সুস্থ এবং প্রতি ৯০ দিন পর পর নিজে রক্ত দিচ্ছি।",
    },
    {
      nameEn: "Dr. Nazmul Huda",
      nameBn: "ডাঃ নাজমুল হুদা",
      roleEn: "ICU Specialist",
      roleBn: "আইসিইউ ইনচার্জ ও কনসালট্যান্ট",
      hospitalEn: "Chittagong Medical College Hospital",
      hospitalBn: "চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল",
      bloodGroup: "AB+",
      storyEn:
        "BLOOD&LIFE has drastically reduced our patient emergency wait times. The doctor prescription verification ensures only genuine patients get prioritized assistance.",
      storyBn:
        "ব্লাড অ্যান্ড লাইফ (BLOOD&LIFE) প্ল্যাটফর্মটি হাসপাতালে রক্ত খোঁজার জটিলতা দূর করেছে। প্রেসক্রিপশন যাচাইয়ের কারণে প্রকৃত রোগীরা দ্রুততম সময়ে কোনো দালাল ছাড়া সরাসরি ডোনার পেয়ে যাচ্ছেন।",
    },
  ];

  const current = stories[activeIndex];

  return (
    <section className="py-12 sm:py-16 border-b border-[var(--border-subtle)] bg-[var(--bg-main)]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="editorial-rule-crimson" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
              {language === "bn" ? "সুস্থ হয়ে ওঠা রোগীদের বার্তা" : "Verified Recipient Recovery Stories"}
            </h2>
          </div>

          {/* Accessible Carousel Controls */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev === 0 ? stories.length - 1 : prev - 1))}
              className="min-w-[44px] min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[#c8102e] text-[var(--text-primary)] flex items-center justify-center transition-colors cursor-pointer"
              aria-label={language === "bn" ? "আগের গল্প" : "Previous story"}
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <div className="font-mono text-xs font-bold text-[var(--text-muted)] px-2 tabular-nums">
              {String(activeIndex + 1).padStart(2, "0")} / {String(stories.length).padStart(2, "0")}
            </div>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev === stories.length - 1 ? 0 : prev + 1))}
              className="min-w-[44px] min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[#c8102e] text-[var(--text-primary)] flex items-center justify-center transition-colors cursor-pointer"
              aria-label={language === "bn" ? "পরের গল্প" : "Next story"}
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Literary Pull-Quote Stage */}
        <figure
          aria-live="polite"
          className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-7 sm:p-10 space-y-6"
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="badge-blood text-xs px-2.5 py-1 tabular-nums">{current.bloodGroup}</span>
            <span className="text-xs font-bold text-[#047857] dark:text-[#34d399] inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} aria-hidden="true" />
              <span>{language === "bn" ? "যাচাইকৃত সফল রক্তদান" : "Verified Hospital Transfusion"}</span>
            </span>
          </div>

          <blockquote
            className={
              language === "bn"
                ? "text-lg sm:text-xl text-[var(--text-primary)] font-medium leading-[1.7] max-w-[66ch]"
                : "font-serif italic text-2xl sm:text-[1.65rem] text-[var(--text-primary)] leading-[1.45] max-w-[58ch]"
            }
          >
            &ldquo;{language === "bn" ? current.storyBn : current.storyEn}&rdquo;
          </blockquote>

          <figcaption className="pt-5 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-base font-extrabold text-[var(--text-primary)]">
                {language === "bn" ? current.nameBn : current.nameEn}
              </div>
              <div className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
                {language === "bn" ? current.roleBn : current.roleEn} ·{" "}
                <span className="font-semibold text-[#c8102e] dark:text-[#fb7185]">
                  {language === "bn" ? current.hospitalBn : current.hospitalEn}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5" role="tablist" aria-label="Story slides">
              {stories.map((s, idx) => (
                <button
                  key={s.nameEn}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Story ${idx + 1}: ${s.nameEn}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex
                      ? "w-6 bg-[#c8102e] dark:bg-[#fb7185]"
                      : "w-2 bg-[var(--border-strong)] hover:bg-[var(--text-muted)]"
                  }`}
                />
              ))}
            </div>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
