"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/i18n/context";
import {
  Droplet,
  Heart,
  ShieldCheck,
  CheckCircle2,
  Activity,
  Clock,
  ArrowRight,
  Info,
  Check,
  X as CloseIcon,
  Zap,
  Waves,
  Award,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type BloodGroup = "O-" | "O+" | "A-" | "A+" | "B-" | "B+" | "AB-" | "AB+";

interface CompatibilityInfo {
  group: BloodGroup;
  name: string;
  badgeBn: string;
  badgeEn: string;
  prevalence: string;
  canDonateTo: BloodGroup[];
  canReceiveFrom: BloodGroup[];
  roleBn: string;
  roleEn: string;
  clinicalFactBn: string;
  clinicalFactEn: string;
  isUniversalDonor?: boolean;
  isUniversalRecipient?: boolean;
}

const BLOOD_COMPATIBILITY: Record<BloodGroup, CompatibilityInfo> = {
  "O-": {
    group: "O-",
    name: "O Negative",
    badgeBn: "সর্বজনীন লোহিত রক্তদাতা",
    badgeEn: "Universal Red Cell Donor",
    prevalence: "~1.4% (বাংলাদেশে অতি বিরল)",
    canDonateTo: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    canReceiveFrom: ["O-"],
    roleBn: "যে কোনো রক্তের গ্রুপের রোগীকে জরুরি মুহূর্তে ও-নেগেটিভ রক্ত দেওয়া যায়।",
    roleEn: "Can be safely transfused to any patient in life-or-death emergencies when blood group is unknown.",
    clinicalFactBn:
      "দুর্ঘটনা ও জরুরি অস্ত্রোপচারে রোগীর ক্রস-ম্যাচিং করার সময় না থাকলে চিকিৎসকরা সরাসরি O- রক্ত বেছে নেন। তবে তারা কেবল O- রক্তই গ্রহণ করতে পারেন।",
    clinicalFactEn:
      "Paramount in emergency trauma resuscitation. Because their red cells lack A, B, and Rh antigens, antibodies will not attack them.",
    isUniversalDonor: true,
  },
  "O+": {
    group: "O+",
    name: "O Positive",
    badgeBn: "সর্বাধিক জরুরি পজিটিভ দাতা",
    badgeEn: "Universal Positive Donor",
    prevalence: "~31.3% (বাংলাদেশে উচ্চ চাহিদা)",
    canDonateTo: ["O+", "A+", "B+", "AB+"],
    canReceiveFrom: ["O+", "O-"],
    roleBn: "সকল পজিটিভ গ্রুপের রোগীকে ও-পজিটিভ রক্ত দেওয়া যায়।",
    roleEn: "Can donate red blood cells to any Rh-positive recipient.",
    clinicalFactBn:
      "বাংলাদেশে শতকরা প্রায় ৮৫% মানুষ পজিটিভ গ্রুপের। তাই ট্রমা সেন্টার ও হাসপাতালে O+ রক্তের চাহিদা থাকে সবচেয়ে বেশি।",
    clinicalFactEn:
      "Since over 85% of patients in Bangladesh are Rh-positive, O+ is the most frequently transfused blood group during surgeries and accidents.",
  },
  "A-": {
    group: "A-",
    name: "A Negative",
    badgeBn: "জরুরি নেগেটিভ সার্জারি ডোনার",
    badgeEn: "Critical Negative Surgery Match",
    prevalence: "~0.9% (বিরল গ্রুপ)",
    canDonateTo: ["A-", "A+", "AB-", "AB+"],
    canReceiveFrom: ["A-", "O-"],
    roleBn: "A ও AB উভয় গ্রুপের নেগেটিভ ও পজিটিভ রোগীদের রক্ত দিতে পারেন।",
    roleEn: "Can donate to both A and AB types, regardless of Rh factor.",
    clinicalFactBn:
      "A- গ্রুপের রোগীদের শরীরে অ্যান্টি-বি অ্যান্টিবডি থাকে। তাই তারা কেবল A- ও O- রক্তই নিরাপদে নিতে পারেন।",
    clinicalFactEn:
      "A- donors are crucial for maternal care and neonatal units when an Rh-negative mother requires emergency intervention.",
  },
  "A+": {
    group: "A+",
    name: "A Positive",
    badgeBn: "উচ্চ চাহিদাসম্পন্ন প্রাইমারি ডোনার",
    badgeEn: "High-Demand Platelet & Red Cell Match",
    prevalence: "~23.8% (প্রচলিত গ্রুপ)",
    canDonateTo: ["A+", "AB+"],
    canReceiveFrom: ["A+", "A-", "O+", "O-"],
    roleBn: "A+ এবং AB+ রোগীদের রক্ত দিতে সক্ষম।",
    roleEn: "Can donate red blood cells to A+ and AB+ recipients.",
    clinicalFactBn:
      "ক্যানসার ও কেমোথেরাপি রোগীদের চিকিৎসায় A+ রক্তদাতাদের প্লাটিলেট ও লোহিত রক্তকণিকা অপরিহার্য ভূমিকা পালন করে।",
    clinicalFactEn:
      "A+ donors are frequently called upon for platelet apheresis donations to support oncology and bone marrow patients.",
  },
  "B-": {
    group: "B-",
    name: "B Negative",
    badgeBn: "উচ্চ চাহিদাসম্পন্ন বিরল নেগেটিভ হিরো",
    badgeEn: "High-Demand Rare Negative Hero",
    prevalence: "~0.8% (অতি বিরল)",
    canDonateTo: ["B-", "B+", "AB-", "AB+"],
    canReceiveFrom: ["B-", "O-"],
    roleBn: "B ও AB উভয় গ্রুপের রোগীদের জীবন বাঁচাতে পারেন।",
    roleEn: "Can donate to B and AB patients across both positive and negative spectrums.",
    clinicalFactBn:
      "বাংলাদেশে থ্যালাসেমিয়া ও ডায়ালিসিস রোগীদের একটি বড় অংশ B গ্রুপের হওয়ায় B- ডোনারদের চাহিদা সর্বদা জরুরি থাকে।",
    clinicalFactEn:
      "With less than 1% prevalence, B- donors form the backbone of national thalassemia and pediatric transfusion registries.",
  },
  "B+": {
    group: "B+",
    name: "B Positive",
    badgeBn: "বাংলাদেশের সর্বাধিক প্রচলিত গ্রুপ",
    badgeEn: "Bangladesh's Most Prevalent Group",
    prevalence: "~33.5% (জাতীয় পর্যায়ে সর্বাধিক)",
    canDonateTo: ["B+", "AB+"],
    canReceiveFrom: ["B+", "B-", "O+", "O-"],
    roleBn: "B+ এবং AB+ উভয় গ্রুপের রোগীদের রক্ত দিতে পারেন।",
    roleEn: "Can donate to B+ and AB+ individuals.",
    clinicalFactBn:
      "বাংলাদেশে প্রতি ৩ জন নাগরিকের মধ্যে প্রায় ১ জন B+ গ্রুপের। ফলে প্রতিদিনের রক্ত চাহিদার সবচেয়ে বড় অংশ এই গ্রুপের।",
    clinicalFactEn:
      "The most common blood group in South Asia (~33.5%), representing the highest volume of hospital transfusion orders daily.",
  },
  "AB-": {
    group: "AB-",
    name: "AB Negative",
    badgeBn: "বিরলতম রক্তদাতা ও সার্বজনীন প্লাজমা ম্যাচ",
    badgeEn: "Ultra-Rare Hero & Plasma Asset",
    prevalence: "~0.2% (দেশের বিরলতম গ্রুপ)",
    canDonateTo: ["AB-", "AB+"],
    canReceiveFrom: ["AB-", "A-", "B-", "O-"],
    roleBn: "লোহিত কণিকা দিতে পারেন AB রোগীদের, কিন্তু প্লাজমা দিতে পারেন সব নেগেটিভ রোগীকে।",
    roleEn: "Can give red cells to AB patients and provides universal plasma for negative types.",
    clinicalFactBn:
      "AB- রক্ত বাংলাদেশে প্রতি ৫০০ জনে মাত্র ১ জনের থাকে। এই গ্রুপের রোগীরা কেবল সকল নেগেটিভ রক্তের গ্রুপ গ্রহণ করতে পারেন।",
    clinicalFactEn:
      "Rarest standard group in Bangladesh (0.2%). Dedicated proactive matching registries are essential to avoid critical surgery cancellations.",
  },
  "AB+": {
    group: "AB+",
    name: "AB Positive",
    badgeBn: "সর্বজনীন লোহিত রক্তগ্রহীতা ও সর্বজনীন প্লাজমা দাতা",
    badgeEn: "Universal Red Cell Recipient & Universal Plasma Donor",
    prevalence: "~8.1% (জাতীয় উপস্থিতি)",
    canDonateTo: ["AB+"],
    canReceiveFrom: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    roleBn: "যে কোনো রক্তের গ্রুপ থেকে রক্ত গ্রহণ করতে পারেন (Universal Recipient)।",
    roleEn: "Can safely receive red blood cells from any blood group.",
    clinicalFactBn:
      "লোহিত রক্তকণিকার ক্ষেত্রে তারা সবার রক্ত নিতে পারেন। তবে প্লাজমার ক্ষেত্রে AB+ হলেন 'সর্বজনীন প্লাজমা দাতা', যার প্লাজমা যে কোনো রোগীর জীবন বাঁচায়!",
    clinicalFactEn:
      "AB+ patients can receive red cells from everyone. In reverse, AB+ plasma is universal and can be transfused to any human without reaction.",
    isUniversalRecipient: true,
  },
};

const ALL_GROUPS: BloodGroup[] = ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"];

export function BloodKnowledgeHub() {
  const { language } = useLanguage();
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState<"compatibility" | "components" | "guidelines">("compatibility");
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup>("O+");

  const currentInfo = BLOOD_COMPATIBILITY[selectedGroup];

  const components = [
    {
      code: "PRBC",
      icon: Droplet,
      titleBn: "লোহিত রক্তকণিকা (PRBC)",
      titleEn: "Red Blood Cells (PRBC)",
      descBn: "ফুসফুস থেকে পুরো শরীরে অক্সিজেন বহন করে। মারাত্মক রক্তশূন্যতা ও রক্তক্ষরণে অপরিহার্য।",
      descEn: "Carries oxygen from lungs to vital organs. Essential for trauma hemorrhage and severe anemia.",
      shelfBn: "৩৫–৪২ দিন (২°–৬°C)",
      shelfEn: "35–42 Days (2°–6°C)",
      useBn: "অস্ত্রোপচার, ট্রমা, সিজার",
      useEn: "Surgery, Trauma, Obstetrics",
      accent: "text-[#c8102e] dark:text-[#fb7185]",
    },
    {
      code: "PLT",
      icon: Zap,
      titleBn: "প্লাটিলেট / অণুচক্রিকা",
      titleEn: "Platelets / Apheresis",
      descBn: "রক্তপাত বন্ধে ও জমাট বাঁধতে সাহায্য করে। ডেঙ্গু ও ক্যানসার কেমোথেরাপিতে জীবনরক্ষাকারী।",
      descEn: "Controls bleeding and forms clots. Lifesaving for dengue fever and chemotherapy recovery.",
      shelfBn: "মাত্র ৫ দিন (২০°–২৪°C)",
      shelfEn: "Strictly 5 Days (20°–24°C)",
      useBn: "ডেঙ্গু, লিউকেমিয়া, ক্যানসার",
      useEn: "Dengue, Leukemia, Oncology",
      accent: "text-[#b45309] dark:text-[#fbbf24]",
    },
    {
      code: "FFP",
      icon: Waves,
      titleBn: "তাজা প্লাজমা (FFP)",
      titleEn: "Fresh Frozen Plasma",
      descBn: "গুরুত্বপূর্ণ প্রোটিন ও ক্লটিং ফ্যাক্টর ধারণ করে। আগুনে পোড়া ও যকৃতের জটিল রোগে অপরিহার্য।",
      descEn: "Carries clotting factors, albumin, and antibodies. Vital for burns and liver failure.",
      shelfBn: "১ বছর পর্যন্ত (-১৮°C)",
      shelfEn: "Up to 1 Year (≤ -18°C)",
      useBn: "বার্ন ইউনিট, শক, লিভার",
      useEn: "Burns, Shock, Hepatic",
      accent: "text-blue-700 dark:text-blue-400",
    },
    {
      code: "CRYO",
      icon: ShieldCheck,
      titleBn: "ক্রায়োপ্রিসিপিটেট",
      titleEn: "Cryoprecipitate",
      descBn: "কনসেনট্রেটেড ফাইব্রিনোজেন ও ফ্যাক্টর ৮ সরবরাহ করে। বিরল রক্তক্ষরণজনিত রোগে জীবনদায়ী।",
      descEn: "Rich in fibrinogen and Factor VIII for hereditary bleeding and massive hemorrhage.",
      shelfBn: "১ বছর পর্যন্ত হিমায়িত",
      shelfEn: "Up to 1 Year Frozen",
      useBn: "হিমোফিলিয়া, জটিল রক্তক্ষরণ",
      useEn: "Hemophilia, Coagulopathy",
      accent: "text-[#047857] dark:text-[#34d399]",
    },
  ];

  return (
    <section id="blood-info" className="py-12 sm:py-16 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Editorial Left-Aligned Header (hidden on /blood-info dedicated page) */}
        {pathname !== "/blood-info" && (
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="editorial-rule-crimson" aria-hidden="true" />
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
                {language === "bn"
                  ? "রক্তের গ্রুপ, সামঞ্জস্য ও ক্লিনিক্যাল অ্যাটলাস"
                  : "Blood Compatibility & Clinical Reference Atlas"}
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {language === "bn"
                  ? "কার রক্ত কে নিতে পারবে, ১ ব্যাগ রক্তে কীভাবে ৩ জনের জীবন বাঁচে এবং রক্তদানের সঠিক নিয়মাবলী।"
                  : "Inspect donor-recipient matching rules, 4 separated blood components, and medical preparation standards."}
              </p>
            </div>

            <Link
              href="/blood-info"
              className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[var(--border-strong)] hover:border-[#c8102e] text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:text-[#c8102e] dark:hover:text-[#fb7185] inline-flex items-center gap-1.5 shrink-0 transition-colors self-start md:self-auto"
            >
              <span>{language === "bn" ? "সম্পূর্ণ এনসাইক্লোপিডিয়া" : "Full Encyclopedia"}</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        )}

        {/* Underline View Switcher Tabs */}
        <div
          role="tablist"
          aria-label={language === "bn" ? "তথ্য বিভাগ" : "Blood Reference Sections"}
          className="flex items-center gap-1 overflow-x-auto border-b border-[var(--border-subtle)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "compatibility"}
            onClick={() => setActiveTab("compatibility")}
            className={`min-h-[44px] px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === "compatibility"
                ? "border-[#c8102e] text-[#c8102e] dark:border-[#fb7185] dark:text-[#fb7185]"
                : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Droplet size={15} aria-hidden="true" />
            <span>{language === "bn" ? "রক্তের সামঞ্জস্য ও ম্যাচিং" : "Compatibility Matrix"}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "components"}
            onClick={() => setActiveTab("components")}
            className={`min-h-[44px] px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === "components"
                ? "border-[#c8102e] text-[#c8102e] dark:border-[#fb7185] dark:text-[#fb7185]"
                : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Activity size={15} aria-hidden="true" />
            <span>{language === "bn" ? "রক্তের ৪টি উপাদান ও ব্যবহার" : "Blood Components"}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "guidelines"}
            onClick={() => setActiveTab("guidelines")}
            className={`min-h-[44px] px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === "guidelines"
                ? "border-[#c8102e] text-[#c8102e] dark:border-[#fb7185] dark:text-[#fb7185]"
                : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <ShieldCheck size={15} aria-hidden="true" />
            <span>{language === "bn" ? "প্রস্তুতি ও স্বাস্থ্য উপকারিতা" : "Safety & Benefits"}</span>
          </button>
        </div>

        {/* TAB 1: Compatibility Matrix */}
        {activeTab === "compatibility" && (
          <div className="space-y-6">
            {/* Segmented Blood Group Selector */}
            <div className="space-y-2.5">
              <div className="text-sm font-bold text-[var(--text-secondary)]">
                {language === "bn" ? "পরীক্ষা করার জন্য একটি রক্তের গ্রুপ বাছাই করুন:" : "Select Blood Group to Inspect Compatibility:"}
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-8 border border-[var(--border-subtle)] rounded-lg overflow-hidden bg-[var(--bg-main)]">
                {ALL_GROUPS.map((grp, gIdx) => {
                  const isSelected = selectedGroup === grp;
                  const isRare = grp.includes("-");
                  return (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => setSelectedGroup(grp)}
                      aria-pressed={isSelected}
                      className={`min-h-[54px] py-2.5 px-2 font-mono font-bold text-sm sm:text-base transition-colors flex flex-col items-center justify-center gap-0.5 cursor-pointer border-r border-b sm:border-b-0 last:border-r-0 border-[var(--border-subtle)] ${
                        gIdx === 3 ? "border-r-0 sm:border-r" : ""
                      } ${
                        isSelected
                          ? "bg-[#c8102e] text-white"
                          : "text-[var(--text-primary)] hover:bg-[var(--surface-card)]"
                      }`}
                    >
                      <span>{grp}</span>
                      {isRare && (
                        <span
                          className={`text-xs font-sans font-bold uppercase tracking-wider ${
                            isSelected ? "text-red-100" : "text-[#b45309] dark:text-[#fbbf24]"
                          }`}
                        >
                          Rare
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Compatibility Reference Sheet */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] p-6 sm:p-8 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-3xl sm:text-4xl font-bold text-[#c8102e] dark:text-[#fb7185]">
                      {currentInfo.group}
                    </span>
                    <span className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                      {currentInfo.name}
                    </span>
                    <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-[#c8102e]/10 text-[#c8102e] dark:text-[#fb7185]">
                      {language === "bn" ? currentInfo.badgeBn : currentInfo.badgeEn}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                    {language === "bn" ? currentInfo.roleBn : currentInfo.roleEn}
                  </p>
                </div>

                <div className="shrink-0 lg:text-right border-l-2 lg:border-l-0 lg:border-r-2 border-[var(--border-strong)] pl-3 lg:pl-0 lg:pr-3">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">
                    {language === "bn" ? "বাংলাদেশে উপস্থিতির হার" : "Prevalence in Bangladesh"}
                  </div>
                  <div className={`${language === "en" ? "font-mono" : "font-sans"} text-sm sm:text-base font-bold text-[var(--text-primary)] tabular-nums`}>
                    {currentInfo.prevalence}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Donate To */}
                <div className="rounded-lg p-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3">
                  <div className="flex items-center gap-2 text-[#047857] dark:text-[#34d399] font-bold text-sm">
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>
                      {language === "bn"
                        ? `${currentInfo.group} যাদের রক্ত দিতে পারবেন:`
                        : `${currentInfo.group} Can Donate Red Cells To:`}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {ALL_GROUPS.map((grp) => {
                      const isCompatible = currentInfo.canDonateTo.includes(grp);
                      return (
                        <span
                          key={grp}
                          className={`px-3 py-1.5 rounded font-mono text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
                            isCompatible
                              ? "bg-[#047857] text-white"
                              : "bg-[var(--bg-main)] text-[var(--text-muted)] border border-[var(--border-subtle)] opacity-45"
                          }`}
                        >
                          {isCompatible ? <Check size={13} aria-hidden="true" /> : <CloseIcon size={12} aria-hidden="true" />}
                          <span>{grp}</span>
                        </span>
                      );
                    })}
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                    {currentInfo.isUniversalDonor
                      ? language === "bn"
                        ? "ও-নেগেটিভ সর্বজনীন লোহিত রক্তদাতা: যেকোনো জরুরি রোগীকে নিরাপদে দেওয়া যায়।"
                        : "O- is the Universal Red Cell Donor used when cross-matching cannot wait."
                      : language === "bn"
                      ? `মোট ${currentInfo.canDonateTo.length}টি রক্তের গ্রুপে নিরাপদ সঞ্চালন সম্ভব।`
                      : `Compatible across ${currentInfo.canDonateTo.length} recipient blood groups.`}
                  </p>
                </div>

                {/* Receive From */}
                <div className="rounded-lg p-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3">
                  <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 font-bold text-sm">
                    <Droplet size={16} aria-hidden="true" />
                    <span>
                      {language === "bn"
                        ? `${currentInfo.group} যাদের থেকে রক্ত নিতে পারবেন:`
                        : `${currentInfo.group} Can Receive Red Cells From:`}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {ALL_GROUPS.map((grp) => {
                      const isCompatible = currentInfo.canReceiveFrom.includes(grp);
                      return (
                        <span
                          key={grp}
                          className={`px-3 py-1.5 rounded font-mono text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
                            isCompatible
                              ? "bg-blue-700 text-white"
                              : "bg-[var(--bg-main)] text-[var(--text-muted)] border border-[var(--border-subtle)] opacity-45"
                          }`}
                        >
                          {isCompatible ? <Check size={13} aria-hidden="true" /> : <CloseIcon size={12} aria-hidden="true" />}
                          <span>{grp}</span>
                        </span>
                      );
                    })}
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                    {currentInfo.isUniversalRecipient
                      ? language === "bn"
                        ? "এবি-পজিটিভ সর্বজনীন লোহিত রক্তগ্রহীতা: যে কোনো গ্রুপের রক্ত গ্রহণ করতে পারেন।"
                        : "AB+ is the Universal Red Cell Recipient across all eight types."
                      : language === "bn"
                      ? `জরুরি সময়ে ${currentInfo.canReceiveFrom.length}টি গ্রুপের রক্ত গ্রহণ করা যাবে।`
                      : `Can receive safely from ${currentInfo.canReceiveFrom.length} compatible donor types.`}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-start gap-3">
                <Info size={18} className="text-[#b45309] dark:text-[#fbbf24] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  <strong className="text-[var(--text-primary)] font-bold">
                    {language === "bn" ? "মেডিকেল নোট: " : "Clinical Note: "}
                  </strong>
                  {language === "bn" ? currentInfo.clinicalFactBn : currentInfo.clinicalFactEn}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Blood Components (Architectural Specification Strip) */}
        {activeTab === "components" && (
          <div className="space-y-6">
            <div className="rounded-xl p-5 bg-[var(--bg-main)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-[#c8102e] text-white flex items-center justify-center shrink-0">
                  <Heart size={18} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
                    {language === "bn"
                      ? "১ ব্যাগ রক্ত = ৩ জন মুমূর্ষু রোগীর জীবন রক্ষা"
                      : "1 Whole Donation = Up to 3 Lives Saved"}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    {language === "bn"
                      ? "একটি ৪৫০ মি.লি. রক্তদানকে সেন্ট্রিফিউজের মাধ্যমে আলাদা উপাদানে ভাগ করে ৩ জন রোগীর চিকিৎসা করা হয়।"
                      : "Through centrifugation, a single 450ml donation separates into targeted clinical components."}
                  </p>
                </div>
              </div>
              <Link
                href="/donate"
                className="btn-emergency text-xs shrink-0 self-start sm:self-auto"
              >
                <span>{language === "bn" ? "আজই রক্তদাতা হোন" : "Register as Donor"}</span>
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)] overflow-hidden">
              {components.map((comp) => {
                const Icon = comp.icon;
                return (
                  <div key={comp.code} className="p-6 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Icon size={19} className={comp.accent} aria-hidden="true" />
                        <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] ${comp.accent}`}>
                          {comp.code}
                        </span>
                      </div>
                      <h4 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
                        {language === "bn" ? comp.titleBn : comp.titleEn}
                      </h4>
                      <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                        {language === "bn" ? comp.descBn : comp.descEn}
                      </p>
                    </div>

                    <dl className="pt-4 border-t border-[var(--border-subtle)] space-y-2 text-xs sm:text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-[var(--text-muted)] font-medium">
                          {language === "bn" ? "সংরক্ষণ:" : "Storage:"}
                        </dt>
                        <dd className={`${language === "en" ? "font-mono" : "font-sans"} font-bold text-[var(--text-primary)] tabular-nums text-right`}>
                          {language === "bn" ? comp.shelfBn : comp.shelfEn}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-[var(--text-muted)] font-medium">
                          {language === "bn" ? "চিকিৎসা:" : "Primary Use:"}
                        </dt>
                        <dd className={`font-bold text-right ${comp.accent}`}>
                          {language === "bn" ? comp.useBn : comp.useEn}
                        </dd>
                      </div>
                    </dl>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: Guidelines & Benefits */}
        {activeTab === "guidelines" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2.5 pb-4 border-b border-[var(--border-subtle)]">
                <Clock size={18} className="text-[#c8102e] dark:text-[#fb7185]" aria-hidden="true" />
                <h3 className="text-lg font-extrabold text-[var(--text-primary)]">
                  {language === "bn" ? "রক্তদানের প্রস্তুতি ও জরুরি নিয়মাবলী" : "Donation Preparation & Protocol"}
                </h3>
              </div>

              <div className="space-y-4 text-xs sm:text-sm text-[var(--text-secondary)]">
                <div>
                  <h4 className="font-bold text-[var(--text-primary)] mb-1.5 flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-[#047857] dark:text-[#34d399]" aria-hidden="true" />
                    <span>{language === "bn" ? "রক্তদানের পূর্বে:" : "Before Donation:"}</span>
                  </h4>
                  <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm pl-1">
                    <li>{language === "bn" ? "আগের রাতে ৭–৮ ঘণ্টা পর্যাপ্ত ঘুম আবশ্যক।" : "Ensure 7–8 hours of restful sleep the night prior."}</li>
                    <li>{language === "bn" ? "রক্তদানের ২–৩ ঘণ্টা আগে পুষ্টিকর খাবার গ্রহণ করুন (খালি পেটে নয়)।" : "Eat a nutritious light meal 2–3 hours prior."}</li>
                    <li>{language === "bn" ? "৩০ মিনিট আগে ৫০০ মি.লি. পানি বা ফলের রস পান করুন।" : "Drink at least 500ml of water 30 minutes beforehand."}</li>
                    <li>{language === "bn" ? "বিগত ২৪ ঘণ্টায় ধূমপান ও ভারী পরিশ্রম পরিহার করুন।" : "Avoid smoking or heavy exertion for 24 hours."}</li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-[var(--border-subtle)]">
                  <h4 className="font-bold text-[var(--text-primary)] mb-1.5 flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    <span>{language === "bn" ? "রক্তদানের সময় ও পরে:" : "During & After:"}</span>
                  </h4>
                  <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm pl-1">
                    <li>{language === "bn" ? "মূল প্রক্রিয়া মাত্র ৮–১০ মিনিটের এবং জীবাণুমুক্ত একক সুচ ব্যবহৃত হয়।" : "Phlebotomy takes 8–10 minutes using sterile single-use needles."}</li>
                    <li>{language === "bn" ? "রক্তদান শেষে অন্তত ১০–১৫ মিনিট বিশ্রাম নিন।" : "Rest in the donor chair for 10–15 minutes afterward."}</li>
                    <li>{language === "bn" ? "পরবর্তী ৪–৬ ঘণ্টা প্রচুর তরল পান করুন ও ভারী ওজন তোলা এড়িয়ে চলুন।" : "Hydrate generously for 6 hours and avoid lifting heavy objects."}</li>
                  </ul>
                </div>

                <div className="p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs sm:text-sm">
                  <strong className="text-[var(--text-primary)]">
                    {language === "bn" ? "নিরাপদ বিরতি: " : "Safe Interval: "}
                  </strong>
                  {language === "bn"
                    ? "পুরুষ রক্তদাতারা প্রতি ৩ মাস (৯০ দিন) এবং নারী রক্তদাতারা প্রতি ৪ মাস (১২০ দিন) পরপর নিরাপদে রক্তদান করতে পারেন।"
                    : "Men can donate safely every 90 days; women every 120 days under WHO guidelines."}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="flex items-center gap-2.5 pb-4 border-b border-[var(--border-subtle)]">
                  <Award size={18} className="text-[#047857] dark:text-[#34d399]" aria-hidden="true" />
                  <h3 className="text-lg font-extrabold text-[var(--text-primary)]">
                    {language === "bn" ? "রক্তদানে রক্তদাতার প্রমাণিত স্বাস্থ্য উপকারিতা" : "Verified Clinical Benefits for Donors"}
                  </h3>
                </div>

                <div className="divide-y divide-[var(--border-subtle)]">
                  <div className="py-3.5 first:pt-0">
                    <h4 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                      {language === "bn" ? "হৃদরোগ ও স্ট্রোকের ঝুঁকি হ্রাস" : "Cardiovascular Health & Iron Balance"}
                    </h4>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                      {language === "bn"
                        ? "অতিরিক্ত আয়রন (ফেরিটিন) জমা হওয়া কমায়, যা ধমনীর চাপ ও হৃদরোগের ঝুঁকি হ্রাস করে।"
                        : "Regulates ferritin stores, lowering blood viscosity and arterial stress."}
                    </p>
                  </div>

                  <div className="py-3.5">
                    <h4 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                      {language === "bn" ? "নতুন রক্তকণিকা তৈরিতে বোন ম্যারোর উদ্দীপনা" : "Stimulates Hematopoietic Regeneration"}
                    </h4>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                      {language === "bn"
                        ? "অস্থিমজ্জা সক্রিয় হয়ে ৪৮ ঘণ্টার মধ্যে প্লাজমা ও কয়েক সপ্তাহে নতুন লোহিত কোষ তৈরি করে।"
                        : "Restores plasma volume within 48 hours and triggers fresh red cell synthesis."}
                    </p>
                  </div>

                  <div className="py-3.5">
                    <h4 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                      {language === "bn" ? "বিনামূল্যে ৫টি সংক্রামক রোগের স্ক্রিনিং" : "Complimentary 5-Panel Infection Screening"}
                    </h4>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                      {language === "bn"
                        ? "প্রতিবার হেপাটাইটিস বি, সি, এইচআইভি, সিফিলিস ও ম্যালেরিয়া বিনামূল্যে পরীক্ষা করা হয়।"
                        : "Every unit undergoes screening for Hep B, Hep C, HIV, Syphilis, and Malaria."}
                    </p>
                  </div>

                  <div className="py-3.5 last:pb-0">
                    <h4 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                      {language === "bn" ? "ক্যালোরি ব্যয় ও মানসিক প্রশান্তি" : "Metabolic & Psychological Wellbeing"}
                    </h4>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                      {language === "bn"
                        ? "প্রতি ব্যাগ রক্তদানে প্রায় ৬৫০ ক্যালোরি ক্ষয় হয় এবং একজন মানুষের প্রাণ বাঁচানোর প্রশান্তি মেলে।"
                        : "Expends ~650 kcal per session while supporting purposeful civic solidarity."}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
                <span className="text-xs text-[var(--text-muted)] font-medium">
                  {language === "bn" ? "জীবন বাঁচাতে প্রস্তুত?" : "Ready to join the registry?"}
                </span>
                <Link href="/donate" className="btn-emergency text-xs">
                  <span>{language === "bn" ? "রক্তদাতা হিসেবে যুক্ত হন" : "Join as Donor"}</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
