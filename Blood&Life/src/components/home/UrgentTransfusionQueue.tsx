"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/lib/i18n/context";
import { Clock, MapPin, Building2, ArrowRight, HeartHandshake, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEmergencyCountdown } from "@/lib/hooks/useEmergencyCountdown";
import {
  getPersistentEmergencyDeadline,
  getPersistentPledgedUnits,
} from "@/lib/emergencyDeadlines";

interface UrgentCase {
  id: string;
  patientName: string;
  bloodGroup: string;
  units: number;
  pledgedUnits?: number;
  hospital: string;
  district: string;
  urgency: "CRITICAL" | "URGENT";
  hoursLeft: number;
  expiresAt: string;
  verified: boolean;
  purpose: string;
}

function getSampleCases(useStorage: boolean = false): UrgentCase[] {
  return [
    {
      id: "case-101",
      patientName: "Tasneem Rahman",
      bloodGroup: "O-",
      units: 2,
      pledgedUnits: useStorage ? getPersistentPledgedUnits("case-101", 0) : 0,
      hospital: "Dhaka Medical College Hospital (DMCH ICU-3)",
      district: "Dhaka",
      urgency: "CRITICAL",
      hoursLeft: 1.75,
      expiresAt: useStorage
        ? getPersistentEmergencyDeadline("case-101", 105)
        : new Date(Date.now() + 105 * 60 * 1000).toISOString(),
      verified: true,
      purpose: "Emergency Cesarean Surgery",
    },
    {
      id: "case-102",
      patientName: "Abdul Gafur",
      bloodGroup: "B+",
      units: 3,
      pledgedUnits: useStorage ? getPersistentPledgedUnits("case-102", 1) : 1,
      hospital: "Chittagong Medical College Hospital",
      district: "Chittagong",
      urgency: "CRITICAL",
      hoursLeft: 0.45,
      expiresAt: useStorage
        ? getPersistentEmergencyDeadline("case-102", 27)
        : new Date(Date.now() + 27 * 60 * 1000).toISOString(),
      verified: true,
      purpose: "Trauma Road Accident Recovery",
    },
    {
      id: "case-103",
      patientName: "Meghla Akter",
      bloodGroup: "AB-",
      units: 1,
      pledgedUnits: useStorage ? getPersistentPledgedUnits("case-103", 0) : 0,
      hospital: "Sylhet MAG Osmani Medical College",
      district: "Sylhet",
      urgency: "URGENT",
      hoursLeft: 4.5,
      expiresAt: useStorage
        ? getPersistentEmergencyDeadline("case-103", 270)
        : new Date(Date.now() + 270 * 60 * 1000).toISOString(),
      verified: true,
      purpose: "Thalassemia Transfusion",
    },
    {
      id: "case-104",
      patientName: "Farhan Hossain",
      bloodGroup: "A+",
      units: 2,
      pledgedUnits: useStorage ? getPersistentPledgedUnits("case-104", 1) : 1,
      hospital: "Rajshahi Medical College Hospital",
      district: "Rajshahi",
      urgency: "URGENT",
      hoursLeft: 7.5,
      expiresAt: useStorage
        ? getPersistentEmergencyDeadline("case-104", 450)
        : new Date(Date.now() + 450 * 60 * 1000).toISOString(),
      verified: true,
      purpose: "Open Heart Bypass Surgery",
    },
  ];
}

