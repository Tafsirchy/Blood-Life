"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/lib/i18n/context";
import {
  AlertTriangle,
  Clock,
  MapPin,
  Building2,
  X,
  Share2,
  Heart,
  Droplet,
  Volume2,
  VolumeX,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { ClinicalDialog } from "@/components/ui/ClinicalDialog";
import { useEmergencyCountdown } from "@/lib/hooks/useEmergencyCountdown";
import {
  getPersistentEmergencyDeadline,
  getPersistentPledgedUnits,
  SAMPLE_EMERGENCY_CASES,
} from "@/lib/emergencyDeadlines";

interface EmergencyAlertCase {
  id: string;
  patientName: string;
  bloodGroup: string;
  unitsNeeded: number;
  pledgedUnits: number;
  hospital: string;
  district: string;
  medicalReason: string;
  expiresAt: string;
  phone: string;
}

// Fallback emergency case for immediate demonstration if DB has no critical records
const DEMO_CODE_RED_CASE: EmergencyAlertCase = {
  id: "case-101",
  patientName: "Tasneem Rahman",
  bloodGroup: "O-",
  unitsNeeded: 2,
  pledgedUnits: 0,
  hospital: "Dhaka Medical College Hospital (DMCH ICU-3)",
  district: "Dhaka",
  medicalReason: "Emergency Cesarean Surgery (Severe Hemorrhage)",
  expiresAt: new Date(Date.now() + 105 * 60 * 1000).toISOString(),
  phone: "01712345678",
};

export function EmergencyEntryModal() {
  const { language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [activeCase, setActiveCase] = useState<EmergencyAlertCase | null>(null);
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  const [hasShared, setHasShared] = useState(false);

  // Hook for live ticking countdown with persistent case ID
  const countdown = useEmergencyCountdown(activeCase?.expiresAt, "critical", activeCase?.id);

  useEffect(() => {
    // Check if dismissed in this session
    const isDismissed = sessionStorage.getItem("bloodlife_entry_sos_dismissed");
    if (isDismissed) return;

    // Fetch active critical emergencies
    const checkEmergencies = async () => {
      try {
        const res = await fetch("/api/requests/search?status=pending&limit=5");
        if (res.ok) {
          const data = await res.json();
          const requests = data.requests || [];
          // Find critical or rare blood emergencies with active deadline
          const critical = requests.find(
            (r: { urgency?: string; bloodGroup?: string; expiresAt?: string }) =>
              r.urgency === "critical" ||
              ["O-", "AB-", "A-", "B-"].includes(r.bloodGroup || "")
          );

          if (critical) {
            setActiveCase({
              id: critical._id,
              patientName: critical.recipientName,
              bloodGroup: critical.bloodGroup,
              unitsNeeded: critical.unitsNeeded || 1,
              pledgedUnits: critical.pledgedUnits || 0,
              hospital: critical.hospital,
              district: critical.district,
              medicalReason: critical.medicalReason || "Emergency Hospital Transfusion",
              expiresAt: critical.expiresAt || getPersistentEmergencyDeadline(critical._id, 120),
              phone: critical.requesterPhone,
            });
            // Show modal after brief 800ms landing animation
            setTimeout(() => setIsOpen(true), 800);
            return;
          }
        }
      } catch {
        // Fallback to sample demo emergency
      }

      // Default demo emergency trigger to guarantee life-saving preview with persistent deadline
      const sampleCase = SAMPLE_EMERGENCY_CASES["case-101"] || DEMO_CODE_RED_CASE;
      const persistentDeadline = getPersistentEmergencyDeadline("case-101", 105);
      const currentPledged = getPersistentPledgedUnits("case-101", sampleCase.pledgedUnits);

      setActiveCase({
        id: sampleCase.id,
        patientName: sampleCase.patientName,
        bloodGroup: sampleCase.bloodGroup,
        unitsNeeded: sampleCase.unitsNeeded,
        pledgedUnits: currentPledged,
        hospital: sampleCase.hospital,
        district: sampleCase.district,
        medicalReason: sampleCase.medicalReason,
        expiresAt: persistentDeadline,
        phone: sampleCase.requesterPhone,
      });
      setTimeout(() => setIsOpen(true), 900);
    };

    checkEmergencies();
  }, []);

  // Web Audio API synthesizer for clinical heartbeat chime
  const playHeartbeatChime = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(480, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(720, audioCtx.currentTime + 0.15);

      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    } catch {
      // Audio context not allowed or unsupported
    }
  };

  const handleToggleAudio = () => {
    const nextState = !isAudioEnabled;
    setIsAudioEnabled(nextState);
    if (nextState) {
      playHeartbeatChime();
    }
  };

  const handleDismiss = () => {
    setIsOpen(false);
    sessionStorage.setItem("bloodlife_entry_sos_dismissed", "true");
  };

  const handleWhatsAppShare = () => {
    if (!activeCase) return;
    const text = encodeURIComponent(
      `🚨 *জরুরী ${activeCase.bloodGroup} রক্ত প্রয়োজন — BLOOD&LIFE* 🚨\n\n` +
      `👤 রোগী: ${activeCase.patientName}\n` +
      `🏥 হাসপাতাল: ${activeCase.hospital}, ${activeCase.district}\n` +
      `🩸 রক্তের গ্রুপ: ${activeCase.bloodGroup} (${activeCase.unitsNeeded} ব্যাগ)\n` +
      `⏱️ সময় বাকি: ${countdown.formattedCountdown}\n` +
      `কারণ: ${activeCase.medicalReason}\n\n` +
      `👉 সরাসরি রক্ত দিতে বা দেখতে ক্লিক করুন:\n` +
      `https://bloodandlife.org/requests/${activeCase.id}\n\n` +
      `_দয়া করে আপনার পরিচিতদের গ্রুপে দ্রুত শেয়ার করুন!_`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank");
    setHasShared(true);
  };

  if (!isOpen || !activeCase || countdown.isExpired) return null;

  return (
    <ClinicalDialog
      isOpen={isOpen}
      onClose={handleDismiss}
      size="lg"
      ariaLabelledBy="emergency-alert-title"
      backdropClassName="bg-black/75"
    >
      {/* Urgent Header Tier Banner */}
      <div className="bg-[var(--brand-primary)] text-white px-5 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <AlertTriangle size={16} className="shrink-0" />
          <span
            id="emergency-alert-title"
            className="text-xs sm:text-sm font-bold uppercase tracking-wider truncate"
          >
            {language === "bn" ? "লাইভ কোড-রেড ইমার্জেন্সি অ্যালার্ট" : "Live Code-Red Surgery Alert"}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={handleToggleAudio}
            type="button"
            className="min-w-[40px] min-h-[40px] rounded-lg text-white/90 hover:text-white hover:bg-white/15 inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            aria-label={isAudioEnabled ? "Mute alert audio" : "Enable heartbeat chime"}
            title={isAudioEnabled ? "Mute alert audio" : "Enable heartbeat chime"}
          >
            {isAudioEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
          <button
            onClick={handleDismiss}
            type="button"
            className="min-w-[40px] min-h-[40px] -mr-1.5 rounded-lg text-white/90 hover:text-white hover:bg-white/15 inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            aria-label="Dismiss alert"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Modal Body */}
      <div className="p-5 sm:p-6 space-y-5">
        {/* Top Countdown & Blood Group Highlight */}
        <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/25">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-brand-red)] block">
              {language === "bn" ? "অপারেশন বা ট্রান্সফিউশন বাকি" : "Surgical Deadline Remaining"}
            </span>
            <div className="flex items-center gap-2 text-xl sm:text-2xl font-mono font-bold text-[var(--color-brand-red)]">
              <Clock size={20} className="shrink-0" />
              <span className="tabular-nums" suppressHydrationWarning>{countdown.formattedCountdown}</span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-[var(--brand-primary)] text-white border border-[var(--border-strong)]">
            <span className="text-2xl sm:text-3xl font-mono font-bold leading-none">{activeCase.bloodGroup}</span>
            <span className="text-xs font-semibold opacity-95 mt-1">
              {activeCase.unitsNeeded} {language === "bn" ? "ব্যাগ" : "Unit(s)"}
            </span>
          </div>
        </div>

        {/* Patient & Hospital Info */}
        <div className="space-y-2.5 text-xs sm:text-sm">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] block">
              {language === "bn" ? "রোগীর নাম ও ক্লিনিক্যাল অবস্থা" : "Patient & Clinical Condition"}
            </span>
            <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] mt-0.5">
              {activeCase.patientName}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--color-brand-red)] font-semibold mt-0.5">
              {activeCase.medicalReason}
            </p>
          </div>

          <div className="pt-2.5 border-t border-[var(--border-subtle)] space-y-1.5">
            <div className="flex items-start gap-2 text-[var(--text-primary)]">
              <Building2 size={15} className="text-[var(--color-brand-red)] shrink-0 mt-0.5" />
              <span className="font-semibold">{activeCase.hospital}</span>
            </div>
            <div className="flex items-center gap-2 text-[var(--text-secondary)] text-xs sm:text-sm">
              <MapPin size={14} className="shrink-0" />
              <span>{activeCase.district}, Bangladesh</span>
            </div>
          </div>
        </div>

        {/* Fulfillment Tracking Status */}
        <div className="p-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs sm:text-sm flex items-center justify-between">
          <span className="text-[var(--text-secondary)] font-medium">
            {language === "bn" ? "রক্ত পাওয়ার অগ্রগতি:" : "Fulfillment Progress:"}
          </span>
          <span className="font-mono font-bold tabular-nums text-[var(--text-primary)]">
            {activeCase.pledgedUnits} / {activeCase.unitsNeeded}{" "}
            <span className="font-sans">{language === "bn" ? "ব্যাগ নিশ্চিত" : "Bags Pledged"}</span>
          </span>
        </div>

        {/* Action CTAs */}
        <div className="space-y-2.5 pt-1">
          <Link
            href={`/requests/${activeCase.id}`}
            onClick={() => setIsOpen(false)}
            className="w-full min-h-[46px] px-4 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Droplet size={16} fill="currentColor" />
            <span>{language === "bn" ? "আমি রক্ত দিতে প্রস্তুত" : "I Can Donate Blood (View Case)"}</span>
            <ArrowRight size={16} />
          </Link>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={handleWhatsAppShare}
              type="button"
              className="min-h-[44px] px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors"
            >
              <Share2 size={14} />
              <span>{hasShared ? (language === "bn" ? "শেয়ার করা হয়েছে" : "Shared!") : (language === "bn" ? "হোয়াটসঅ্যাপে শেয়ার" : "WhatsApp Share")}</span>
            </button>

            <button
              onClick={handleDismiss}
              type="button"
              className="min-h-[44px] px-3 rounded-xl bg-[var(--bg-main)] hover:bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] font-semibold text-xs sm:text-sm transition-colors text-center"
            >
              {language === "bn" ? "পরে সহযোগিতা করব" : "Dismiss For Now"}
            </button>
          </div>
        </div>
      </div>
    </ClinicalDialog>
  );
}
