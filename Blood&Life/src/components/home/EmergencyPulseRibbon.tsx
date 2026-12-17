"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/lib/i18n/context";
import Link from "next/link";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { LanguageToggle } from "@/components/theme/LanguageToggle";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

interface UrgentAlert {
  id: string;
  patient: string;
  hospital: { en: string; bn: string };
  bloodGroup: string;
  units: number;
  reason: { en: string; bn: string };
  district: { en: string; bn: string };
}

const DEFAULT_ALERTS: UrgentAlert[] = [
  {
    id: "1",
    patient: "Kamal Hossain",
    hospital: { en: "Dhaka Medical College Hospital", bn: "ঢাকা মেডিকেল কলেজ হাসপাতাল" },
    bloodGroup: "O-",
    units: 2,
    reason: { en: "Emergency ICU", bn: "জরুরি আইসিইউ" },
    district: { en: "Dhaka", bn: "ঢাকা" },
  },
  {
    id: "2",
    patient: "Fatima Begum",
    hospital: { en: "Chittagong Medical College (ICU)", bn: "চট্টগ্রাম মেডিকেল কলেজ (আইসিইউ)" },
    bloodGroup: "AB-",
    units: 1,
    reason: { en: "Cardiac OT", bn: "কার্ডিয়াক ওটি" },
    district: { en: "Chittagong", bn: "চট্টগ্রাম" },
  },
  {
    id: "3",
    patient: "Abdur Rahim",
    hospital: { en: "Rajshahi Sadar Hospital", bn: "রাজশাহী সদর হাসপাতাল" },
    bloodGroup: "B-",
    units: 2,
    reason: { en: "Post-Accident Surgery", bn: "জরুরি সার্জারি" },
    district: { en: "Rajshahi", bn: "রাজশাহী" },
  },
  {
    id: "4",
    patient: "Nasreen Akter",
    hospital: { en: "Sylhet MAG Osmani Medical", bn: "সিলেট এমএজি ওসমানী মেডিকেল" },
    bloodGroup: "A-",
    units: 1,
    reason: { en: "Thalassemia Crisis", bn: "থ্যালাসেমিয়া" },
    district: { en: "Sylhet", bn: "সিলেট" },
  },
  {
    id: "5",
    patient: "Siddiqur Rahman",
    hospital: { en: "Sir Salimullah Medical (Mitford)", bn: "স্যার সলিমুল্লাহ মেডিকেল (মিটফোর্ড)" },
    bloodGroup: "O+",
    units: 3,
    reason: { en: "Vascular Emergency", bn: "জরুরি রক্তক্ষরণ" },
    district: { en: "Dhaka", bn: "ঢাকা" },
  },
  {
    id: "6",
    patient: "Tahmina Khatun",
    hospital: { en: "Mymensingh Medical College", bn: "ময়মনসিংহ মেডিকেল কলেজ" },
    bloodGroup: "B+",
    units: 2,
    reason: { en: "Maternity OT", bn: "প্রসূতি ওটি" },
    district: { en: "Mymensingh", bn: "ময়মনসিংহ" },
  },
  {
    id: "7",
    patient: "Asaduzzaman Noor",
    hospital: { en: "Rangpur Medical College", bn: "রংপুর মেডিকেল কলেজ" },
    bloodGroup: "AB+",
    units: 1,
    reason: { en: "Burn Unit Trauma", bn: "বার্ন ইউনিট ট্রমা" },
    district: { en: "Rangpur", bn: "রংপুর" },
  },
];

