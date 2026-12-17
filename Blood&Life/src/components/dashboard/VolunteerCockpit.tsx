"use client";

import React from "react";
import { useLanguage } from "@/lib/i18n/context";
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  Phone,
  Building2,
  MapPin,
  ExternalLink,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

export function VolunteerCockpit() {
  const { language } = useLanguage();

  const emergencyHospitals = [
    { name: "Dhaka Medical College Emergency", hotline: "01711-000001", district: "Dhaka" },
    { name: "Chittagong Medical Trauma Desk", hotline: "01819-000002", district: "Chittagong" },
    { name: "Rajshahi Medical Blood Bank", hotline: "01712-000003", district: "Rajshahi" },
    { name: "Sylhet Osmani Medical Emergency", hotline: "01713-000004", district: "Sylhet" },
  ];

  return (
    <div className="space-y-6">
      {/* Triage Banner */}
      <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            <ShieldCheck size={14} />
            <span>{language === "bn" ? "ভলান্টিয়ার ট্রায়াজ" : "Volunteer Triage"}</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
            {language === "bn" ? "ডাক্তার প্রেসক্রিপশন ভেরিফিকেশন স্টেশন" : "Prescription Triage & Verification Station"}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-xl">
            {language === "bn"
              ? "হাসপাতালের বেড টিকিট জুম করে পরীক্ষা করুন এবং ১-ক্লিকে প্রকৃত জরুরী কেসগুলোকে ভেরিফাইড ঘোষণা করুন।"
              : "Inspect uploaded medical requisition slips with pan/zoom and verify genuine hospital emergency cases."}
          </p>
        </div>

        <Link
          href="/dashboard/volunteer"
          className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shrink-0 transition-colors"
        >
          <span>{language === "bn" ? "ট্রায়াজ স্টেশনে যান" : "Open Triage Station"}</span>
          <ArrowRight size={15} />
        </Link>
      </div>

      {/* Emergency Hospital Coordinator Sheet */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
          <h3 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
            {language === "bn" ? "হাসপাতাল জরুরী ব্লাড ব্যাংক হটলাইন ডিরেক্টরি" : "Hospital Blood Bank Emergency Directory"}
          </h3>
          <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
            {emergencyHospitals.length} {language === "bn" ? "কেন্দ্র" : "Centers"}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {emergencyHospitals.map((hosp, i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <h4 className="text-sm font-semibold text-[var(--text-primary)] truncate">{hosp.name}</h4>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{hosp.district}</p>
              </div>
              <a
                href={`tel:${hosp.hotline}`}
                className="min-h-[44px] px-3.5 rounded-lg border border-emerald-500/35 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 text-xs sm:text-sm font-mono font-semibold tabular-nums inline-flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <Phone size={13} />
                <span>{hosp.hotline}</span>
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
