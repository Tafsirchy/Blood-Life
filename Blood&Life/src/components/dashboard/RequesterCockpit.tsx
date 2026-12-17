"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/lib/i18n/context";
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  PhoneCall,
  UserCheck,
  Building2,
  MapPin,
  PlusCircle,
  ArrowRight,
  ShieldAlert,
  ShieldCheck,
  Users,
  Check,
  X as CloseIcon,
  Star,
  Award,
  MessageSquare,
  Pencil,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { ClinicalDialog, ClinicalDialogClose } from "@/components/ui/ClinicalDialog";

interface PledgedDonor {
  donorId: string;
  donorName: string;
  donorPhone?: string;
  units?: number;
  status?: string;
  timestamp?: string;
}

interface RequesterCase {
  id: string;
  patientName: string;
  bloodGroup: string;
  units: number;
  hospital: string;
  district: string;
  status: string;
  urgency: string;
  isVerifiedGenuine?: boolean;
  assignedDonorName?: string;
  assignedDonorPhone?: string;
  assignedDonorId?: string;
  recipientVerification?: {
    isVerified: boolean;
    verifiedDonorName?: string;
    verifiedAt?: string;
    rating?: number;
    feedback?: string;
  };
  pledges?: PledgedDonor[];
  createdAt: string;
}

interface RequesterCockpitProps {
  onOpenSos: () => void;
}

