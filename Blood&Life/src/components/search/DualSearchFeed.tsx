"use client";

import React, { useState, useEffect, useCallback } from "react";
import { BloodGroup } from "@/types";
import { DIVISIONS, DISTRICTS } from "@/lib/geo/bangladeshData";
import { useLanguage } from "@/lib/i18n/context";
import { translateBloodGroup } from "@/lib/utils";
import { useEmergencyCountdown } from "@/lib/hooks/useEmergencyCountdown";
import {
  Droplet,
  Phone,
  MapPin,
  Hospital,
  Clock,
  AlertCircle,
  ChevronRight,
  Lock,
} from "lucide-react";
import Link from "next/link";

interface DonorCardData {
  _id: string;
  name: string;
  bloodGroup: BloodGroup;
  division: string;
  district: string;
  upazila: string;
  maskedPhone: string;
  totalDonations: number;
  lastDonationDate?: string;
  isAvailable: boolean;
}

interface RequestCardData {
  _id: string;
  recipientName: string;
  bloodGroup: BloodGroup;
  unitsNeeded: number;
  pledgedUnits?: number;
  urgency: "critical" | "urgent" | "standard";
  hospital: string;
  division: string;
  district: string;
  upazila: string;
  scheduledDate: string;
  scheduledTime: string;
  status: string;
  isVerifiedGenuine: boolean;
  expiresAt?: string;
}

