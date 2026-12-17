"use client";

import React, { useEffect, useState, use } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { EmergencyFooter } from "@/components/home/EmergencyFooter";
import { SosBroadcastModal } from "@/components/requests/SosBroadcastModal";
import { useLanguage } from "@/lib/i18n/context";
import { useEmergencyCountdown } from "@/lib/hooks/useEmergencyCountdown";
import {
  SAMPLE_EMERGENCY_CASES,
  getPersistentEmergencyDeadline,
  getPersistentPledgedUnits,
  recordPersistentPledge,
} from "@/lib/emergencyDeadlines";
import { IDonationRequest } from "@/types";
import { 
  Hospital, 
  MapPin, 
  Calendar, 
  Clock, 
  Phone, 
  Heart, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  ArrowLeft 
} from "lucide-react";
import Link from "next/link";

export default function RequestDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { language } = useLanguage();
  const [request, setRequest] = useState<IDonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [pledging, setPledging] = useState(false);
  const [pledgeSuccess, setPledgeSuccess] = useState<string | null>(null);
  const [pledgeError, setPledgeError] = useState<string | null>(null);
  const [isSosOpen, setIsSosOpen] = useState(false);

  const countdown = useEmergencyCountdown(
    request?.expiresAt,
    (request?.urgency?.toLowerCase() || "urgent") as "critical" | "urgent",
    id
  );

  useEffect(() => {
    async function fetchCase() {
      try {
        const res = await fetch(`/api/requests/${id}`);
        if (res.ok) {
          const data = await res.json();
          if (data.request) {
            setRequest(data.request);
            setLoading(false);
            return;
          }
        }
      } catch {
        // Fallback to sample case if offline or ID is demonstration
      }

      // Sample case fallback
      if (id.startsWith("case-") && SAMPLE_EMERGENCY_CASES[id]) {
        const sample = SAMPLE_EMERGENCY_CASES[id];
        const persistedDeadline = getPersistentEmergencyDeadline(id, sample.defaultDurationMinutes);
        const persistedPledged = getPersistentPledgedUnits(id, sample.pledgedUnits);
        setRequest({
          _id: sample.id,
          recipientName: sample.patientName,
          bloodGroup: sample.bloodGroup,
          unitsNeeded: sample.unitsNeeded,
          pledgedUnits: persistedPledged,
          hospital: sample.hospital,
          district: sample.district,
          upazila: sample.upazila,
          urgency: sample.urgency,
          scheduledDate: new Date().toISOString().split("T")[0],
          scheduledTime: "Immediate",
          medicalReason: sample.medicalReason,
          message: "Critical surgical blood requirement at hospital ICU/ward.",
          requesterPhone: sample.requesterPhone,
          status: persistedPledged >= sample.unitsNeeded ? "inprogress" : "pending",
          createdAt: new Date().toISOString(),
          expiresAt: persistedDeadline,
        } as unknown as IDonationRequest);
      }
      setLoading(false);
    }
    fetchCase();
  }, [id]);

  const handlePledge = async () => {
    setPledging(true);
    setPledgeError(null);
    setPledgeSuccess(null);
    try {
      if (id.startsWith("case-")) {
        const currentPledged = request?.pledgedUnits || 0;
        const maxUnits = request?.unitsNeeded || 2;
        const newUnits = recordPersistentPledge(id, currentPledged, maxUnits);
        setPledgeSuccess("Thank you for committing to donate blood! The hospital staff and patient family have been notified.");
        if (request) {
          setRequest({
            ...request,
            pledgedUnits: newUnits,
            status: newUnits >= request.unitsNeeded ? "inprogress" : request.status,
          });
        }
        return;
      }

      const res = await fetch(`/api/requests/${id}/pledge`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to pledge donation");
      }
      setPledgeSuccess(data.message);
      if (request) {
        const updatedPledged = typeof data.pledgedUnits === "number" ? data.pledgedUnits : (request.pledgedUnits || 0) + 1;
        setRequest({
          ...request,
          pledgedUnits: updatedPledged,
          status: updatedPledged >= request.unitsNeeded ? "inprogress" : request.status,
        });
      }
    } catch (err) {
      setPledgeError(err instanceof Error ? err.message : "Pledge failed");
    } finally {
      setPledging(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-main)]">
        <div className="w-10 h-10 border-3 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-main)] p-4 text-center">
        <AlertCircle size={40} className="text-[var(--color-brand-red)] mb-3" />
        <h2 className="text-lg font-bold text-[var(--text-primary)]">Emergency Case Not Found</h2>
        <Link href="/search" className="mt-4 min-h-[44px] px-5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-semibold inline-flex items-center">
          Back to Feed
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-primary)]">
      {/* Global Unified Responsive Navbar */}
      <Navbar onOpenSos={() => setIsSosOpen(true)} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <Link
          href="/search"
          className="min-h-[40px] inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--color-brand-red)] transition-colors mb-5"
        >
          <ArrowLeft size={15} />
          <span>{language === "bn" ? "আবেদন তালিকায় ফিরে যান" : "Back to Emergency Feed"}</span>
        </Link>

        <div className="p-6 sm:p-8 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] space-y-6">
          {/* Header Card */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-[var(--brand-primary)] text-white font-mono font-bold text-2xl flex items-center justify-center shrink-0">
                {request.bloodGroup}
              </div>
              <div className="space-y-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-brand-red)] block">
                  {request.urgency.toUpperCase()} EMERGENCY CASE
                </span>
                <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                  {request.recipientName}
                </h1>
                <div className="flex items-center gap-1.5 text-xs sm:text-sm text-[var(--text-secondary)]">
                  <Hospital size={14} className="text-[var(--color-brand-red)] shrink-0" />
                  <span>{request.hospital} ({request.district}, {request.upazila})</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                suppressHydrationWarning
                className={`px-3 py-1 rounded-md text-xs font-semibold uppercase flex items-center gap-1.5 border ${countdown.badgeClass}`}
              >
                <Clock size={12} />
                <span className="tabular-nums font-mono" suppressHydrationWarning>
                  {countdown.isExpired ? (language === "bn" ? "সময় শেষ" : "Expired") : countdown.formattedCountdown}
                </span>
              </span>
              <span className={`px-3 py-1 rounded-md text-xs font-semibold uppercase ${
                request.status === "pending"
                  ? "bg-[var(--brand-primary)]/10 text-[var(--color-brand-red)] border border-[var(--brand-primary)]/20"
                  : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20"
              }`}>
                {request.status}
              </span>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]">
            <div className="p-4">
              <span className="text-xs font-semibold text-[var(--text-muted)] block mb-1">
                Units Needed
              </span>
              <span className="text-base font-mono font-bold text-[var(--text-primary)] block">
                {request.unitsNeeded} Bag(s)
              </span>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 block mt-0.5">
                {request.pledgedUnits || 0} / {request.unitsNeeded} Pledged
              </span>
            </div>

            <div className="p-4">
              <span className="text-xs font-semibold text-[var(--text-muted)] block mb-1">
                Schedule Date
              </span>
              <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                {request.scheduledDate}
              </span>
            </div>

            <div className="p-4">
              <span className="text-xs font-semibold text-[var(--text-muted)] block mb-1">
                Required Time
              </span>
              <span className="text-xs sm:text-sm font-mono font-semibold text-[var(--text-primary)]">
                {request.scheduledTime}
              </span>
            </div>

            <div className="p-4">
              <span className="text-xs font-semibold text-[var(--text-muted)] block mb-1">
                Hospital Ward
              </span>
              <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate block">
                {request.hospital}
              </span>
            </div>
          </div>

          {/* Message Context */}
          {request.message && (
            <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              {request.message}
            </div>
          )}

          {/* Feedback Messages */}
          {pledgeSuccess && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 text-xs sm:text-sm font-semibold flex items-center gap-2">
              <CheckCircle2 size={18} className="shrink-0" />
              <span>{pledgeSuccess}</span>
            </div>
          )}

          {pledgeError && (
            <div className="p-4 rounded-xl bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/25 text-[var(--color-brand-red)] text-xs sm:text-sm font-semibold flex items-center gap-2">
              <AlertCircle size={18} className="shrink-0" />
              <span>{pledgeError}</span>
            </div>
          )}

          {/* Action CTAs */}
          <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={handlePledge}
              disabled={pledging || request.status !== "pending"}
              className="w-full sm:w-2/3 min-h-[46px] px-6 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
            >
              <Heart size={16} />
              <span>{pledging ? "Pledging..." : "Commit to Donate Blood"}</span>
            </button>

            <a
              href={`tel:${request.requesterPhone}`}
              className="w-full sm:w-1/3 min-h-[46px] px-6 rounded-xl border border-[var(--border-strong)] hover:border-[var(--brand-primary)] bg-[var(--bg-main)] text-[var(--text-primary)] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Phone size={15} />
              <span>Call Requester</span>
            </a>
          </div>
        </div>
      </main>

      {/* Global Footer */}
      <EmergencyFooter />

      {/* SOS Modal */}
      <SosBroadcastModal
        isOpen={isSosOpen}
        onClose={() => setIsSosOpen(false)}
      />
    </div>
  );
}