export function EmergencyPulseRibbon() {
  const { language } = useLanguage();
  const [alerts, setAlerts] = useState<UrgentAlert[]>(DEFAULT_ALERTS);

  useEffect(() => {
    let isSubscribed = true;

    async function fetchLiveBroadcasts() {
      try {
        const res = await fetch("/api/requests/search?status=pending&limit=10");
        if (res.ok) {
          const data = await res.json();
          if (isSubscribed && data.requests && data.requests.length > 0) {
            const live: UrgentAlert[] = data.requests.map((r: any) => ({
              id: String(r._id),
              patient: r.recipientName,
              hospital: { en: r.hospital, bn: r.hospital },
              bloodGroup: r.bloodGroup,
              units: r.unitsNeeded || 1,
              reason: {
                en: r.medicalReason || r.bloodComponent || "Emergency Hospital Transfusion",
                bn: r.medicalReason || "জরুরি ট্রান্সফিউশন",
              },
              district: { en: r.district, bn: r.district },
            }));
            setAlerts(live);
          }
        }
      } catch {
        // Fallback to DEFAULT_ALERTS
      }
    }

    fetchLiveBroadcasts();

    return () => {
      isSubscribed = false;
    };
  }, []);

  const marqueeItems = [...alerts, ...alerts];

  return (
    <>
      <style>{`
        @keyframes emergencyMarqueeScroll {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .emergency-marquee-track {
          display: flex;
          width: max-content;
          will-change: transform;
          animation: emergencyMarqueeScroll 36s linear infinite;
        }
        .emergency-marquee-container:hover .emergency-marquee-track,
        .emergency-marquee-track:hover,
        .emergency-marquee-container:focus-within .emergency-marquee-track {
          animation-play-state: paused;
        }
      `}</style>

      <aside
        aria-label="Live Emergency Blood Requests Ticker"
        className="bg-[var(--bg-surface)] border-b-2 border-[#c8102e] dark:border-[#f43f5e] text-[var(--text-primary)] py-1.5 px-3 sm:px-6 overflow-hidden relative select-none z-30 transition-colors"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 sm:gap-4">
          {/* Left Crisp Dispatch Indicator */}
          <div className="flex items-center gap-2 shrink-0 z-20">
            <div className="inline-flex items-center gap-2 bg-[#c8102e] text-white text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-80 motion-reduce:hidden" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white" />
              </span>
              <span className="hidden sm:inline">
                {language === "bn" ? "জরুরি রক্ত ডিসপ্যাচ" : "LIVE DISPATCH"}
              </span>
              <span className="sm:hidden">
                {language === "bn" ? "জরুরি" : "LIVE"}
              </span>
            </div>
          </div>

          {/* Center Continuous Ticker */}
          <div className="flex-1 overflow-hidden relative mx-1 sm:mx-2 emergency-marquee-container">
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-8 sm:w-10 z-10 bg-gradient-to-r from-[var(--bg-surface)] to-transparent" />
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 sm:w-10 z-10 bg-gradient-to-l from-[var(--bg-surface)] to-transparent" />

            <div className="emergency-marquee-track flex items-center gap-5 py-0.5 whitespace-nowrap">
              {marqueeItems.map((alert, index) => (
                <Link
                  key={`${alert.id}-${index}`}
                  href={
                    alert.id.length > 5
                      ? `/requests/${alert.id}`
                      : `/search?bloodGroup=${encodeURIComponent(alert.bloodGroup)}`
                  }
                  className="shrink-0 inline-flex items-center gap-2 group hover:bg-[var(--surface-card)] px-2 py-1 rounded transition-colors cursor-pointer"
                  title={`${alert.hospital[language]} — ${alert.reason[language]}`}
                >
                  <span className="font-mono px-2 py-0.5 rounded bg-[#c8102e]/10 text-[#c8102e] dark:bg-[#f43f5e]/20 dark:text-[#fda4af] border border-[#c8102e]/25 font-bold text-xs tabular-nums">
                    {alert.bloodGroup}
                  </span>

                  <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] group-hover:text-[#c8102e] dark:group-hover:text-[#fb7185] transition-colors">
                    {alert.hospital[language]}
                  </span>

                  <span className="hidden sm:inline-block text-xs font-medium text-[var(--text-muted)]">
                    · {alert.reason[language]}
                  </span>

                  <span className="font-mono text-xs font-bold text-[#c8102e] dark:text-[#fb7185] tabular-nums">
                    ({alert.units} {language === "bn" ? "ব্যাগ" : "u"})
                  </span>

                  <span className="text-[var(--border-strong)] text-xs pl-3 select-none" aria-hidden="true">
                    /
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 shrink-0 z-20">
            <NotificationBell />
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>
      </aside>
    </>
  );
}
