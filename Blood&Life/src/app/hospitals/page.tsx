"use client";

import React, { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { EmergencyFooter } from "@/components/home/EmergencyFooter";
import { SosBroadcastModal } from "@/components/requests/SosBroadcastModal";
import { ClinicalDialog, ClinicalDialogClose } from "@/components/ui/ClinicalDialog";
import { useLanguage } from "@/lib/i18n/context";
import {
  Building2,
  Calendar,
  Clock,
  Heart,
  Search,
  Filter,
  ShieldCheck,
  AlertTriangle,
  Phone,
  MapPin,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Users,
  Activity,
  ArrowRight,
  Sparkles,
  ExternalLink,
  Flame,
  Navigation,
  MessageCircle,
  X,
} from "lucide-react";
import Link from "next/link";
import { DISTRICTS } from "@/lib/geo/bangladeshData";

interface ScheduledPatient {
  id: string;
  patientCode: string;
  patientName: string;
  hospital: string;
  department: string;
  district: string;
  division: string;
  bloodGroup: string;
  bloodComponent: string;
  unitsNeeded: number;
  pledgedUnits: number;
  urgency: "critical" | "urgent" | "standard";
  scheduledDate: string;
  scheduledTime: string;
  medicalReason: string;
  requesterPhone: string;
  isVerifiedGenuine: boolean;
  createdAt: string;
}

interface HospitalSummary {
  hospitalName: string;
  district: string;
  division: string;
  totalPatients: number;
  totalUnits: number;
  bloodBreakdown: Record<string, number>;
  criticalCount: number;
  patients: ScheduledPatient[];
}

interface HospitalStats {
  totalSurgeries: number;
  totalUnitsNeeded: number;
  totalPledgedUnits: number;
  criticalCases: number;
  activeHospitals: number;
}

const BLOOD_GROUPS = ["all", "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const BLOOD_COMPONENTS = [
  { id: "all", labelEn: "All Types", labelBn: "সব উপাদান" },
  { id: "Whole Blood", labelEn: "Whole Blood", labelBn: "হোল ব্লাড" },
  { id: "PRBC", labelEn: "PRBC (Red Cells)", labelBn: "পিআরবিসি" },
  { id: "Platelets", labelEn: "Platelets (SDP/RDP)", labelBn: "প্লাটিলেট" },
  { id: "Plasma", labelEn: "Plasma / FFP", labelBn: "প্লাজমা" },
];

export default function HospitalDemandBoardPage() {
  const { language } = useLanguage();
  const [viewMode, setViewMode] = useState<"patients" | "hospitals" | "inventory">("patients");
  const [inventories, setInventories] = useState<any[]>([]);
  const [loadingInventory, setLoadingInventory] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("all");
  const [selectedBloodGroup, setSelectedBloodGroup] = useState("all");
  const [selectedUrgency, setSelectedUrgency] = useState("all");
  const [selectedComponent, setSelectedComponent] = useState("all");

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<HospitalStats>({
    totalSurgeries: 0,
    totalUnitsNeeded: 0,
    totalPledgedUnits: 0,
    criticalCases: 0,
    activeHospitals: 0,
  });
  const [hospitals, setHospitals] = useState<HospitalSummary[]>([]);
  const [patients, setPatients] = useState<ScheduledPatient[]>([]);
  const [revealedPhones, setRevealedPhones] = useState<Record<string, boolean>>({});
  const [expandedHospitals, setExpandedHospitals] = useState<Record<string, boolean>>({});

  // Pledge Modal state
  const [pledgeTarget, setPledgeTarget] = useState<ScheduledPatient | null>(null);
  const [pledging, setPledging] = useState(false);
  const [pledgeSuccess, setPledgeSuccess] = useState<string | null>(null);
  const [pledgeError, setPledgeError] = useState<string | null>(null);
  const [isSosOpen, setIsSosOpen] = useState(false);

  // Fetch hospital data from API
  const fetchHospitalDemand = async (overrideSearch?: string) => {
    try {
      setLoading(true);
      const querySearch = overrideSearch !== undefined ? overrideSearch : searchTerm;
      const params = new URLSearchParams();
      if (querySearch.trim()) params.set("hospital", querySearch.trim());
      if (selectedDistrict !== "all") params.set("district", selectedDistrict);
      if (selectedBloodGroup !== "all") params.set("bloodGroup", selectedBloodGroup);
      if (selectedUrgency !== "all") params.set("urgency", selectedUrgency);
      if (selectedComponent !== "all") params.set("bloodComponent", selectedComponent);

      const res = await fetch(`/api/hospitals/demand?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setStats(data.stats);
        setHospitals(data.hospitals);
        setPatients(data.patients);
      }
    } catch (err) {
      console.error("Error loading hospital board:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHospitalDemand();
  }, [selectedDistrict, selectedBloodGroup, selectedUrgency, selectedComponent]);

  useEffect(() => {
    if (viewMode === "inventory") {
      setLoadingInventory(true);
      const params = new URLSearchParams();
      if (selectedDistrict !== "all") params.set("district", selectedDistrict);
      if (searchTerm.trim()) params.set("hospitalName", searchTerm.trim());
      fetch(`/api/hospitals/inventory?${params.toString()}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.inventories) setInventories(d.inventories);
        })
        .catch(() => {})
        .finally(() => setLoadingInventory(false));
    }
  }, [viewMode, selectedDistrict]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchHospitalDemand();
  };

  const togglePhone = (patientId: string) => {
    setRevealedPhones((prev) => ({
      ...prev,
      [patientId]: !prev[patientId],
    }));
  };

  const toggleHospitalExpand = (hospitalName: string) => {
    setExpandedHospitals((prev) => ({
      ...prev,
      [hospitalName]: !prev[hospitalName],
    }));
  };

  // Handle Blood Pledge
  const handleConfirmPledge = async () => {
    if (!pledgeTarget) return;
    try {
      setPledging(true);
      setPledgeError(null);

      const res = await fetch(`/api/requests/${pledgeTarget.id}/pledge`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPledgeSuccess(
          language === "bn"
            ? `ধন্যবাদ! আপনি ${pledgeTarget.hospital}-এর ${pledgeTarget.patientCode} রোগীর জন্য ১ ব্যাগ রক্তদানের প্রতিশ্রুতি দিয়েছেন। রোগী পরিবারকে বার্তা পাঠানো হয়েছে।`
            : `Pledge confirmed! You have committed 1 unit of blood for patient ${pledgeTarget.patientCode} at ${pledgeTarget.hospital}. Attendants notified.`
        );
        // Optimistically increment pledged count across patients, hospitals, and stats
        setPatients((prev) =>
          prev.map((p) =>
            p.id === pledgeTarget.id
              ? { ...p, pledgedUnits: Math.min(p.unitsNeeded, p.pledgedUnits + 1) }
              : p
          )
        );
        setHospitals((prev) =>
          prev.map((h) => ({
            ...h,
            patients: h.patients.map((p) =>
              p.id === pledgeTarget.id
                ? { ...p, pledgedUnits: Math.min(p.unitsNeeded, p.pledgedUnits + 1) }
                : p
            ),
          }))
        );
        setStats((prev) => ({
          ...prev,
          totalPledgedUnits: Math.min(prev.totalUnitsNeeded, prev.totalPledgedUnits + 1),
        }));

        setTimeout(() => {
          setPledgeTarget(null);
          setPledgeSuccess(null);
        }, 3500);
      } else {
        setPledgeError(data.error || "Pledge failed. Please log in or check cooldown.");
      }
    } catch (err) {
      console.error(err);
      setPledgeError("Network connection failed. Please try again.");
    } finally {
      setPledging(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-primary)] transition-colors">
      <Navbar onOpenSos={() => setIsSosOpen(true)} />

      <main className="flex-1 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Top Clinical Editorial Demand Header */}
        <div className="space-y-6 pb-8 border-b border-[var(--border-subtle)]">
          <div className="space-y-2.5 max-w-3xl">
            <div className="editorial-rule-crimson" aria-hidden="true" />
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight leading-tight">
              {language === "bn" ? (
                <>
                  হাসপাতালভিত্তিক <span className="text-[#c8102e] dark:text-[#fb7185]">রোগীর রক্ত ও অপারেশন</span> শিডিউল
                </>
              ) : (
                <>
                  Hospital-Wise <span className="text-[#c8102e] dark:text-[#fb7185]">Surgery & Patient Blood</span> Schedules
                </>
              )}
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {language === "bn"
                ? "বাংলাদেশের শীর্ষ মেডিকেল কলেজ ও বিশেষায়িত হাসপাতালগুলোতে আইসিইউ, কার্ডিয়াক বাইপাস ও জরুরী সার্জারির জন্য কোন গ্রুপের কত ব্যাগ রক্ত কখন প্রয়োজন—তার সরাসরি লাইভ ট্র্যাকার।"
                : "Real-time surgery schedules, ICU transfusions, and clinical blood requirements across leading tertiary hospitals in Bangladesh."}
            </p>
          </div>

          {/* Crisp 4-Column Tabular Metrics Ledger */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="grid grid-cols-2 sm:grid-cols-4 [&>*]:border-r [&>*]:border-b [&>*]:border-[var(--border-subtle)] -mr-[1px] -mb-[1px]">
              <div className="p-4 sm:p-5">
                <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                  <Flame size={13} className="text-[#c8102e] dark:text-[#fb7185]" aria-hidden="true" />
                  <span>{language === "bn" ? "ক্রিটিক্যাল সার্জারি" : "Critical Surgeries"}</span>
                </span>
                <span className="font-mono text-2xl sm:text-3xl font-bold text-[#c8102e] dark:text-[#fb7185] mt-1 block tabular-nums">
                  {stats.criticalCases}
                </span>
              </div>

              <div className="p-4 sm:p-5">
                <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                  <Heart size={13} className="text-[#c8102e] dark:text-[#fb7185]" aria-hidden="true" />
                  <span>{language === "bn" ? "মোট রক্তের ব্যাগ" : "Total Units Needed"}</span>
                </span>
                <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mt-1 block tabular-nums">
                  {stats.totalUnitsNeeded}
                </span>
              </div>

              <div className="p-4 sm:p-5">
                <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                  <Building2 size={13} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <span>{language === "bn" ? "সক্রিয় হাসপাতাল" : "Active Hospitals"}</span>
                </span>
                <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mt-1 block tabular-nums">
                  {stats.activeHospitals}
                </span>
              </div>

              <div className="p-4 sm:p-5">
                <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-[#047857] dark:text-[#34d399]" aria-hidden="true" />
                  <span>{language === "bn" ? "নিশ্চিত অঙ্গীকার" : "Units Pledged"}</span>
                </span>
                <span className="font-mono text-2xl sm:text-3xl font-bold text-[#047857] dark:text-[#34d399] mt-1 block tabular-nums">
                  {stats.totalPledgedUnits} / {stats.totalUnitsNeeded}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Console */}
        <div className="rounded-xl bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4 border border-[var(--border-subtle)]">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            {/* Search Input */}
            <form onSubmit={handleSearchSubmit} className="w-full lg:w-96 relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={
                  language === "bn"
                    ? "হাসপাতালের নাম লিখুন (যেমন: ঢাকা মেডিকেল, BSMMU)..."
                    : "Search by hospital name (e.g. DMCH, NICVD)..."
                }
                className="w-full min-h-[44px] pl-10 pr-24 py-2 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] outline-none focus:border-[#c8102e] transition-colors"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    fetchHospitalDemand("");
                  }}
                  className="absolute right-20 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-muted)] hover:text-[#c8102e] transition-colors"
                  title={language === "bn" ? "মুছে ফেলুন" : "Clear search"}
                >
                  <X size={15} />
                </button>
              )}
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-md bg-[#c8102e] hover:bg-[#a60d26] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {language === "bn" ? "খুঁজুন" : "Search"}
              </button>
            </form>

            {/* View Mode Switcher */}
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] self-start lg:self-auto shrink-0 overflow-x-auto max-w-full">
              <button
                onClick={() => setViewMode("patients")}
                className={`min-h-[38px] px-3 py-1.5 rounded-md text-xs sm:text-sm font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  viewMode === "patients"
                    ? "bg-[#c8102e] text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Calendar size={14} aria-hidden="true" />
                <span>{language === "bn" ? "রোগীর শিডিউল" : "Patient Schedule"}</span>
              </button>
              <button
                onClick={() => setViewMode("hospitals")}
                className={`min-h-[38px] px-3 py-1.5 rounded-md text-xs sm:text-sm font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  viewMode === "hospitals"
                    ? "bg-[#c8102e] text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Building2 size={14} aria-hidden="true" />
                <span>{language === "bn" ? "হাসপাতালভিত্তিক" : "By Hospital"}</span>
              </button>
              <button
                onClick={() => setViewMode("inventory")}
                className={`min-h-[38px] px-3 py-1.5 rounded-md text-xs sm:text-sm font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  viewMode === "inventory"
                    ? "bg-[#c8102e] text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Activity size={14} aria-hidden="true" />
                <span>{language === "bn" ? "ব্লাড ব্যাংক স্টক" : "Blood Stock"}</span>
              </button>
            </div>
          </div>

          {/* Secondary Quick Filters: District, Blood Group, Urgency */}
          <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-3 text-xs sm:text-sm">
            {/* District Dropdown */}
            <div className="flex items-center gap-1.5">
              <MapPin size={14} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="min-h-[38px] py-1.5 px-3 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs sm:text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[#c8102e] max-w-[170px] sm:max-w-none truncate"
              >
                <option value="all">
                  {language === "bn" ? "সকল জেলা (৬৪ জেলা)" : "All Districts (64)"}
                </option>
                {DISTRICTS.map((d) => (
                  <option key={d.id} value={d.nameEn}>
                    {language === "bn" ? `${d.nameBn} (${d.nameEn})` : d.nameEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Urgency Filter */}
            <div className="flex items-center gap-1.5">
              <Filter size={14} className="text-[#b45309] dark:text-[#fbbf24]" aria-hidden="true" />
              <select
                value={selectedUrgency}
                onChange={(e) => setSelectedUrgency(e.target.value)}
                className="min-h-[38px] py-1.5 px-3 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs sm:text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[#c8102e]"
              >
                <option value="all">{language === "bn" ? "সকল জরুরী স্তর" : "All Urgency"}</option>
                <option value="critical">{language === "bn" ? "আশঙ্কাজনক (Critical)" : "Critical"}</option>
                <option value="urgent">{language === "bn" ? "অতি জরুরী (Urgent)" : "Urgent"}</option>
                <option value="standard">{language === "bn" ? "সাধারণ (Scheduled)" : "Standard"}</option>
              </select>
            </div>

            {/* Blood Group Chips */}
            <div className="flex items-center gap-1.5 ml-auto overflow-x-auto py-1 max-w-full">
              {BLOOD_GROUPS.map((bg) => (
                <button
                  key={bg}
                  onClick={() => setSelectedBloodGroup(bg)}
                  className={`min-h-[36px] px-3 py-1 rounded-md font-mono text-xs font-bold transition-colors shrink-0 cursor-pointer ${
                    selectedBloodGroup === bg
                      ? "bg-[#c8102e] text-white"
                      : "bg-[var(--bg-main)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[#c8102e]/50"
                  }`}
                >
                  {bg === "all" ? (language === "bn" ? "সব গ্রুপ" : "All") : bg}
                </button>
              ))}
            </div>

            {/* Blood Component Chips */}
            <div className="w-full flex items-center gap-2 pt-3 border-t border-[var(--border-subtle)] overflow-x-auto py-1">
              <span className="text-xs text-[var(--text-muted)] font-bold shrink-0">
                {language === "bn" ? "রক্তের উপাদান:" : "Component:"}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {BLOOD_COMPONENTS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedComponent(c.id)}
                    className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-bold transition-colors shrink-0 cursor-pointer ${
                      selectedComponent === c.id
                        ? "bg-[#c8102e] text-white"
                        : "bg-[var(--bg-main)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[#c8102e]/50"
                    }`}
                  >
                    {language === "bn" ? c.labelBn : c.labelEn}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Content View: Patient Schedules vs Hospital Summaries */}
        {loading ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-16 text-center text-sm text-[var(--text-muted)] space-y-2.5">
            <Building2 size={32} className="mx-auto text-[var(--color-brand-red)]/60" />
            <p>{language === "bn" ? "হাসপাতালের লাইভ তথ্য প্রস্তুত হচ্ছে..." : "Loading hospital schedules..."}</p>
          </div>
        ) : viewMode === "patients" ? (
          /* Patient Schedule View */
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {language === "bn"
                  ? `নির্ধারিত অপারেশন ও ট্রান্সফিউশন রোগীর তালিকা (${patients.length})`
                  : `Scheduled Patient Transfusions (${patients.length})`}
              </h2>
              <span className="text-xs text-[var(--text-muted)] font-mono">
                {language === "bn" ? "সরাসরি হাসপাতাল সমন্বয়" : "Direct Hospital Coordination"}
              </span>
            </div>

            {patients.length === 0 ? (
              <div className="card-clinical p-12 text-center max-w-md mx-auto space-y-3">
                <CheckCircle2 size={40} className="text-emerald-500 mx-auto" />
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {language === "bn" ? "কোনো রোগী অপেক্ষমান নেই!" : "No Patients Waiting"}
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  {language === "bn"
                    ? "আপনার নির্বাচিত ফিল্টারে এই মুহূর্তে কোনো অমীমাংসিত অপারেশন বা রক্তের আবেদন নেই।"
                    : "No pending surgical requisitions match the selected filters."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {patients.map((p) => {
                  const percentPledged = Math.min(100, Math.round((p.pledgedUnits / p.unitsNeeded) * 100));
                  const isCritical = p.urgency === "critical";

                  return (
                    <div
                      key={p.id}
                      className={`card-clinical p-5 space-y-4 border transition-all ${
                        isCritical
                          ? "border-red-500/40 hover:border-red-500 shadow-sm ring-1 ring-red-500/20"
                          : "border-[var(--border-subtle)] hover:border-red-500/40"
                      }`}
                    >
                      {/* Top Header: Patient Code, Blood Group, Urgency */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-[var(--bg-main)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                              {p.patientCode}
                            </span>
                            {p.isVerifiedGenuine && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#047857] dark:text-[#34d399]">
                                <ShieldCheck size={13} aria-hidden="true" />
                                <span>{language === "bn" ? "ভেরিফাইড রোগী" : "Verified Genuine"}</span>
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-bold text-[var(--text-primary)]">
                            {p.department}
                          </h3>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="badge-blood text-sm font-bold px-2.5 py-1 tabular-nums">
                            {p.bloodGroup}
                          </span>
                          <span className="block text-xs font-bold text-[#c8102e] dark:text-[#fb7185] mt-1">
                            {p.bloodComponent}
                          </span>
                        </div>
                      </div>

                      {/* Hospital & Department */}
                      <div className="pt-3 border-t border-[var(--border-subtle)] text-xs sm:text-sm space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-[var(--text-primary)] font-bold min-w-0">
                            <Building2 size={14} className="text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                            <span className="truncate">{p.hospital}</span>
                          </div>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              `${p.hospital}, ${p.district}, Bangladesh`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-500/10 text-blue-700 dark:text-blue-300 hover:bg-blue-500/20 text-xs font-bold shrink-0 transition-colors"
                            title={language === "bn" ? "গুগল ম্যাপে দিকনির্দেশনা দেখুন" : "Get Google Maps Directions"}
                          >
                            <Navigation size={11} aria-hidden="true" />
                            <span>{language === "bn" ? "দিকনির্দেশনা" : "Map"}</span>
                          </a>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs text-[var(--text-secondary)] pt-1">
                          <div className="flex items-center gap-1.5">
                            <Calendar size={12} className="text-[#c8102e] dark:text-[#fb7185]" aria-hidden="true" />
                            <span className="font-mono">{p.scheduledDate}</span>
                          </div>
                          <div className="flex items-center gap-1.5 font-mono font-bold text-[#c8102e] dark:text-[#fb7185]">
                            <Clock size={12} aria-hidden="true" />
                            <span>{p.scheduledTime}</span>
                          </div>
                        </div>

                        <p className="text-xs sm:text-sm text-[var(--text-secondary)] italic leading-snug">
                          &ldquo;{p.medicalReason}&rdquo;
                        </p>
                      </div>

                      {/* Units Progress Bar */}
                      <div className="space-y-1.5 text-xs sm:text-sm">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[var(--text-muted)] font-medium">
                            {language === "bn" ? "রক্তের সংগ্রহ অগ্রগতি:" : "Blood Target:"}
                          </span>
                          <span className="font-bold text-[var(--text-primary)] tabular-nums">
                            <span className="font-mono">{p.pledgedUnits} / {p.unitsNeeded}</span> {language === "bn" ? "ব্যাগ" : "Units"}
                            {percentPledged === 100 && (
                              <span className="text-[#047857] dark:text-[#34d399] ml-1.5 font-bold">✓</span>
                            )}
                          </span>
                        </div>

                        <div className="w-full h-2 rounded-full bg-[var(--bg-main)] overflow-hidden border border-[var(--border-subtle)]">
                          <div
                            className={`h-full transition-all duration-300 ${
                              percentPledged === 100
                                ? "bg-emerald-500"
                                : isCritical
                                ? "bg-red-600"
                                : "bg-amber-500"
                            }`}
                            style={{ width: `${percentPledged}%` }}
                          />
                        </div>
                      </div>

                      {/* Action Buttons: Phone Reveal & Pledge */}
                      <div className="flex items-center gap-2 pt-1 border-t border-[var(--border-subtle)]">
                        {/* Phone Reveal / Instant Call & WhatsApp */}
                        {revealedPhones[p.id] ? (
                          <div className="flex-1 flex items-center gap-1.5">
                            <a
                              href={`tel:${p.requesterPhone}`}
                              className="flex-1 py-2 px-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                              title={language === "bn" ? "সরাসরি কল করুন" : "Call Attendant"}
                            >
                              <Phone size={13} className="fill-white" />
                              <span className="font-mono">{p.requesterPhone}</span>
                            </a>
                            <a
                              href={`https://wa.me/${p.requesterPhone.replace(/[^0-9]/g, "").replace(/^0/, "880")}?text=${encodeURIComponent(
                                language === "bn"
                                  ? `আসসালামু আলাইকুম, আমি Blood&Life প্ল্যাটফর্ম থেকে ${p.hospital}-এ ${p.patientCode} রোগীর জন্য (${p.bloodGroup} ${p.bloodComponent}) রক্তদানে যোগাযোগ করছি।`
                                  : `Hello, I am contacting from Blood&Life regarding blood donation for patient ${p.patientCode} at ${p.hospital} (${p.bloodGroup} ${p.bloodComponent}).`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-w-[44px] min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center transition-colors"
                              title="WhatsApp Chat"
                            >
                              <MessageCircle size={16} />
                            </a>
                          </div>
                        ) : (
                          <button
                            onClick={() => togglePhone(p.id)}
                            className="flex-1 min-h-[44px] px-3 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-main)] text-xs sm:text-sm font-semibold text-[var(--text-primary)] flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Phone size={14} className="text-blue-500" />
                            <span>
                              {language === "bn" ? "অ্যাটেনডেন্ট ফোন নম্বর" : "Attendant Phone"}
                            </span>
                          </button>
                        )}

                        {/* Pledge Blood Button */}
                        <button
                          onClick={() => setPledgeTarget(p)}
                          className="flex-1 min-h-[44px] px-3 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Heart size={14} className="fill-white" />
                          <span>{language === "bn" ? "রক্ত দিতে চাই" : "I Will Donate"}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : viewMode === "inventory" ? (
          /* Live Blood Bank Stock View */
          <div className="space-y-4">
            {loadingInventory ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center text-sm text-[var(--text-muted)]">
                {language === "bn" ? "ব্লাড ব্যাংক স্টক লোড হচ্ছে..." : "Loading live hospital blood inventory..."}
              </div>
            ) : inventories.length === 0 ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center text-sm text-[var(--text-muted)]">
                {language === "bn" ? "এই জেলায় কোনো ব্লাড ব্যাংক স্টক তথ্য পাওয়া যায়নি।" : "No blood bank stock data found for this filter."}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {inventories.map((inv: any) => (
                  <div key={inv._id} className="rounded-xl bg-[var(--bg-surface)] p-5 space-y-4 border border-[var(--border-subtle)]">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-[var(--text-primary)] truncate">{inv.hospitalName}</h3>
                        <p className="text-xs sm:text-sm text-[var(--text-secondary)] flex items-center gap-1.5 mt-0.5">
                          <MapPin size={13} className="text-[var(--brand-primary)] shrink-0" />
                          <span>{inv.district}, {inv.division}</span>
                        </p>
                      </div>
                      <a
                        href={`tel:${inv.contactNumber}`}
                        className="min-h-[38px] px-3 rounded-lg bg-blue-500/10 text-blue-700 dark:text-blue-400 text-xs font-mono font-semibold tabular-nums inline-flex items-center gap-1.5 shrink-0"
                      >
                        <Phone size={12} />
                        <span>{inv.contactNumber}</span>
                      </a>
                    </div>
                    <div className="grid grid-cols-4 gap-2 pt-3 border-t border-[var(--border-subtle)]">
                      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => {
                        const qty = inv.inventory?.[bg] ?? 0;
                        return (
                          <div
                            key={bg}
                            className={`p-2.5 rounded-lg text-center border ${
                              qty === 0
                                ? "bg-[var(--brand-primary)]/10 border-[var(--brand-primary)]/30 text-[var(--brand-primary)]"
                                : "bg-[var(--bg-main)] border-[var(--border-subtle)] text-[var(--text-primary)]"
                            }`}
                          >
                            <span className="text-sm font-mono font-bold block">{bg}</span>
                            <span className="text-xs font-medium text-[var(--text-secondary)]">{qty} {language === "bn" ? "ব্যাগ" : "bags"}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* By Hospital Aggregated View */
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {language === "bn"
                  ? `হাসপাতালভিত্তিক রক্তের চাহিদা তালিকা (${hospitals.length})`
                  : `Hospital Demand Consoles (${hospitals.length})`}
              </h2>
            </div>

            <div className="space-y-3">
              {hospitals.map((h) => {
                const isExpanded = expandedHospitals[h.hospitalName];

                return (
                  <div
                    key={h.hospitalName}
                    className="rounded-xl bg-[var(--bg-surface)] p-4 sm:p-5 border border-[var(--border-subtle)] hover:border-[var(--brand-primary)]/35 transition-colors space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Building2 size={17} className="text-[var(--brand-primary)] shrink-0" />
                          <h3 className="text-base font-bold text-[var(--text-primary)]">
                            {h.hospitalName}
                          </h3>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              `${h.hospitalName}, ${h.district}, Bangladesh`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-700 dark:text-blue-400 hover:bg-blue-500/20 text-xs font-semibold transition-colors"
                            title={language === "bn" ? "গুগল ম্যাপে দেখুন" : "View on Google Maps"}
                          >
                            <Navigation size={11} />
                            <span className="hidden sm:inline">{language === "bn" ? "ম্যাপ" : "Map"}</span>
                          </a>
                        </div>
                        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 flex items-center gap-1.5">
                          <MapPin size={13} className="text-blue-500 shrink-0" />
                          <span>
                            {h.district}, {h.division}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {h.criticalCount > 0 && (
                          <span className="px-2.5 py-1 rounded-md bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] border border-[var(--brand-primary)]/20 text-xs font-bold flex items-center gap-1">
                            <Flame size={12} />
                            <span>
                              {h.criticalCount} {language === "bn" ? "টি জরুরি সার্জারি" : "Critical Cases"}
                            </span>
                          </span>
                        )}

                        <span className="px-3 py-1 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                          {h.totalUnits} {language === "bn" ? "ব্যাগ প্রয়োজন" : "Bags Needed"}
                        </span>

                        <button
                          onClick={() => toggleHospitalExpand(h.hospitalName)}
                          className="min-w-[40px] min-h-[40px] rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-main)] text-[var(--text-secondary)] inline-flex items-center justify-center transition-colors"
                          title="Expand Hospital Patients"
                        >
                          <ChevronDown
                            size={17}
                            className={`transition-transform duration-200 ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Blood Group Breakdown Chips */}
                    <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-[var(--border-subtle)]">
                      <span className="text-xs text-[var(--text-muted)] font-medium mr-1">
                        {language === "bn" ? "প্রয়োজনীয় গ্রুপ:" : "Required Blood:"}
                      </span>
                      {Object.entries(h.bloodBreakdown).map(([bg, count]) => (
                        <span
                          key={bg}
                          className="px-2.5 py-0.5 rounded-md bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] border border-[var(--brand-primary)]/20 text-xs font-bold"
                        >
                          {bg}: {count} {language === "bn" ? "ব্যাগ" : "units"}
                        </span>
                      ))}
                    </div>

                    {/* Expandable Patients List for this Hospital */}
                    {isExpanded && (
                      <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                          {language === "bn"
                            ? `${h.hospitalName}-এর নির্ধারিত রোগী তালিকা`
                            : `Scheduled Patients at ${h.hospitalName}`}
                        </span>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {h.patients.map((p) => (
                            <div
                              key={p.id}
                              className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-3 text-xs sm:text-sm"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="space-y-1">
                                  <span className="font-mono font-semibold text-xs px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)] inline-block">
                                    {p.patientCode}
                                  </span>
                                  <h4 className="font-bold text-[var(--text-primary)] text-sm">
                                    {p.department}
                                  </h4>
                                </div>
                                <div className="text-right shrink-0">
                                  <span className="badge-blood text-xs font-mono font-bold px-2.5 py-0.5">
                                    {p.bloodGroup}
                                  </span>
                                  <span className="block text-xs font-semibold text-[var(--brand-primary)] bg-[var(--brand-primary)]/10 px-2 py-0.5 rounded-md mt-1 border border-[var(--brand-primary)]/20">
                                    {p.bloodComponent}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                                <span className="flex items-center gap-1.5">
                                  <Calendar size={12} className="text-[var(--brand-primary)]" /> {p.scheduledDate}
                                </span>
                                <span className="flex items-center gap-1.5 font-mono font-bold text-[var(--brand-primary)]">
                                  <Clock size={12} /> {p.scheduledTime}
                                </span>
                              </div>

                              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                                {p.medicalReason}
                              </p>

                              {/* Action Buttons: Phone & Pledge */}
                              <div className="flex items-center gap-2 pt-2.5 border-t border-[var(--border-subtle)]">
                                {revealedPhones[p.id] ? (
                                  <div className="flex-1 flex items-center gap-1.5">
                                    <a
                                      href={`tel:${p.requesterPhone}`}
                                      className="flex-1 min-h-[40px] px-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                                      title={language === "bn" ? "সরাসরি কল করুন" : "Call Attendant"}
                                    >
                                      <Phone size={11} className="fill-white" />
                                      <span className="font-mono text-xs">{p.requesterPhone}</span>
                                    </a>
                                    <a
                                      href={`https://wa.me/${p.requesterPhone.replace(/[^0-9]/g, "").replace(/^0/, "880")}?text=${encodeURIComponent(
                                        language === "bn"
                                          ? `আসসালামু আলাইকুম, আমি Blood&Life প্ল্যাটফর্ম থেকে ${p.hospital}-এ ${p.patientCode} রোগীর জন্য (${p.bloodGroup} ${p.bloodComponent}) রক্তদানে যোগাযোগ করছি।`
                                          : `Hello, I am contacting from Blood&Life regarding blood donation for patient ${p.patientCode} at ${p.hospital} (${p.bloodGroup} ${p.bloodComponent}).`
                                      )}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="min-w-[40px] min-h-[40px] p-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center transition-colors"
                                      title="WhatsApp Chat"
                                    >
                                      <MessageCircle size={13} />
                                    </a>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => togglePhone(p.id)}
                                    className="flex-1 min-h-[40px] py-1.5 px-2.5 rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] flex items-center justify-center gap-1 transition-colors"
                                  >
                                    <Phone size={11} className="text-blue-500" />
                                    <span>{language === "bn" ? "ফোন নম্বর" : "Attendant Phone"}</span>
                                  </button>
                                )}

                                <button
                                  onClick={() => setPledgeTarget(p)}
                                  className="min-h-[40px] py-1.5 px-3 rounded-lg bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-semibold flex items-center gap-1 shadow-xs transition-colors"
                                >
                                  <Heart size={11} className="fill-white" />
                                  <span>{language === "bn" ? "রক্ত দিন" : "Pledge"}</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Pledge Modal */}
        <ClinicalDialog
          isOpen={Boolean(pledgeTarget)}
          onClose={() => {
            if (!pledging) setPledgeTarget(null);
          }}
          size="lg"
          ariaLabelledBy="pledge-modal-title"
          panelClassName="p-5 sm:p-6 space-y-5"
        >
          {pledgeTarget && (
            <>
              <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary)]/10 text-[var(--color-brand-red)] border border-[var(--brand-primary)]/20 flex items-center justify-center shrink-0">
                    <Heart size={20} className="fill-current" />
                  </div>
                  <div className="min-w-0">
                    <h3 id="pledge-modal-title" className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                      {language === "bn" ? "রক্তদানের সরাসরি অঙ্গীকার" : "Hospital Blood Pledge"}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] truncate">
                      {pledgeTarget.patientCode} • {pledgeTarget.hospital}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="badge-blood text-sm font-mono font-bold px-2.5 py-1">
                    {pledgeTarget.bloodGroup}
                  </span>
                  <ClinicalDialogClose
                    onClick={() => {
                      if (!pledging) setPledgeTarget(null);
                    }}
                    ariaLabel="Close pledge dialog"
                  />
                </div>
              </div>

              {pledgeSuccess ? (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs sm:text-sm font-semibold space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={18} />
                    <span>{pledgeSuccess}</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] font-normal leading-relaxed">
                    {language === "bn"
                      ? "হাসপাতালের নির্ধারিত সময়ে উপস্থিত হয়ে রোগীকে রক্তদানে সহযোগিতা করুন।"
                      : "Please arrive at the hospital transfusion ward before the scheduled surgery window."}
                  </p>
                </div>
              ) : (
                <>
                  <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs sm:text-sm space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--text-muted)]">
                        {language === "bn" ? "সার্জারি বা বিভাগ:" : "Department:"}
                      </span>
                      <span className="font-semibold text-[var(--text-primary)] text-right">
                        {pledgeTarget.department}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--text-muted)]">
                        {language === "bn" ? "রক্তের উপাদান:" : "Blood Component:"}
                      </span>
                      <span className="font-semibold text-[var(--color-brand-red)]">
                        {pledgeTarget.bloodComponent}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--text-muted)]">
                        {language === "bn" ? "নির্ধারিত তারিখ ও সময়:" : "Scheduled Time:"}
                      </span>
                      <span className="font-mono font-bold text-[var(--color-brand-red)]">
                        {pledgeTarget.scheduledDate} ({pledgeTarget.scheduledTime})
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--text-muted)]">
                        {language === "bn" ? "রোগীর কারণ:" : "Clinical Reason:"}
                      </span>
                      <span className="font-medium text-[var(--text-secondary)] max-w-xs text-right truncate">
                        {pledgeTarget.medicalReason}
                      </span>
                    </div>
                  </div>

                  {pledgeError && (
                    <div className="p-3 rounded-xl bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/25 text-[var(--color-brand-red)] text-xs sm:text-sm font-semibold flex items-center gap-2">
                      <AlertTriangle size={15} />
                      <span>{pledgeError}</span>
                    </div>
                  )}

                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-800 dark:text-amber-300 space-y-1">
                    <span className="font-bold flex items-center gap-1.5">
                      <AlertTriangle size={13} />
                      {language === "bn" ? "স্বেচ্ছাসেবী অঙ্গীকার নীতি:" : "Voluntary Donor Pledge Notice:"}
                    </span>
                    <p className="leading-relaxed">
                      {language === "bn"
                        ? "রক্তদান সম্পূর্ণ বিনামূল্যে। মধ্যস্বত্বভোগী বা কারো প্ররোচনায় কোনো অগ্রিম অর্থ লেনদেন করবেন না।"
                        : "Blood donation is strictly voluntary and zero-cost. Never transfer advance funds or deal with third-party brokers."}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setPledgeTarget(null)}
                      disabled={pledging}
                      className="min-h-[44px] px-4 rounded-xl border border-[var(--border-strong)] text-xs sm:text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-main)] transition-colors"
                    >
                      {language === "bn" ? "ফিরে যান" : "Cancel"}
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmPledge}
                      disabled={pledging}
                      className="min-h-[44px] px-5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors disabled:opacity-50"
                    >
                      <Heart size={15} className="fill-white" />
                      <span>
                        {pledging
                          ? language === "bn"
                            ? "প্রসেসিং হচ্ছে..."
                            : "Confirming..."
                          : language === "bn"
                          ? "আমি রক্তদান করব"
                          : "Confirm 1-Unit Pledge"}
                      </span>
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </ClinicalDialog>
        </div>
      </main>

      <EmergencyFooter />

      {/* SOS Modal if triggered from Navbar */}
      <SosBroadcastModal isOpen={isSosOpen} onClose={() => setIsSosOpen(false)} />
    </div>
  );
}
