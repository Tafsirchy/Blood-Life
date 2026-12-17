"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { EmergencyFooter } from "@/components/home/EmergencyFooter";
import { BloodDonorRegistrationForm } from "@/components/donor/BloodDonorRegistrationForm";
import { SosBroadcastModal } from "@/components/requests/SosBroadcastModal";
import { useLanguage } from "@/lib/i18n/context";
import { Heart, ShieldCheck, CheckCircle2, Users } from "lucide-react";

export default function DonateBloodPage() {
  const { language } = useLanguage();
  const [isSosOpen, setIsSosOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-primary)]">
      {/* Navbar with SOS modal trigger */}
      <Navbar onOpenSos={() => setIsSosOpen(true)} />

      <main className="flex-1 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          {/* Clinical Editorial Enrollment Header */}
          <div className="border-b border-[var(--border-subtle)] pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="editorial-rule-crimson" aria-hidden="true" />
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight leading-tight">
                {language === "bn" ? "একটি সিদ্ধান্ত, চারটি জীবন রক্ষা" : "One Decision. Up to Four Lives Saved."}
              </h1>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {language === "bn"
                  ? "কোয়ান্টাম, সন্ধানী ও রেড ক্রিসেন্ট ব্লাড ব্যাংক নির্দেশিকা অনুযায়ী আপনার স্বাস্থ্যগত তথ্য প্রদান করুন। নিরাপদ রক্তদান নিশ্চিত করতে প্রতি ধাপে সহায়তা করা হবে।"
                  : "Complete the standardized national clinical questionnaire. Your private data is protected under our rate-limited privacy shield."}
              </p>
            </div>

            {/* Crisp Trust Ledger Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-surface)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)] shrink-0 text-xs sm:text-sm font-semibold text-[var(--text-secondary)]">
              <div className="px-4 py-3 flex items-center gap-2">
                <ShieldCheck size={16} className="text-[#047857] dark:text-[#34d399] shrink-0" aria-hidden="true" />
                <span>{language === "bn" ? "১০০% এনক্রিপ্টেড" : "Encrypted Records"}</span>
              </div>
              <div className="px-4 py-3 flex items-center gap-2">
                <CheckCircle2 size={16} className="text-[#c8102e] dark:text-[#fb7185] shrink-0" aria-hidden="true" />
                <span>{language === "bn" ? "৯০ দিন কুলডাউন" : "90-Day Cooldown"}</span>
              </div>
              <div className="px-4 py-3 flex items-center gap-2">
                <Users size={16} className="text-[#b45309] dark:text-[#fbbf24] shrink-0" aria-hidden="true" />
                <span>{language === "bn" ? "৬৪ জেলা নেটওয়ার্ক" : "64-District Network"}</span>
              </div>
            </div>
          </div>

          {/* Official 5-Step Blood Donor Form */}
          <BloodDonorRegistrationForm />
        </div>
      </main>

      <EmergencyFooter />

      {/* SOS Modal if triggered from Navbar */}
      <SosBroadcastModal isOpen={isSosOpen} onClose={() => setIsSosOpen(false)} />
    </div>
  );
}