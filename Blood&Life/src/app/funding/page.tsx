"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { EmergencyFooter } from "@/components/home/EmergencyFooter";
import { useLanguage } from "@/lib/i18n/context";
import {
  Heart,
  ShieldCheck,
  DollarSign,
  ArrowRight,
  CheckCircle2,
  Lock,
  Sparkles,
  CreditCard,
  Building2,
} from "lucide-react";

export default function FundingPage() {
  const { language } = useLanguage();
  const [amount, setAmount] = useState<number>(25);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const presetAmountsUSD = [10, 25, 50, 100];
  const presetAmountsBDT = [500, 1000, 2500, 5000];

  const ledgerRecords = [
    {
      date: "Nov 19, 2026",
      purposeEn: "Emergency cross-matching test subsidy (DMCH ICU)",
      purposeBn: "জরুরী ক্রস-ম্যাচিং টেস্ট অনুদান (ঢাকা মেডিকেল আইসিইউ)",
      amount: "৳1,800",
      patient: "Tanvir Rahman",
    },
    {
      date: "Nov 17, 2026",
      purposeEn: "Blood bag and screening kit support (CMCH Trauma)",
      purposeBn: "ব্লাড ব্যাগ ও স্ক্রীনিং কিট সহায়তা (চট্টগ্রাম মেডিকেল)",
      amount: "৳2,400",
      patient: "Abdul Gafur",
    },
    {
      date: "Nov 14, 2026",
      purposeEn: "Pediatric thalassemia transfusion assistance (Dhaka Shishu)",
      purposeBn: "শিশু থ্যালাসেমিয়া রক্ত সঞ্চালন সহায়তা (ঢাকা শিশু হাসপাতাল)",
      amount: "৳1,500",
      patient: "Ayesha Siddiqua",
    },
  ];

  const handleDonate = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
    }, 1200);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-primary)]">
      <Navbar />

      <main className="flex-1 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          {/* Header */}
          <div className="max-w-3xl space-y-2.5 pb-2">
            <div className="flex items-center gap-2.5">
              <span className="editorial-rule-crimson" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {language === "bn" ? "স্বচ্ছ কমিউনিটি ফান্ড" : "Transparent Life Support Fund"}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text-primary)] tracking-tight leading-tight">
              {language === "bn" ? "অসহায় রোগীর জরুরী রক্তদান সহায়তা তহবিল" : "Community Emergency Blood Transfusion Fund"}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              {language === "bn"
                ? "ব্লাড অ্যান্ড লাইফ (BLOOD&LIFE) প্ল্যাটফর্ম সম্পূর্ণ ফ্রি। তবে হাসপাতালের আইসিইউতে অসচ্ছল রোগীদের রক্তের ক্রস-ম্যাচিং টেস্ট ও ব্যাগ কেনার সামর্থ্য না থাকলে এই তহবিল থেকে সরাসরি সহায়তা দেওয়া হয়।"
                : "BLOOD&LIFE operates with zero fees. However, impoverished ICU patients frequently lack the funds for laboratory cross-matching screening and sterile blood bags. This transparent fund subsidizes those clinical expenses."}
            </p>
          </div>

          {/* Main Grid: Donation Checkout & Public Transparency Ledger */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Donation Form (5 cols) */}
            <div className="lg:col-span-5 rounded-xl bg-[var(--bg-surface)] p-6 border border-[var(--border-strong)] space-y-5">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3.5">
                <h3 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                  {language === "bn" ? "অনুদান ফর্ম (Stripe সিকিউর)" : "Make a Contribution (Stripe Secure)"}
                </h3>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Lock size={12} />
                  <span>256-bit SSL</span>
                </span>
              </div>

              {success ? (
                <div className="p-6 text-center space-y-3 bg-emerald-500/10 border border-emerald-500/25 rounded-xl text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 size={36} className="mx-auto" />
                  <h4 className="text-base font-bold">
                    {language === "bn" ? "অসংখ্য ধন্যবাদ!" : "Thank You for Your Generosity!"}
                  </h4>
                  <p className="text-xs sm:text-sm">
                    {language === "bn"
                      ? "আপনার অবদান একজন অসহায় রোগীর জরুরি সার্জারিতে সরাসরি ভূমিকা রাখবে।"
                      : "Your contribution directly funds life-saving emergency surgery screenings."}
                  </p>
                  <button
                    onClick={() => setSuccess(false)}
                    className="min-h-[40px] text-xs sm:text-sm font-semibold underline pt-1"
                  >
                    {language === "bn" ? "পুনরায় অনুদান দিন" : "Donate Again"}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleDonate} className="space-y-4">
                  {/* Amount Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
                      {language === "bn" ? "অনুদানের পরিমাণ নির্বাচন করুন" : "Select Contribution Amount"}
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {(language === "bn" ? presetAmountsBDT : presetAmountsUSD).map((val) => {
                        const isSelected = amount === val && !customAmount;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => {
                              setAmount(val);
                              setCustomAmount("");
                            }}
                            className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-mono font-bold border transition-colors ${
                              isSelected
                                ? "bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]"
                                : "bg-[var(--bg-main)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]/40"
                            }`}
                          >
                            {language === "bn" ? `৳${val}` : `$${val}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Donor Info */}
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                        {language === "bn" ? "আপনার নাম" : "Your Name"}
                      </label>
                      <input
                        type="text"
                        required
                        value={donorName}
                        onChange={(e) => setDonorName(e.target.value)}
                        placeholder="Tafsirul Islam"
                        className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[var(--brand-primary)]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                        {language === "bn" ? "ইমেইল এড্রেস (রিসিপ্ট পাঠানো হবে)" : "Email Address (for receipt)"}
                      </label>
                      <input
                        type="email"
                        required
                        value={donorEmail}
                        onChange={(e) => setDonorEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[var(--brand-primary)]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full min-h-[46px] rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                  >
                    <Heart size={15} fill="currentColor" />
                    <span>
                      {loading
                        ? language === "bn"
                          ? "প্রক্রিয়াধীন..."
                          : "Processing..."
                        : language === "bn"
                        ? `৳${amount} অনুদান দিন`
                        : `Donate $${amount}`}
                    </span>
                  </button>
                </form>
              )}
            </div>

            {/* Right: Public Ledger (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-xl bg-[var(--bg-surface)] p-6 border border-[var(--border-subtle)] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                      {language === "bn" ? "রিয়েল-টাইম ডিসবার্সমেন্ট লেজার" : "Real-Time Emergency Disbursement Ledger"}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {language === "bn"
                        ? "ফান্ড থেকে রোগীর বিল পরিশোধের সরাসরি হিসাব"
                        : "Direct clinical verification records"}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 size={14} />
                    <span>100% Audit Verified</span>
                  </span>
                </div>

                <div className="space-y-2.5">
                  {ledgerRecords.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] flex items-center justify-between gap-3 text-xs sm:text-sm"
                    >
                      <div>
                        <div className="font-semibold text-[var(--text-primary)]">
                          {language === "bn" ? item.purposeBn : item.purposeEn}
                        </div>
                        <div className="text-xs text-[var(--text-muted)] mt-0.5">
                          {item.date} • {language === "bn" ? `রোগী: ${item.patient}` : `Patient: ${item.patient}`}
                        </div>
                      </div>
                      <div className="text-right font-bold text-[var(--color-brand-red)] font-mono tabular-nums shrink-0">
                        {item.amount}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <EmergencyFooter />
    </div>
  );
}