export function RequesterCockpit({ onOpenSos }: RequesterCockpitProps) {
  const { language } = useLanguage();
  const [cases, setCases] = useState<RequesterCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "active" | "done" | "canceled">("all");

  // Recipient Donor 1-Click Verification State
  const [verifyingCase, setVerifyingCase] = useState<RequesterCase | null>(null);
  const [selectedDonorId, setSelectedDonorId] = useState<string>("");
  const [selectedDonorName, setSelectedDonorName] = useState<string>("");
  const [selectedDonorPhone, setSelectedDonorPhone] = useState<string>("");
  const [verifyRating, setVerifyRating] = useState<number>(5);
  const [verifyFeedback, setVerifyFeedback] = useState<string>("");
  const [submittingVerify, setSubmittingVerify] = useState<boolean>(false);
  const [verifySuccessMsg, setVerifySuccessMsg] = useState<string>("");

  // Edit Request Modal State
  const [editingCase, setEditingCase] = useState<RequesterCase | null>(null);
  const [editForm, setEditForm] = useState({
    recipientName: "",
    hospital: "",
    unitsNeeded: 1,
    urgency: "urgent" as "critical" | "urgent" | "standard",
  });
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchCases = async () => {
    try {
      setLoading(true);
      const meRes = await fetch("/api/auth/me");
      const meData = await meRes.json();
      if (!meData.authenticated || !meData.user) {
        setLoading(false);
        return;
      }
      const userId = meData.user.id || meData.user._id;
      const res = await fetch(`/api/requests/search?requesterId=${userId}&status=all`);
      const data = await res.json();
      if (data.requests) {
        setCases(
          data.requests.map((r: any) => ({
            id: r._id,
            patientName: r.recipientName,
            bloodGroup: r.bloodGroup,
            units: r.unitsNeeded,
            hospital: r.hospital,
            district: r.district,
            status: r.status,
            urgency: r.urgency || "urgent",
            isVerifiedGenuine: r.isVerifiedGenuine,
            assignedDonorId: r.assignedDonorId,
            assignedDonorName: r.assignedDonorName,
            assignedDonorPhone: r.assignedDonorPhone,
            recipientVerification: r.recipientVerification,
            pledges: r.pledges || [],
            createdAt: r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            }) : "Recent",
          }))
        );
      }
    } catch (e) {
      console.error("Error fetching requester cases:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  const handleRecipientVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyingCase) return;

    try {
      setSubmittingVerify(true);
      const res = await fetch(`/api/requests/${verifyingCase.id}/recipient-verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          donorId: selectedDonorId || verifyingCase.assignedDonorId || (verifyingCase.pledges?.[0]?.donorId),
          donorName: selectedDonorName || verifyingCase.assignedDonorName || (verifyingCase.pledges?.[0]?.donorName),
          donorPhone: selectedDonorPhone || verifyingCase.assignedDonorPhone || (verifyingCase.pledges?.[0]?.donorPhone),
          rating: verifyRating,
          feedback: verifyFeedback,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setVerifySuccessMsg(data.message);
        await fetchCases();
        setTimeout(() => {
          setVerifyingCase(null);
          setVerifySuccessMsg("");
        }, 2000);
      } else {
        alert(data.error || "Failed to verify donation.");
      }
    } catch (err) {
      console.error("Verification error:", err);
      alert("Network error. Please try again.");
    } finally {
      setSubmittingVerify(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: "done" | "canceled") => {
    const isCancel = newStatus === "canceled";
    const confirmMsg = isCancel
      ? language === "bn"
        ? "আপনি কি নিশ্চিত যে এই রক্তের আবেদনটি বাতিল করতে চান?"
        : "Are you sure you want to cancel this emergency request?"
      : language === "bn"
      ? "রক্তদান সফলভাবে সম্পন্ন হয়েছে হিসেবে চিহ্নিত করতে চান?"
      : "Mark this emergency request as successfully fulfilled?";

    if (!window.confirm(confirmMsg)) return;

    try {
      const res = await fetch(`/api/requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setCases((prev) =>
          prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c))
        );
      } else {
        const err = await res.json();
        alert(err.error || "Failed to update status");
      }
    } catch (e) {
      console.error("Error updating case:", e);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCase) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/requests/${editingCase.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCases((prev) =>
          prev.map((c) =>
            c.id === editingCase.id
              ? {
                  ...c,
                  patientName: editForm.recipientName,
                  hospital: editForm.hospital,
                  units: editForm.unitsNeeded,
                  urgency: editForm.urgency,
                }
              : c
          )
        );
        setEditingCase(null);
      } else {
        alert(data.error || "Failed to update request");
      }
    } catch {
      alert("Network error while updating request.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteRequest = async (id: string) => {
    const confirmMsg =
      language === "bn"
        ? "আপনি কি স্থায়ীভাবে এই রক্তের আবেদনটি মুছে ফেলতে চান?"
        : "Permanently delete this blood request record?";
    if (!window.confirm(confirmMsg)) return;
    try {
      const res = await fetch(`/api/requests/${id}`, { method: "DELETE" });
      if (res.ok) {
        setCases((prev) => prev.filter((c) => c.id !== id));
      } else {
        const err = await res.json();
        alert(err.error || "Failed to delete request");
      }
    } catch {
      alert("Network error while deleting request.");
    }
  };

  // Filtered list
  const filteredCases = cases.filter((c) => {
    if (filter === "all") return true;
    if (filter === "active") return c.status === "pending" || c.status === "inprogress";
    if (filter === "done") return c.status === "done";
    if (filter === "canceled") return c.status === "canceled" || c.status === "expired";
    return true;
  });

  const totalCases = cases.length;
  const activeCases = cases.filter((c) => c.status === "pending" || c.status === "inprogress").length;
  const completedCases = cases.filter((c) => c.status === "done").length;

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="rounded-xl bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-[var(--border-strong)]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span className="editorial-rule-crimson" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
              {language === "bn" ? "রোগী ও গ্রহীতা ককপিট" : "Patient & Requester Cockpit"}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {language === "bn" ? "আপনার জরুরী রক্তের আবেদনের ইতিহাস" : "Your Emergency Blood Request History"}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl">
            {language === "bn"
              ? "আবেদনের অগ্রগতি, হাসপাতালের ভেরিফিকেশন এবং স্বেচ্ছাসেবী রক্তদাতাদের লাইভ স্ট্যাটাস পরিচালনা করুন।"
              : "Track live doctor verification, pledged donor dispatches, and hospital transfusion milestones."}
          </p>
        </div>

        <button
          onClick={onOpenSos}
          className="min-h-[44px] px-5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shrink-0 transition-colors"
        >
          <PlusCircle size={16} />
          <span>{language === "bn" ? "নতুন রক্তের আবেদন (SOS)" : "New SOS Broadcast"}</span>
        </button>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-3 divide-x divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="p-4 text-center">
          <span className="text-xl sm:text-2xl font-mono font-bold tabular-nums text-[var(--text-primary)] block">
            {totalCases}
          </span>
          <span className="text-xs font-medium text-[var(--text-muted)]">
            {language === "bn" ? "মোট আবেদন" : "Total Requests"}
          </span>
        </div>

        <div className="p-4 text-center bg-amber-500/5">
          <span className="text-xl sm:text-2xl font-mono font-bold tabular-nums text-amber-600 dark:text-amber-400 block">
            {activeCases}
          </span>
          <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
            {language === "bn" ? "সক্রিয় লাইভ রিক্যুয়েস্ট" : "Active Broadcasts"}
          </span>
        </div>

        <div className="p-4 text-center bg-emerald-500/5">
          <span className="text-xl sm:text-2xl font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400 block">
            {completedCases}
          </span>
          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
            {language === "bn" ? "রক্তদান সম্পন্ন" : "Fulfilled / Done"}
          </span>
        </div>
      </div>

      {/* Requests History Ledger */}
      <div className="rounded-xl bg-[var(--bg-surface)] p-5 sm:p-6 border border-[var(--border-subtle)] space-y-5">
        {/* Filter Navigation */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)]">
            <button
              onClick={() => setFilter("all")}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                filter === "all"
                  ? "bg-[var(--brand-primary)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--color-brand-red)]"
              }`}
            >
              {language === "bn" ? "সকল আবেদন" : "All"} ({totalCases})
            </button>

            <button
              onClick={() => setFilter("active")}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                filter === "active"
                  ? "bg-amber-600 text-white"
                  : "text-[var(--text-secondary)] hover:text-amber-600"
              }`}
            >
              {language === "bn" ? "সক্রিয়" : "Active"} ({activeCases})
            </button>

            <button
              onClick={() => setFilter("done")}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                filter === "done"
                  ? "bg-emerald-600 text-white"
                  : "text-[var(--text-secondary)] hover:text-emerald-600"
              }`}
            >
              {language === "bn" ? "সম্পন্ন" : "Fulfilled"} ({completedCases})
            </button>

            <button
              onClick={() => setFilter("canceled")}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                filter === "canceled"
                  ? "bg-zinc-700 text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {language === "bn" ? "বাতিলকৃত" : "Canceled"}
            </button>
          </div>

          <span className="text-xs sm:text-sm text-[var(--text-muted)] font-medium">
            {language === "bn"
              ? `প্রদর্শিত: ${filteredCases.length}টি আবেদন`
              : `Showing ${filteredCases.length} record(s)`}
          </span>
        </div>

        {/* Requests List */}
        <div className="space-y-4">
          {loading ? (
            <div className="p-8 text-center text-sm text-[var(--text-muted)]">
              Loading transfusion requests...
            </div>
          ) : filteredCases.length === 0 ? (
            <div className="p-10 text-center rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-3">
              <CheckCircle2 size={36} className="text-emerald-600 dark:text-emerald-400 mx-auto" />
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {language === "bn" ? "এই ফিল্টারে কোনো আবেদন পাওয়া যায়নি" : "No Requests in this View"}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-sm mx-auto leading-relaxed">
                {language === "bn"
                  ? "জরুরি রক্তের প্রয়োজন হলে 'নতুন রক্তের আবেদন' বাটনে ক্লিক করে হাসপাতালে ভর্তি রোগীর বিবরণ দিন।"
                  : "Submit an emergency SOS broadcast to rapidly notify matched donors near your hospital."}
              </p>
              <button
                onClick={onOpenSos}
                className="min-h-[44px] px-5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <PlusCircle size={15} />
                <span>{language === "bn" ? "নতুন রক্তের আবেদন তৈরি করুন" : "Create SOS Request"}</span>
              </button>
            </div>
          ) : (
            filteredCases.map((item) => {
              const isDone = item.status === "done";
              const isCanceled = item.status === "canceled" || item.status === "expired";
              const isActive = !isDone && !isCanceled;

              return (
                <div
                  key={item.id}
                  className={`rounded-xl bg-[var(--bg-main)] p-5 sm:p-6 border transition-colors space-y-4 ${
                    isDone
                      ? "border-emerald-500/35 bg-emerald-500/5"
                      : isCanceled
                      ? "border-[var(--border-subtle)] opacity-75"
                      : "border-[var(--border-strong)] hover:border-[var(--brand-primary)]/50"
                  }`}
                >
                  {/* Header Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
                    <div className="flex items-center gap-3">
                      <span className="badge-blood text-sm font-mono font-bold px-3 py-1.5">
                        {item.bloodGroup}
                      </span>
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                          {item.patientName} ({item.units} {language === "bn" ? "ব্যাগ প্রয়োজন" : "Units Needed"})
                        </h3>
                        <p className="text-xs text-[var(--text-muted)] flex items-center gap-2 mt-0.5">
                          <span>{item.hospital}</span>
                          <span>•</span>
                          <span>{item.district}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {item.isVerifiedGenuine && (
                        <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                          <ShieldCheck size={12} />
                          <span>{language === "bn" ? "ডাক্তার ভেরিফাইড" : "Doctor Verified"}</span>
                        </span>
                      )}

                      <span
                        className={`px-2.5 py-0.5 rounded-md text-xs font-semibold uppercase tracking-wider ${
                          isDone
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                            : isCanceled
                            ? "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400 border border-zinc-500/30"
                            : "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 animate-pulse"
                        }`}
                      >
                        {isDone
                          ? language === "bn" ? "রক্তদান সম্পন্ন" : "Completed"
                          : isCanceled
                          ? language === "bn" ? "বাতিল" : "Canceled"
                          : language === "bn" ? "লাইভ সক্রিয়" : "Live Active"}
                      </span>

                      <span className="text-xs font-mono text-[var(--text-muted)]">
                        #{item.id.slice(-6).toUpperCase()} • {item.createdAt}
                      </span>
                    </div>
                  </div>

                  {/* Pledged / Assigned Donors Information */}
                  {item.pledges && item.pledges.length > 0 && (
                    <div className="p-3 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2">
                      <div className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                        <Users size={13} className="text-red-500" />
                        <span>{language === "bn" ? "অঙ্গীকারবদ্ধ রক্তদাতাবৃন্দ:" : "Pledged Blood Donors:"}</span>
                      </div>
                      <div className="space-y-1.5">
                        {item.pledges.map((p, pIdx) => (
                          <div
                            key={pIdx}
                            className="flex items-center justify-between text-xs bg-[var(--bg-surface)] p-2 rounded-lg border border-[var(--border-subtle)]"
                          >
                            <span className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                              <UserCheck size={13} className="text-emerald-500" />
                              <span>{p.donorName}</span>
                            </span>
                            {p.donorPhone && (
                              <a
                                href={`tel:${p.donorPhone}`}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold text-xs inline-flex items-center gap-1 hover:bg-emerald-500/20"
                              >
                                <PhoneCall size={11} />
                                <span>{p.donorPhone}</span>
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <Link
                      href={`/search?tab=requests`}
                      className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                    >
                      <span>{language === "bn" ? "পাবলিক ভিউ দেখুন" : "View Live Feed"}</span>
                      <ArrowRight size={12} />
                    </Link>

                    {/* Completed Transfusion Peer Verification Section */}
                    {isDone && (
                      <div className="flex items-center gap-2">
                        {item.recipientVerification?.isVerified ? (
                          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-bold">
                            <Award size={14} className="text-emerald-500" />
                            <span>
                              {language === "bn"
                                ? `গ্রহীতা কর্তৃক রক্তদান ভেরিফাইড (${item.recipientVerification.rating || 5}★)`
                                : `Recipient Verified Voluntary Donor (${item.recipientVerification.rating || 5}★)`}
                            </span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setVerifyingCase(item);
                              const defaultPledge = item.pledges?.[0];
                              setSelectedDonorId(defaultPledge?.donorId || item.assignedDonorId || "");
                              setSelectedDonorName(defaultPledge?.donorName || item.assignedDonorName || (language === "bn" ? "স্বেচ্ছাসেবী রক্তদাতা" : "Voluntary Donor"));
                              setSelectedDonorPhone(defaultPledge?.donorPhone || item.assignedDonorPhone || "");
                              setVerifyRating(5);
                              setVerifyFeedback("");
                              setVerifySuccessMsg("");
                            }}
                            className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30 text-xs font-bold inline-flex items-center gap-1.5 transition-all shadow-xs"
                          >
                            <Star size={13} className="text-amber-500 fill-amber-500" />
                            <span>{language === "bn" ? "রক্তদাতার অবদান ভেরিফাই করুন" : "Verify Donor Recognition"}</span>
                          </button>
                        )}
                      </div>
                    )}

                    {isActive && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCase(item);
                            setEditForm({
                              recipientName: item.patientName,
                              hospital: item.hospital,
                              unitsNeeded: item.units,
                              urgency: (item.urgency as "critical" | "urgent" | "standard") || "urgent",
                            });
                          }}
                          className="px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-main)] text-xs font-bold inline-flex items-center gap-1 transition-colors"
                        >
                          <Pencil size={12} />
                          <span>{language === "bn" ? "সম্পাদনা" : "Edit"}</span>
                        </button>

                        <button
                          onClick={() => handleUpdateStatus(item.id, "done")}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-xs"
                        >
                          <Check size={13} />
                          <span>{language === "bn" ? "রক্ত পেয়েছি (সম্পন্ন)" : "Mark as Received"}</span>
                        </button>

                        <button
                          onClick={() => handleUpdateStatus(item.id, "canceled")}
                          className="px-3 py-1.5 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 text-xs font-bold inline-flex items-center gap-1 transition-colors"
                        >
                          <CloseIcon size={13} />
                          <span>{language === "bn" ? "বাতিল" : "Cancel"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteRequest(item.id)}
                          className="p-1.5 rounded-xl border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 transition-colors"
                          title={language === "bn" ? "মুছে ফেলুন" : "Delete Request"}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    )}

                    {isCanceled && (
                      <button
                        type="button"
                        onClick={() => handleDeleteRequest(item.id)}
                        className="px-3 py-1.5 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 text-xs font-bold inline-flex items-center gap-1 transition-colors"
                      >
                        <Trash2 size={12} />
                        <span>{language === "bn" ? "স্থায়ীভাবে মুছুন" : "Delete"}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* 1-Click Recipient Donor Verification Modal */}
        <ClinicalDialog
          isOpen={Boolean(verifyingCase)}
          onClose={() => setVerifyingCase(null)}
          size="md"
          ariaLabelledBy="verify-donor-modal-title"
          panelClassName="p-5 sm:p-6 space-y-4"
        >
          {verifyingCase && (
            <>
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3.5">
                <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-400">
                  <Star size={20} className="fill-amber-500 text-amber-500" />
                  <h3 id="verify-donor-modal-title" className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                    {language === "bn" ? "স্বেচ্ছাসেবী রক্তদাতা ভেরিফিকেশন" : "Voluntary Donor Verification"}
                  </h3>
                </div>
                <ClinicalDialogClose onClick={() => setVerifyingCase(null)} ariaLabel="Close donor verification dialog" />
              </div>

              {verifySuccessMsg ? (
                <div className="p-6 text-center space-y-3">
                  <CheckCircle2 size={40} className="text-emerald-600 dark:text-emerald-400 mx-auto" />
                  <h4 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                    {verifySuccessMsg}
                  </h4>
                </div>
              ) : (
                <form onSubmit={handleRecipientVerify} className="space-y-4 text-xs sm:text-sm">
                  <div className="p-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--text-secondary)]">
                        {language === "bn" ? "রক্তগ্রহীতা রোগী:" : "Recipient Patient:"} {verifyingCase.patientName}
                      </span>
                      <span className="badge-blood text-xs font-mono px-2 py-0.5 font-bold">
                        {verifyingCase.bloodGroup}
                      </span>
                    </div>

                    {verifyingCase.pledges && verifyingCase.pledges.length > 1 ? (
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5">
                          {language === "bn" ? "কোন রক্তদাতা রক্ত দিয়েছেন নির্বাচন করুন:" : "Select which donor donated:"}
                        </label>
                        <select
                          value={selectedDonorId}
                          onChange={(e) => {
                            const found = verifyingCase.pledges?.find((p) => p.donorId === e.target.value);
                            if (found) {
                              setSelectedDonorId(found.donorId);
                              setSelectedDonorName(found.donorName);
                              setSelectedDonorPhone(found.donorPhone || "");
                            }
                          }}
                          className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] font-semibold text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)]"
                        >
                          {verifyingCase.pledges.map((p, idx) => (
                            <option key={idx} value={p.donorId}>
                              {p.donorName} {p.donorPhone ? `(${p.donorPhone})` : ""}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="pt-2 text-xs sm:text-sm border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                        <span className="text-[var(--text-muted)] font-medium">
                          {language === "bn" ? "স্বেচ্ছাসেবী রক্তদাতা:" : "Voluntary Donor:"}
                        </span>
                        <span className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                          <UserCheck size={14} className="text-emerald-600 dark:text-emerald-400" />
                          <span>{selectedDonorName}</span>
                          {selectedDonorPhone && (
                            <span className="font-mono text-xs text-[var(--text-muted)]">
                              ({selectedDonorPhone})
                            </span>
                          )}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* 5-Star Rating */}
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-primary)] mb-2">
                      {language === "bn" ? "রক্তদাতার স্বেচ্ছাসেবার রেটিং দিন:" : "Rate Voluntary Donor Experience:"}
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setVerifyRating(star)}
                          aria-label={`Rate ${star} of 5 stars`}
                          className="min-w-[40px] min-h-[40px] rounded-lg inline-flex items-center justify-center hover:bg-[var(--bg-main)] transition-colors"
                        >
                          <Star
                            size={22}
                            className={
                              star <= verifyRating
                                ? "text-amber-500 fill-amber-500"
                                : "text-zinc-300 dark:text-zinc-700"
                            }
                          />
                        </button>
                      ))}
                      <span className="ml-2 font-mono font-bold text-sm text-[var(--text-primary)]">
                        {verifyRating} / 5
                      </span>
                    </div>
                  </div>

                  {/* Gratitude / Feedback message */}
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5">
                      {language === "bn" ? "রক্তদাতার প্রতি ধন্যবাদ বা মন্তব্য (ঐচ্ছিক):" : "Gratitude or Notes (Optional):"}
                    </label>
                    <textarea
                      rows={3}
                      value={verifyFeedback}
                      onChange={(e) => setVerifyFeedback(e.target.value)}
                      placeholder={
                        language === "bn"
                          ? "যেমন: উনি সঠিক সময়ে এসে বিনা মূল্যে রক্ত দিয়ে আমার রোগীর জীবন বাঁচিয়েছেন..."
                          : "e.g. Arrived on time and voluntarily donated without taking any money..."
                      }
                      className="w-full p-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] focus:outline-none focus:border-[var(--brand-primary)] text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  {/* Safety Warning */}
                  <div className="p-3 rounded-xl bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/20 text-xs text-[var(--color-brand-red)] flex items-start gap-2 leading-relaxed">
                    <ShieldAlert size={15} className="shrink-0 mt-0.5" />
                    <span>
                      {language === "bn"
                        ? "রক্তদাতা কি কোনো টাকা বা অগ্রিম বিকাশ দাবি করেছিলেন? অসদাচরণের শিকার হলে আমাদের প্রতারক প্রতিরোধ সেলে রিপোর্ট করুন।"
                        : "Did the donor ask for payment or extortion? Report them immediately on our Fraud Shield."}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <Link
                      href="/fraud-shield"
                      onClick={() => setVerifyingCase(null)}
                      className="text-xs font-semibold text-[var(--color-brand-red)] hover:underline py-2"
                    >
                      {language === "bn" ? "প্রতারণা রিপোর্ট করুন" : "Report Fraud"}
                    </Link>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setVerifyingCase(null)}
                        className="min-h-[44px] px-4 rounded-xl border border-[var(--border-strong)] text-xs sm:text-sm text-[var(--text-secondary)] font-semibold hover:bg-[var(--bg-main)] transition-colors"
                      >
                        {language === "bn" ? "বাতিল" : "Cancel"}
                      </button>
                      <button
                        type="submit"
                        disabled={submittingVerify}
                        className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 transition-colors"
                      >
                        <Check size={14} />
                        <span>
                          {submittingVerify
                            ? language === "bn" ? "ভেরিফাই হচ্ছে..." : "Verifying..."
                            : language === "bn" ? "ভেরিফিকেশন সম্পন্ন" : "Confirm Verification"}
                        </span>
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </>
          )}
        </ClinicalDialog>

        {/* Edit Request Modal */}
        <ClinicalDialog
          isOpen={Boolean(editingCase)}
          onClose={() => setEditingCase(null)}
          size="md"
          ariaLabelledBy="edit-request-modal-title"
          panelClassName="p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3.5">
            <div className="flex items-center gap-2.5 text-[var(--color-brand-red)]">
              <Pencil size={18} />
              <h3 id="edit-request-modal-title" className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                {language === "bn" ? "আবেদনের তথ্য সম্পাদনা" : "Edit Blood Request"}
              </h3>
            </div>
            <ClinicalDialogClose onClick={() => setEditingCase(null)} ariaLabel="Close edit request dialog" />
          </div>

          <form onSubmit={handleSaveEdit} className="space-y-4 text-xs sm:text-sm">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                {language === "bn" ? "রোগীর নাম" : "Patient Name"}
              </label>
              <input
                type="text"
                required
                value={editForm.recipientName}
                onChange={(e) => setEditForm({ ...editForm, recipientName: e.target.value })}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[var(--brand-primary)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                {language === "bn" ? "হাসপাতালের নাম" : "Hospital Name"}
              </label>
              <input
                type="text"
                required
                value={editForm.hospital}
                onChange={(e) => setEditForm({ ...editForm, hospital: e.target.value })}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[var(--brand-primary)]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                  {language === "bn" ? "প্রয়োজনীয় ব্যাগ" : "Units Needed"}
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  required
                  value={editForm.unitsNeeded}
                  onChange={(e) => setEditForm({ ...editForm, unitsNeeded: Number(e.target.value) })}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm font-mono outline-none focus:border-[var(--brand-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                  {language === "bn" ? "জরুরি স্তর" : "Urgency"}
                </label>
                <select
                  value={editForm.urgency}
                  onChange={(e) => setEditForm({ ...editForm, urgency: e.target.value as any })}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm outline-none font-semibold focus:border-[var(--brand-primary)]"
                >
                  <option value="critical">Critical</option>
                  <option value="urgent">Urgent</option>
                  <option value="standard">Standard</option>
                </select>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setEditingCase(null)}
                className="min-h-[44px] px-4 rounded-xl border border-[var(--border-strong)] text-xs sm:text-sm text-[var(--text-secondary)] font-semibold hover:bg-[var(--bg-main)] transition-colors"
              >
                {language === "bn" ? "বাতিল" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="min-h-[44px] px-5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-semibold disabled:opacity-50 transition-colors"
              >
                {savingEdit
                  ? language === "bn" ? "সংরক্ষণ হচ্ছে..." : "Saving..."
                  : language === "bn" ? "আপডেট সংরক্ষণ করুন" : "Save Changes"}
              </button>
            </div>
          </form>
        </ClinicalDialog>
      </div>
    </div>
  );
}