function SearchRequestCard({
  req,
  language,
}: {
  req: RequestCardData;
  language: string;
}) {
  const countdown = useEmergencyCountdown(
    req.expiresAt,
    (req.urgency?.toLowerCase() || "urgent") as "critical" | "urgent",
    req._id
  );
  const pledged = typeof req.pledgedUnits === "number" ? req.pledgedUnits : 0;
  const progressPct = Math.min(100, Math.round((pledged / Math.max(1, req.unitsNeeded)) * 100));

  return (
    <article
      className={`p-5 rounded-xl border transition-colors flex flex-col justify-between ${
        countdown.isCodeRed
          ? "bg-[#c8102e]/[0.03] dark:bg-[#f43f5e]/[0.05] border-[#c8102e]/60 dark:border-[#f43f5e]/60"
          : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5">
            <span className="badge-blood text-sm px-2.5 py-1 tabular-nums">
              {req.bloodGroup}
            </span>
            <span className="text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
              <span className="font-mono">{req.unitsNeeded}</span> {language === "bn" ? "ব্যাগ" : "Units"}
            </span>
          </div>

          <span
            suppressHydrationWarning
            className={`px-2 py-0.5 rounded text-xs font-mono font-bold inline-flex items-center gap-1 border tabular-nums ${countdown.badgeClass}`}
          >
            <Clock size={12} aria-hidden="true" />
            <span suppressHydrationWarning>
              {countdown.isExpired ? (language === "bn" ? "সময় শেষ" : "Expired") : countdown.formattedCountdown}
            </span>
          </span>
        </div>

        <div className="pt-3.5 space-y-1">
          <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] tracking-tight">
            {req.recipientName}
          </h3>
          <div className="flex items-center gap-1.5 text-xs sm:text-sm text-[var(--text-secondary)]">
            <Hospital size={14} className="text-[#c8102e] dark:text-[#fb7185] shrink-0" aria-hidden="true" />
            <span className="truncate">{req.hospital}</span>
          </div>
        </div>

        {typeof req.pledgedUnits === "number" && (
          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[var(--text-muted)]">
                {language === "bn" ? "নিশ্চিত ব্যাগ" : "Secured"}
              </span>
              <span className="font-mono font-bold text-[#047857] dark:text-[#34d399] tabular-nums">
                {req.pledgedUnits} / {req.unitsNeeded}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[var(--surface-card)] overflow-hidden">
              <div className="h-full bg-[#c8102e] rounded-full" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <MapPin size={13} className="shrink-0" aria-hidden="true" />
          <span className="truncate">
            {req.district}, {req.upazila}
          </span>
        </div>
      </div>

      <Link
        href={`/requests/${req._id}`}
        className="w-full min-h-[44px] mt-4 py-2.5 px-4 rounded-lg bg-[#c8102e] hover:bg-[#a60d26] text-white font-bold text-sm flex items-center justify-center gap-1.5 transition-colors"
      >
        <span>{language === "bn" ? "বিস্তারিত ও রক্ত দিন" : "View Case & Pledge"}</span>
        <ChevronRight size={15} aria-hidden="true" />
      </Link>
    </article>
  );
}

export function DualSearchFeed() {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<"donors" | "requests">("donors");

  const [selectedBlood, setSelectedBlood] = useState<string>("all");
  const [selectedDivision, setSelectedDivision] = useState<string>("all");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");

  const [donors, setDonors] = useState<DonorCardData[]>([]);
  const [requests, setRequests] = useState<RequestCardData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [revealedContacts, setRevealedContacts] = useState<Record<string, string>>({});
  const [revealingId, setRevealingId] = useState<string | null>(null);
  const [privacyError, setPrivacyError] = useState<string | null>(null);

  const bloodGroups: BloodGroup[] = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  useEffect(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const tabParam = searchParams.get("tab");
      if (tabParam === "requests" || tabParam === "cases") {
        setActiveTab("requests");
      } else if (tabParam === "donors") {
        setActiveTab("donors");
      }

      const bloodParam = searchParams.get("bloodGroup");
      if (bloodParam) setSelectedBlood(bloodParam.replace(" ", "+"));

      const divParam = searchParams.get("division");
      if (divParam) setSelectedDivision(divParam);

      const distParam = searchParams.get("district");
      if (distParam) setSelectedDistrict(distParam);
    } catch {}
  }, []);

  const filteredDistricts =
    selectedDivision === "all"
      ? DISTRICTS
      : DISTRICTS.filter((d) => d.division.toLowerCase() === selectedDivision.toLowerCase());

  const fetchResults = useCallback(async () => {
    setLoading(true);
    setPrivacyError(null);
    try {
      const params = new URLSearchParams();
      if (selectedBlood !== "all") params.set("bloodGroup", selectedBlood);
      if (selectedDivision !== "all") params.set("division", selectedDivision);
      if (selectedDistrict !== "all") params.set("district", selectedDistrict);

      if (activeTab === "donors") {
        const res = await fetch(`/api/donors/search?${params.toString()}`);
        const data = await res.json();
        setDonors(data.donors || []);
        setCursor(data.nextCursor || null);
        setHasMore(Boolean(data.hasMore));
      } else {
        const res = await fetch(`/api/requests/search?${params.toString()}`);
        const data = await res.json();
        setRequests(data.requests || []);
        setCursor(data.nextCursor || null);
        setHasMore(Boolean(data.hasMore));
      }
    } catch {
      // Handle gracefully
    } finally {
      setLoading(false);
    }
  }, [activeTab, selectedBlood, selectedDivision, selectedDistrict]);

  const handleLoadMore = async () => {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const endpoint = activeTab === "donors" ? "/api/donors/search" : "/api/requests/search";
      const params = new URLSearchParams();
      if (selectedBlood !== "all") params.set("bloodGroup", selectedBlood);
      if (selectedDivision !== "all") params.set("division", selectedDivision);
      if (selectedDistrict !== "all") params.set("district", selectedDistrict);
      params.set("cursor", cursor);

      const res = await fetch(`${endpoint}?${params.toString()}`);
      const data = await res.json();
      if (activeTab === "donors") {
        setDonors((prev) => [...prev, ...(data.donors || [])]);
      } else {
        setRequests((prev) => [...prev, ...(data.requests || [])]);
      }
      setCursor(data.nextCursor || null);
      setHasMore(Boolean(data.hasMore));
    } catch (e) {
      console.error("Load more error:", e);
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const handleRevealContact = async (donorId: string) => {
    setRevealingId(donorId);
    setPrivacyError(null);
    try {
      const res = await fetch(`/api/donors/${donorId}/contact`);
      const data = await res.json();

      if (data.phone) {
        setRevealedContacts((prev) => ({ ...prev, [donorId]: data.phone }));
      } else if (data.requiresLogin) {
        setPrivacyError(
          language === "bn"
            ? "যোগাযোগ নম্বর দেখতে অনুগ্রহ করে লগইন করুন।"
            : "Please sign in to view donor contact details."
        );
      } else if (data.error) {
        setPrivacyError(data.error);
      }
    } catch {
      setPrivacyError(
        language === "bn" ? "যোগাযোগ দেখতে সমস্যা হয়েছে।" : "Failed to load contact."
      );
    } finally {
      setRevealingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Architectural Underline Tab Switcher */}
      <div
        role="tablist"
        aria-label={language === "bn" ? "খোঁজার ধরন" : "Search Directory Type"}
        className="flex items-center gap-2 border-b border-[var(--border-subtle)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "donors"}
          onClick={() => setActiveTab("donors")}
          className={`min-h-[46px] px-4 sm:px-6 py-2.5 text-sm sm:text-base font-bold border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === "donors"
              ? "border-[#c8102e] text-[#c8102e] dark:border-[#fb7185] dark:text-[#fb7185]"
              : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          <Droplet size={16} aria-hidden="true" />
          <span>{language === "bn" ? "প্রস্তুত রক্তদাতা খুঁজুন" : "Available Donors"}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "requests"}
          onClick={() => setActiveTab("requests")}
          className={`min-h-[46px] px-4 sm:px-6 py-2.5 text-sm sm:text-base font-bold border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === "requests"
              ? "border-[#c8102e] text-[#c8102e] dark:border-[#fb7185] dark:text-[#fb7185]"
              : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          <AlertCircle size={16} aria-hidden="true" />
          <span>{language === "bn" ? "জরুরী রক্তের আবেদনসমূহ" : "Emergency Transfusions"}</span>
        </button>
      </div>

      {/* Filter Console */}
      <div className="p-4 sm:p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="search-blood-group"
              className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
            >
              {language === "bn" ? "রক্তের গ্রুপ" : "Blood Group"}
            </label>
            <select
              id="search-blood-group"
              value={selectedBlood}
              onChange={(e) => setSelectedBlood(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] text-sm font-bold text-[var(--text-primary)] focus:border-[#c8102e] outline-none cursor-pointer"
            >
              <option value="all">{language === "bn" ? "সকল রক্তের গ্রুপ" : "All Blood Groups"}</option>
              {bloodGroups.map((bg) => (
                <option key={bg} value={bg}>
                  {bg} {language === "bn" ? `(${translateBloodGroup(bg)})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="search-division"
              className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
            >
              {language === "bn" ? "বিভাগ" : "Division"}
            </label>
            <select
              id="search-division"
              value={selectedDivision}
              onChange={(e) => {
                setSelectedDivision(e.target.value);
                setSelectedDistrict("all");
              }}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] text-sm font-bold text-[var(--text-primary)] focus:border-[#c8102e] outline-none cursor-pointer"
            >
              <option value="all">{language === "bn" ? "সকল বিভাগ" : "All Divisions"}</option>
              {DIVISIONS.map((div) => (
                <option key={div.id} value={div.nameEn}>
                  {language === "bn" ? div.nameBn : div.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="search-district"
              className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
            >
              {language === "bn" ? "জেলা" : "District"}
            </label>
            <select
              id="search-district"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] text-sm font-bold text-[var(--text-primary)] focus:border-[#c8102e] outline-none cursor-pointer"
            >
              <option value="all">{language === "bn" ? "সকল জেলা" : "All Districts"}</option>
              {filteredDistricts.map((dst) => (
                <option key={dst.id} value={dst.nameEn}>
                  {language === "bn" ? dst.nameBn : dst.nameEn}
                </option>
              ))}
            </select>
          </div>
        </div>

        {privacyError && (
          <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[#92400e] dark:text-[#fde68a] text-xs sm:text-sm font-semibold flex items-center gap-2">
            <Lock size={16} className="shrink-0" aria-hidden="true" />
            <span>{privacyError}</span>
          </div>
        )}
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="py-16 text-center">
          <div className="w-10 h-10 border-3 border-[#c8102e] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-bold text-[var(--text-muted)]">
            {language === "bn" ? "রেকর্ড লোড হচ্ছে..." : "Loading records..."}
          </p>
        </div>
      ) : activeTab === "donors" ? (
        donors.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {donors.map((donor) => {
              const isRevealed = Boolean(revealedContacts[donor._id]);
              return (
                <article
                  key={donor._id}
                  className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="badge-blood text-base px-3 py-1.5 tabular-nums shrink-0">
                          {donor.bloodGroup}
                        </span>
                        <div>
                          <h3 className="text-base font-bold text-[var(--text-primary)] leading-snug">
                            {donor.name}
                          </h3>
                          <div className="flex items-center gap-1 text-xs text-[var(--text-muted)] mt-0.5">
                            <MapPin size={13} className="text-[#c8102e] dark:text-[#fb7185] shrink-0" aria-hidden="true" />
                            <span>
                              {donor.district}, {donor.upazila}
                            </span>
                          </div>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#047857] dark:text-[#34d399] shrink-0">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span>{language === "bn" ? "প্রস্তুত" : "Ready"}</span>
                      </span>
                    </div>

                    <div className="pt-3 border-t border-[var(--border-subtle)] text-xs sm:text-sm flex items-center justify-between">
                      <span className="text-[var(--text-muted)] font-medium">
                        {language === "bn" ? "মোট রক্তদান:" : "Total Donations:"}
                      </span>
                      <span className="font-bold text-[var(--text-primary)] tabular-nums">
                        <span className="font-mono">{donor.totalDonations}</span> {language === "bn" ? "বার" : "times"}
                      </span>
                    </div>
                  </div>

                  <div>
                    {isRevealed ? (
                      <a
                        href={`tel:${revealedContacts[donor._id]}`}
                        className="w-full min-h-[44px] py-2.5 px-4 rounded-lg bg-[#047857] hover:bg-[#065f46] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                      >
                        <Phone size={15} aria-hidden="true" />
                        <span className="font-mono">{revealedContacts[donor._id]}</span>
                        <span>({language === "bn" ? "কল করুন" : "Call Now"})</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRevealContact(donor._id)}
                        disabled={revealingId === donor._id}
                        className="w-full min-h-[44px] py-2.5 px-4 rounded-lg border border-[#c8102e]/35 hover:border-[#c8102e] bg-[#c8102e]/5 hover:bg-[#c8102e]/10 text-[#c8102e] dark:text-[#fb7185] font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        <Phone size={14} aria-hidden="true" />
                        <span>
                          {revealingId === donor._id
                            ? language === "bn"
                              ? "যাচাই হচ্ছে..."
                              : "Verifying Access..."
                            : `${donor.maskedPhone} · ${language === "bn" ? "নম্বর দেখুন" : "View Contact"}`}
                        </span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="py-14 text-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8">
            <Droplet size={36} className="text-[#c8102e]/40 mx-auto mb-3" aria-hidden="true" />
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1">
              {language === "bn" ? "কোন রক্তদাতা পাওয়া যায়নি" : "No Donors Found"}
            </h3>
            <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto">
              {language === "bn"
                ? "নির্বাচিত রক্তের গ্রুপ বা জেলার জন্য কোনো সক্রিয় রক্তদাতা পাওয়া যায়নি। ফিল্টার পরিবর্তন করে পুনরায় চেষ্টা করুন।"
                : "No matching active donors found for the selected criteria. Try adjusting the filters."}
            </p>
          </div>
        )
      ) : requests.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {requests.map((req) => (
            <SearchRequestCard key={req._id} req={req} language={language} />
          ))}
        </div>
      ) : (
        <div className="py-14 text-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8">
          <AlertCircle size={36} className="text-[#c8102e]/40 mx-auto mb-3" aria-hidden="true" />
          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1">
            {language === "bn" ? "কোন জরুরী আবেদন পাওয়া যায়নি" : "No Emergency Requests Found"}
          </h3>
          <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto">
            {language === "bn"
              ? "বর্তমানে এই ফিল্টারে কোনো সক্রিয় জরুরী আবেদন নেই।"
              : "There are currently no matching emergency cases matching your filter."}
          </p>
        </div>
      )}

      {hasMore && !loading && (
        <div className="pt-4 text-center">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="min-h-[44px] px-6 py-2.5 rounded-lg border border-[var(--border-strong)] hover:border-[#c8102e] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-primary)] hover:text-[#c8102e] dark:hover:text-[#fb7185] transition-colors disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
          >
            {loadingMore ? (
              <>
                <div className="w-4 h-4 border-2 border-[#c8102e] border-t-transparent rounded-full animate-spin" />
                <span>{language === "bn" ? "লোড হচ্ছে..." : "Loading more..."}</span>
              </>
            ) : (
              <span>{language === "bn" ? "আরও দেখুন" : "Load More"}</span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