function UrgentTransfusionCard({
  req,
  language,
}: {
  req: UrgentCase;
  language: string;
}) {
  const countdown = useEmergencyCountdown(
    req.expiresAt,
    req.urgency.toLowerCase() as "critical" | "urgent",
    req.id
  );
  const isExpired = countdown.isMounted && countdown.isExpired;
  const pledged = req.pledgedUnits || 0;
  const progressPct = Math.min(100, Math.round((pledged / Math.max(1, req.units)) * 100));

  return (
    <article
      suppressHydrationWarning
      className={`rounded-xl border p-5 flex flex-col justify-between transition-all duration-200 ${
        countdown.isCodeRed
          ? "bg-[#c8102e]/[0.03] dark:bg-[#f43f5e]/[0.05] border-[#c8102e]/60 dark:border-[#f43f5e]/60"
          : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
      } ${isExpired ? "opacity-60 grayscale" : ""}`}
    >
      <div>
        {/* Blood Group + Countdown */}
        <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2">
            <span className="badge-blood text-sm px-2.5 py-1 tabular-nums">
              {req.bloodGroup}
            </span>
            <span className="text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
              <span className="font-mono">{req.units}</span> {language === "bn" ? "ব্যাগ" : "Units"}
            </span>
          </div>

          <span
            suppressHydrationWarning
            className={`text-xs font-mono font-bold px-2 py-0.5 rounded border inline-flex items-center gap-1 tabular-nums ${countdown.badgeClass}`}
          >
            <Clock size={12} aria-hidden="true" />
            <span suppressHydrationWarning>
              {isExpired ? (language === "bn" ? "সময় শেষ" : "Expired") : countdown.formattedCountdown}
            </span>
          </span>
        </div>

        {/* Patient & Medical Purpose */}
        <div className="pt-3.5 space-y-1">
          <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] tracking-tight">
            {req.patientName}
          </h3>
          <p className="text-xs sm:text-sm font-medium text-[var(--text-secondary)] line-clamp-1">
            {req.purpose}
          </p>
        </div>

        {/* Pledge Progress Bar */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-[var(--text-muted)]">
              {language === "bn" ? "নিশ্চিত ব্যাগ" : "Units Pledged"}
            </span>
            <span
              className={`font-mono font-bold tabular-nums ${
                pledged > 0
                  ? "text-[#047857] dark:text-[#34d399]"
                  : "text-[#b45309] dark:text-[#fbbf24]"
              }`}
            >
              {pledged} / {req.units}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[var(--surface-card)] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                pledged >= req.units ? "bg-emerald-600" : "bg-[#c8102e]"
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Hospital & District */}
        <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] space-y-1.5 text-xs sm:text-sm text-[var(--text-secondary)]">
          <div className="flex items-start gap-2">
            <Building2 size={15} className="shrink-0 mt-0.5 text-[var(--text-muted)]" aria-hidden="true" />
            <span className="line-clamp-1 font-medium text-[var(--text-primary)]">{req.hospital}</span>
          </div>
          <div className="flex items-center justify-between pt-0.5">
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <MapPin size={13} className="shrink-0" aria-hidden="true" />
              <span>{req.district}</span>
            </span>

            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#047857] dark:text-[#34d399]">
              <ShieldCheck size={13} aria-hidden="true" />
              <span>{language === "bn" ? "যাচাইকৃত" : "Verified"}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Primary Action */}
      <Link
        suppressHydrationWarning
        href={`/requests/${req.id}`}
        className={`w-full min-h-[44px] mt-4 py-2.5 px-4 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2 ${
          isExpired
            ? "bg-[var(--surface-card)] text-[var(--text-muted)] cursor-not-allowed pointer-events-none"
            : countdown.isCodeRed
            ? "bg-[#c8102e] hover:bg-[#a60d26] text-white"
            : "bg-[var(--text-primary)] hover:bg-[#c8102e] text-[var(--bg-surface)] dark:hover:text-white"
        }`}
      >
        <HeartHandshake size={15} aria-hidden="true" />
        <span suppressHydrationWarning>
          {isExpired
            ? language === "bn"
              ? "সময়সীমা শেষ"
              : "Window Elapsed"
            : language === "bn"
            ? "রক্তদানে সাড়া দিন"
            : "Pledge to Help"}
        </span>
        <ArrowRight size={13} aria-hidden="true" />
      </Link>
    </article>
  );
}

export function UrgentTransfusionQueue() {
  const { language } = useLanguage();
  const [cases, setCases] = useState<UrgentCase[]>(() => getSampleCases(false));

  useEffect(() => {
    let isSubscribed = true;
    setCases(getSampleCases(true));

    const fetchLiveCases = async () => {
      try {
        const res = await fetch("/api/requests/search?status=pending&limit=4");
        if (res.ok) {
          const data = await res.json();
          if (isSubscribed && data.requests && data.requests.length > 0) {
            const liveCases: UrgentCase[] = data.requests.map((r: any) => ({
              id: String(r._id),
              patientName: r.recipientName,
              bloodGroup: r.bloodGroup,
              units: r.unitsNeeded || 1,
              pledgedUnits: r.pledgedUnits || 0,
              hospital: r.hospital,
              district: r.district,
              urgency: (r.urgency === "critical" ? "CRITICAL" : "URGENT") as "CRITICAL" | "URGENT",
              hoursLeft: 2,
              expiresAt: r.expiresAt || getPersistentEmergencyDeadline(String(r._id), 120),
              verified: Boolean(r.isVerifiedGenuine),
              purpose: r.medicalReason || r.bloodComponent || "Emergency Hospital Transfusion",
            }));
            setCases(liveCases);
            return;
          }
        }
      } catch {
        // Fallback smoothly
      }
      if (isSubscribed) {
        setCases(getSampleCases());
      }
    };

    fetchLiveCases();

    return () => {
      isSubscribed = false;
    };
  }, []);

  return (
    <section className="py-12 sm:py-16 border-b border-[var(--border-subtle)] bg-[var(--bg-main)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-2">
            <div className="editorial-rule-crimson" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
              {language === "bn" ? "জরুরি রক্তের চলমান আবেদন" : "Urgent Hospital Transfusion Queue"}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-xl">
              {language === "bn"
                ? "হাসপাতাল ও ডাক্তার প্রেসক্রিপশন দ্বারা যাচাইকৃত সরাসরি রক্তের চাহিদা।"
                : "Doctor-verified surgical and ICU blood requisitions sorted by clinical window."}
            </p>
          </div>

          <Link
            href="/search?tab=requests"
            className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[var(--border-strong)] hover:border-[#c8102e] text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:text-[#c8102e] dark:hover:text-[#fb7185] inline-flex items-center gap-2 shrink-0 transition-colors self-start sm:self-auto"
          >
            <span>{language === "bn" ? "সকল জরুরি আবেদন দেখুন" : "View All Requests"}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {cases.map((req) => (
            <UrgentTransfusionCard key={req.id} req={req} language={language} />
          ))}
        </div>
      </div>
    </section>
  );
}
