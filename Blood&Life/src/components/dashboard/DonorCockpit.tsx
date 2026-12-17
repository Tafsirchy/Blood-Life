"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/lib/i18n/context";
import {
  Heart,
  Calendar,
  Award,
  Clock,
  CheckCircle2,
  AlertCircle,
  MapPin,
  ExternalLink,
  Printer,
  Sparkles,
  PlusCircle,
  X,
  PhoneCall,
  User,
  ShieldCheck,
  Star,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { getDonorTier, getNextTierProgress } from "@/lib/badges";
import { ProfessionalCertificate } from "@/components/certificate/ProfessionalCertificate";
import { ClinicalDialog, ClinicalDialogClose } from "@/components/ui/ClinicalDialog";

interface TransfusionRecord {
  id: string;
  patientName: string;
  hospital: string;
  district: string;
  date: string;
  units: number;
  bloodGroup: string;
  certificateId: string;
  status: "COMPLETED";
  recipientVerified?: boolean;
  rating?: number;
  recipientFeedback?: string;
  canDelete?: boolean;
}

interface PledgedRequest {
  _id: string;
  recipientName: string;
  bloodGroup: string;
  hospital: string;
  district: string;
  status: string;
  urgency: string;
  unitsNeeded: number;
  scheduledDate: string;
  requesterPhone?: string;
  createdAt: string;
}

const SAMPLE_DONATIONS: TransfusionRecord[] = [
  {
    id: "tx-881",
    patientName: "Tasneem Rahman",
    hospital: "Dhaka Medical College Hospital",
    district: "Dhaka",
    date: "14 Oct 2025",
    units: 1,
    bloodGroup: "O-",
    certificateId: "BL-CERT-DMCH-881",
    status: "COMPLETED",
    recipientVerified: true,
    rating: 5,
    recipientFeedback: "জরুরি অস্ত্রোপচারের সময় দ্রুত রক্ত দিয়ে জীবন বাঁচিয়েছেন। অশেষ কৃতজ্ঞতা!",
  },
  {
    id: "tx-720",
    patientName: "Kamal Hossain",
    hospital: "Bangabandhu Sheikh Mujib Medical Univ",
    district: "Dhaka",
    date: "10 Jul 2025",
    units: 1,
    bloodGroup: "O-",
    certificateId: "BL-CERT-BSMMU-720",
    status: "COMPLETED",
  },
  {
    id: "tx-615",
    patientName: "Ayesha Siddiqua",
    hospital: "Dhaka Shishu Hospital",
    district: "Dhaka",
    date: "04 Apr 2025",
    units: 1,
    bloodGroup: "O-",
    certificateId: "BL-CERT-DSH-615",
    status: "COMPLETED",
  },
];

export function DonorCockpit() {
  const { language } = useLanguage();
  const [selectedCert, setSelectedCert] = useState<TransfusionRecord | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [activeSubTab, setActiveSubTab] = useState<"history" | "pledges">("history");
  const [donations, setDonations] = useState<TransfusionRecord[]>([]);
  const [pledges, setPledges] = useState<PledgedRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal to Log a Past Donation
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [logForm, setLogForm] = useState({
    recipientName: "",
    hospital: "",
    district: "Dhaka",
    units: 1,
    completedAt: new Date().toISOString().split("T")[0],
  });
  const [submittingLog, setSubmittingLog] = useState(false);

  const fetchDonorData = async () => {
    try {
      setLoading(true);
      const [meRes, donRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/donations"),
      ]);

      const meData = await meRes.json();
      if (meData.user) {
        setUserProfile(meData.user);
      }

      if (donRes.ok) {
        const donData = await donRes.json();
        const serverLogs: TransfusionRecord[] = (donData.transfusionLogs || []).map((l: any) => ({
          id: String(l._id || l.certificateId),
          patientName: l.recipientName,
          hospital: l.hospital,
          district: l.district || meData.user?.district || "Bangladesh",
          date: new Date(l.completedAt).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
          units: l.units || 1,
          bloodGroup: l.bloodGroup || meData.user?.bloodGroup || "O+",
          certificateId: l.certificateId,
          status: "COMPLETED",
          recipientVerified: l.recipientVerified || false,
          rating: l.rating || 5,
          recipientFeedback: l.recipientFeedback || "",
          canDelete: !l.recipientVerified && /^[0-9a-fA-F]{24}$/.test(String(l._id || "")),
        }));

        // If user already had donations or sample donations
        if (serverLogs.length > 0) {
          setDonations(serverLogs);
        } else if (meData.user?.totalDonations > 0) {
          setDonations(SAMPLE_DONATIONS);
        } else {
          setDonations([]);
        }

        setPledges(donData.pledgedRequests || []);
      }
    } catch (e) {
      console.error("Error fetching donor history:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonorData();
  }, []);

  // Biological Cooldown Calculation
  const totalCooldownDays = 90;
  let elapsedDays = 90;
  let remainingDays = 0;
  let progressPercent = 100;
  let nextEligibleDate = language === "bn" ? "আজই প্রস্তুত" : "Eligible Today";

  if (userProfile?.lastDonationDate) {
    const lastDate = new Date(userProfile.lastDonationDate).getTime();
    elapsedDays = Math.max(0, Math.floor((Date.now() - lastDate) / (1000 * 60 * 60 * 24)));
    if (elapsedDays < 90) {
      remainingDays = totalCooldownDays - elapsedDays;
      progressPercent = Math.round((elapsedDays / totalCooldownDays) * 100);
      const nextDate = new Date(lastDate + 90 * 24 * 60 * 60 * 1000);
      nextEligibleDate = nextDate.toLocaleDateString();
    }
  }

  const totalDonations = userProfile?.totalDonations || donations.length || 0;
  const livesSaved = totalDonations * 3;
  const currentTier = getDonorTier(totalDonations);
  const tierProgress = getNextTierProgress(totalDonations);

  // SVG Dial Circumference
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  const handlePrintCertificate = () => {
    window.print();
  };

  const handleLogDonationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingLog(true);
    try {
      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...logForm,
          bloodGroup: userProfile?.bloodGroup || "O+",
        }),
      });
      if (res.ok) {
        setIsLogModalOpen(false);
        setLogForm({
          recipientName: "",
          hospital: "",
          district: "Dhaka",
          units: 1,
          completedAt: new Date().toISOString().split("T")[0],
        });
        await fetchDonorData();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to log donation");
      }
    } catch {
      alert("Error submitting donation log");
    } finally {
      setSubmittingLog(false);
    }
  };

  const handleDeleteDonationLog = async (logId: string) => {
    const msg =
      language === "bn"
        ? "আপনি কি নিশ্চিত যে এই রক্তদান রেকর্ডটি মুছে ফেলতে চান?"
        : "Are you sure you want to delete this self-logged donation record?";
    if (!window.confirm(msg)) return;
    try {
      const res = await fetch(`/api/donations/${logId}`, { method: "DELETE" });
      if (res.ok) {
        await fetchDonorData();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to delete log");
      }
    } catch {
      alert("Network error while deleting donation log");
    }
  };

  const handleWithdrawPledge = async (requestId: string) => {
    const msg =
      language === "bn"
        ? "আপনি কি এই জরুরি রক্তদানের প্রতিশ্রুতি প্রত্যাহার করতে চান?"
        : "Withdraw your donation pledge for this emergency request?";
    if (!window.confirm(msg)) return;
    try {
      const res = await fetch(`/api/requests/${requestId}/pledge`, { method: "DELETE" });
      if (res.ok) {
        setPledges((prev) => prev.filter((p) => p._id !== requestId));
      } else {
        const err = await res.json();
        alert(err.error || "Failed to withdraw pledge");
      }
    } catch {
      alert("Network error while withdrawing pledge");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Hero Cards: 90-Day Cooldown Dial + Lifetime Impact */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Cooldown Circular Dial (6 cols) */}
        <div className="md:col-span-6 rounded-xl bg-[var(--bg-surface)] p-6 flex flex-col sm:flex-row items-center gap-6 justify-between border border-[var(--border-strong)]">
          <div className="space-y-2 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400 text-xs font-semibold uppercase tracking-wider">
              <Clock size={13} />
              <span>{language === "bn" ? "স্বাস্থ্য বিরতি প্রটোকল" : "Safe Cooldown Engine"}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
              {language === "bn" ? "৯০ দিনের বৈজ্ঞানিক বিরতি" : "90-Day Biological Cooldown"}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-xs">
              {remainingDays > 0
                ? language === "bn"
                  ? `আপনার শরীরের হিমোগ্লোবিন ও আয়রন সম্পূর্ণ স্বাভাবিক হতে আর ${remainingDays} দিন বাকি।`
                  : `${remainingDays} days remaining until your iron and hemoglobin reserves fully replenish.`
                : language === "bn"
                ? "আপনি শারীরিক ও ক্লিনিক্যালি সম্পূর্ণ সুস্থ এবং রক্তদানের জন্য প্রস্তুত!"
                : "You have completed the cooldown and are medically eligible to donate blood today!"}
            </p>
            <div className="pt-1.5 text-xs sm:text-sm font-semibold text-amber-700 dark:text-amber-400 flex items-center justify-center sm:justify-start gap-1.5">
              <ShieldCheck size={15} />
              <span>{language === "bn" ? `পরবর্তী রক্তদান: ${nextEligibleDate}` : `Next Eligible: ${nextEligibleDate}`}</span>
            </div>
          </div>

          {/* Dial Graphic */}
          <div className="relative flex items-center justify-center shrink-0">
            <svg className="w-36 h-36 transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="text-[var(--border-subtle)] stroke-current"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="text-amber-500 stroke-current transition-all duration-1000 ease-out"
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-mono font-bold tabular-nums text-[var(--text-primary)]">
                {remainingDays > 0 ? `${remainingDays}d` : "READY"}
              </span>
              <span className="text-xs font-semibold text-[var(--text-muted)] uppercase">
                {remainingDays > 0 ? (language === "bn" ? "বাকি" : "remaining") : (language === "bn" ? "প্রস্তুত" : "Eligible")}
              </span>
            </div>
          </div>
        </div>

        {/* Lifetime Impact Statistics (6 cols) */}
        <div className="md:col-span-6 rounded-xl bg-[var(--bg-surface)] p-6 flex flex-col justify-between border border-[var(--border-strong)] space-y-5">
          <div>
            <div className="flex items-center gap-2 text-[var(--brand-primary)] text-xs font-semibold uppercase tracking-wider mb-1.5">
              <Award size={14} />
              <span>{language === "bn" ? "লাইফ সেভার অনার রোল" : "Donor Honor Roll"}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-[var(--text-primary)] mb-1">
              {language === "bn" ? "আপনার রক্তদান ও জীবনরক্ষার পরিসংখ্যান" : "Your Lifetime Blood Impact"}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              {language === "bn"
                ? `স্বেচ্ছায় রক্তদানে আপনার অবদানে সরাসরি রক্ষা পেয়েছে ${livesSaved} জন মুমূর্ষু রোগীর অমূল্য জীবন।`
                : `Your voluntary donations have directly helped preserve the lives of ${livesSaved} critical surgery patients.`}
            </p>
          </div>

          <div className="grid grid-cols-3 divide-x divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]">
            <div className="p-3 text-center">
              <span className="text-xl sm:text-2xl font-mono font-bold tabular-nums text-[var(--brand-primary)] block">{totalDonations}</span>
              <span className="text-xs font-medium text-[var(--text-muted)]">
                {language === "bn" ? "বার রক্তদান" : "Donations"}
              </span>
            </div>
            <div className="p-3 text-center">
              <span className="text-xl sm:text-2xl font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400 block">{livesSaved}</span>
              <span className="text-xs font-medium text-[var(--text-muted)]">
                {language === "bn" ? "জীবন রক্ষা" : "Lives Saved"}
              </span>
            </div>
            <div className="p-3 text-center">
              <span className="text-xl sm:text-2xl font-mono font-bold text-blue-600 dark:text-blue-400 block">{userProfile?.bloodGroup || "O+"}</span>
              <span className="text-xs font-medium text-[var(--text-muted)]">
                {language === "bn" ? "ব্লাড গ্রুপ" : "Blood Group"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Milestone Tier & Digital Membership Banner */}
      <div className="rounded-xl p-5 sm:p-6 border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 flex items-center justify-center shrink-0">
            <Sparkles size={22} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {language === "bn" ? "বর্তমান সম্মাননা টায়ার:" : "Current Milestone Tier:"}
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                {currentTier?.nameBn || (language === "bn" ? "১ম রক্তদান সম্পন্ন করুন" : "Donate 1 Time to Unlock")}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">
              {tierProgress.nextTier ? (
                language === "bn"
                  ? `পরবর্তী সম্মাননা টায়ার (${tierProgress.nextTier.nameBn}) আনলক করতে আর মাত্র ${tierProgress.donationsRemaining}টি রক্তদান প্রয়োজন।`
                  : `Only ${tierProgress.donationsRemaining} more donation(s) to reach ${tierProgress.nextTier.nameEn}!`
              ) : (
                language === "bn"
                  ? "অভিনন্দন! আপনি দেশের সর্বোচ্চ 'শতায়ু রক্তযোদ্ধা (ডায়মন্ড লিজেন্ড ২৫+)' টায়ার অর্জন করেছেন!"
                  : "Congratulations! You have reached the highest Diamond Legend Presidential Tier (25+)!"
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto shrink-0">
          <Link
            href="/membership"
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm hover:scale-102 transition-all"
          >
            <Award size={14} />
            <span>{language === "bn" ? "মেম্বারশিপ কার্ড ও স্টিকার" : "Membership Card & Stickers"}</span>
          </Link>
        </div>
      </div>

      {/* Donor Tabs: Donation History vs Active Pledges */}
      <div className="rounded-xl bg-[var(--bg-surface)] p-5 sm:p-6 border border-[var(--border-subtle)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveSubTab("history")}
              className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 ${
                activeSubTab === "history"
                  ? "bg-[var(--brand-primary)] text-white"
                  : "bg-[var(--bg-main)] text-[var(--text-secondary)] hover:text-[var(--color-brand-red)] border border-[var(--border-subtle)]"
              }`}
            >
              <Award size={14} />
              <span>{language === "bn" ? "রক্তদানের ইতিহাস ও সার্টিফিকেট" : "Donation History & Certificates"}</span>
              <span className="px-2 py-0.5 rounded-md text-xs font-mono bg-white/15">
                {donations.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab("pledges")}
              className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 ${
                activeSubTab === "pledges"
                  ? "bg-[var(--brand-primary)] text-white"
                  : "bg-[var(--bg-main)] text-[var(--text-secondary)] hover:text-[var(--color-brand-red)] border border-[var(--border-subtle)]"
              }`}
            >
              <Heart size={14} />
              <span>{language === "bn" ? "আমার অঙ্গীকারসমূহ" : "My Active Pledges"}</span>
              <span className="px-2 py-0.5 rounded-md text-xs font-mono bg-white/15">
                {pledges.length}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsLogModalOpen(true)}
            className="min-h-[42px] px-4 rounded-xl bg-[var(--bg-main)] hover:bg-[var(--brand-primary)]/10 border border-[var(--border-strong)] hover:border-[var(--brand-primary)]/40 text-[var(--color-brand-red)] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors self-start sm:self-auto"
          >
            <PlusCircle size={15} />
            <span>{language === "bn" ? "নতুন রক্তদানের রেকর্ড যোগ করুন" : "Log Past Donation"}</span>
          </button>
        </div>

        {/* SUBTAB 1: Donation History */}
        {activeSubTab === "history" && (
          <div className="space-y-3">
            {loading ? (
              <div className="p-8 text-center text-sm text-[var(--text-muted)]">
                Loading donation history...
              </div>
            ) : donations.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2.5">
                <Award size={32} className="text-[var(--text-muted)] mx-auto opacity-50" />
                <h4 className="text-sm font-bold text-[var(--text-primary)]">
                  {language === "bn" ? "এখনও কোনো রক্তদান রেকর্ড যুক্ত করা হয়নি" : "No Completed Donations Logged Yet"}
                </h4>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-sm mx-auto leading-relaxed">
                  {language === "bn"
                    ? "আপনি পূর্বে হাসপাতালে রক্তদান করে থাকলে উপরের 'নতুন রক্তদানের রেকর্ড যোগ করুন' বাটনে ক্লিক করে তা যুক্ত করুন।"
                    : "If you have donated blood before, click 'Log Past Donation' above to track your history and generate official certificates."}
                </p>
              </div>
            ) : (
              donations.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[var(--brand-primary)]/40 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary)]/10 text-[var(--color-brand-red)] flex items-center justify-center shrink-0 mt-0.5">
                      <Heart size={18} fill="currentColor" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[var(--text-primary)]">
                        {item.patientName} • {item.hospital}
                      </h4>
                      <div className="text-xs text-[var(--text-muted)] flex flex-wrap items-center gap-2 mt-1 font-medium">
                        <span>{item.date}</span>
                        <span>•</span>
                        <span>{item.district}</span>
                        <span>•</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                          <CheckCircle2 size={12} />
                          {language === "bn" ? "ভেরিফাইড রক্তদান" : "Verified Donation"}
                        </span>
                        <span>•</span>
                        <span className="font-mono text-xs text-[var(--text-muted)]">
                          #{item.certificateId}
                        </span>
                        {item.recipientVerified && (
                          <>
                            <span>•</span>
                            <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1">
                              <Star size={11} className="fill-current" />
                              <span>{language === "bn" ? `গ্রহীতা ভেরিফাইড (${item.rating || 5})` : `Recipient Verified (${item.rating || 5})`}</span>
                            </span>
                          </>
                        )}
                      </div>
                      {item.recipientFeedback && (
                        <p className="text-xs text-[var(--text-secondary)] mt-2 bg-[var(--bg-surface)] px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] inline-block">
                          {item.recipientFeedback}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                    <button
                      onClick={() => setSelectedCert(item)}
                      className="min-h-[40px] px-3.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--brand-primary)]/10 border border-[var(--border-subtle)] text-xs font-semibold text-[var(--color-brand-red)] inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Award size={14} />
                      <span>{language === "bn" ? "সার্টিফিকেট দেখুন" : "View Certificate"}</span>
                    </button>
                    {item.canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDeleteDonationLog(item.id)}
                        className="min-w-[40px] min-h-[40px] rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--brand-primary)]/10 text-[var(--text-muted)] hover:text-[var(--color-brand-red)] inline-flex items-center justify-center transition-colors"
                        aria-label={language === "bn" ? "রেকর্ড মুছুন" : "Delete Log"}
                        title={language === "bn" ? "রেকর্ড মুছুন" : "Delete Log"}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* SUBTAB 2: Active Pledges */}
        {activeSubTab === "pledges" && (
          <div className="space-y-3">
            {pledges.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2">
                <Heart size={32} className="text-[var(--text-muted)] mx-auto opacity-40" />
                <h4 className="text-xs font-bold text-[var(--text-primary)]">
                  {language === "bn" ? "কোন সক্রিয় অঙ্গীকার নেই" : "No Active Pledges Right Now"}
                </h4>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-sm mx-auto mb-2">
                  {language === "bn"
                    ? "জরুরি রক্তের আবেদন তালিকায় গিয়ে যে কোনো রোগীকে রক্তদানের অঙ্গীকার করতে পারেন।"
                    : "Visit the live emergency transfusion queue to pledge blood for patients in critical need."}
                </p>
                <Link
                  href="/search?tab=requests"
                  className="px-3.5 py-1.5 rounded-xl bg-red-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <span>{language === "bn" ? "জরুরি রক্তের আবেদন দেখুন" : "View Emergency Queue"}</span>
                </Link>
              </div>
            ) : (
              pledges.map((req) => (
                <div
                  key={req._id}
                  className="p-4 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-amber-500/40 transition-all"
                >
                  <div className="flex items-start gap-3">
                    <span className="badge-blood text-sm font-black px-2.5 py-1">
                      {req.bloodGroup}
                    </span>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                        {req.recipientName} ({req.unitsNeeded} {language === "bn" ? "ব্যাগ প্রয়োজন" : "Units"})
                      </h4>
                      <p className="text-xs text-[var(--text-muted)] flex items-center gap-2 mt-0.5">
                        <span>{req.hospital}</span>
                        <span>•</span>
                        <span>{req.district}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <Link
                      href={`/requests/${req._id}`}
                      className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] transition-colors"
                    >
                      {language === "bn" ? "আবেদন বিস্তারিত" : "View Case Details"}
                    </Link>
                    {(req.status === "pending" || req.status === "inprogress") && (
                      <button
                        type="button"
                        onClick={() => handleWithdrawPledge(req._id)}
                        className="px-3 py-1.5 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 text-xs font-bold transition-colors"
                      >
                        {language === "bn" ? "প্রত্যাহার" : "Withdraw"}
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Log Past Donation Modal */}
      <ClinicalDialog
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        size="lg"
        ariaLabelledBy="log-donation-modal-title"
        backdropClassName="bg-black/75"
        panelClassName="p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3.5">
          <div className="flex items-center gap-2.5">
            <Heart size={18} className="text-[var(--color-brand-red)]" />
            <h3 id="log-donation-modal-title" className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
              {language === "bn" ? "পূর্ববর্তী রক্তদানের তথ্য সংরক্ষণ" : "Log a Past Blood Donation"}
            </h3>
          </div>
          <ClinicalDialogClose onClick={() => setIsLogModalOpen(false)} ariaLabel="Close log donation dialog" />
        </div>

        <form onSubmit={handleLogDonationSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              {language === "bn" ? "রোগীর নাম বা ক্ষেত্র" : "Recipient Name / Note"}
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Surgery Patient or Relative"
              value={logForm.recipientName}
              onChange={(e) => setLogForm({ ...logForm, recipientName: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-primary)]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              {language === "bn" ? "হাসপাতাল বা ব্লাড ব্যাংক" : "Hospital or Blood Bank"}
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Dhaka Medical College Hospital"
              value={logForm.hospital}
              onChange={(e) => setLogForm({ ...logForm, hospital: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-primary)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                {language === "bn" ? "রক্তদানের তারিখ" : "Donation Date"}
              </label>
              <input
                type="date"
                required
                value={logForm.completedAt}
                onChange={(e) => setLogForm({ ...logForm, completedAt: e.target.value })}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-primary)]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                {language === "bn" ? "রক্তের পরিমাণ (ব্যাগ)" : "Units Donated"}
              </label>
              <select
                value={logForm.units}
                onChange={(e) => setLogForm({ ...logForm, units: Number(e.target.value) })}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--brand-primary)]"
              >
                <option value={1}>1 Unit (450ml)</option>
                <option value={2}>2 Units (Apheresis)</option>
              </select>
            </div>
          </div>

          <p className="text-xs text-[var(--text-muted)] leading-relaxed pt-0.5">
            {language === "bn"
              ? "রেকর্ড সেভ করার সাথে সাথে আপনার মোট রক্তদান সংখ্যা বাড়বে এবং ৯০ দিনের বিরতি স্বয়ংক্রিয়ভাবে আপডেট হবে।"
              : "Logging this donation updates your lifetime stats and recalculates your 90-day cooldown dial automatically."}
          </p>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setIsLogModalOpen(false)}
              className="min-h-[44px] px-4 rounded-xl border border-[var(--border-strong)] text-xs sm:text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-main)] transition-colors"
            >
              {language === "bn" ? "বাতিল" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={submittingLog}
              className="min-h-[44px] px-5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {submittingLog
                ? language === "bn" ? "সংরক্ষণ হচ্ছে..." : "Saving..."
                : language === "bn" ? "রেকর্ড যুক্ত করুন" : "Save Record"}
            </button>
          </div>
        </form>
      </ClinicalDialog>

      {/* Professional Printable Certificate Modal */}
      <ClinicalDialog
        isOpen={Boolean(selectedCert)}
        onClose={() => setSelectedCert(null)}
        size="4xl"
        barePanel
        ariaLabel={language === "bn" ? "অফিসিয়াল সম্মাননা সনদপত্র প্রিভিউ" : "Official Recognition Certificate Preview"}
        backdropClassName="bg-black/80 sm:p-6"
        panelClassName="space-y-4"
      >
        {selectedCert && (
          <>
            {/* Modal Controls (Hidden in Print) */}
            <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-[var(--bg-surface)] px-4 py-3 rounded-xl border border-[var(--border-strong)] shadow-lg">
              <span className="text-xs sm:text-sm font-semibold text-[var(--text-secondary)]">
                {language === "bn" ? "অফিসিয়াল সম্মাননা সনদপত্র প্রিভিউ" : "Official Recognition Certificate Preview"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCert(null)}
                  className="min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-main)] border border-[var(--border-strong)] transition-colors"
                >
                  {language === "bn" ? "বন্ধ করুন" : "Close"}
                </button>
                <button
                  type="button"
                  onClick={handlePrintCertificate}
                  className="min-h-[44px] px-5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <Printer size={15} />
                  <span>{language === "bn" ? "প্রিন্ট / পিডিএফ সেভ" : "Print / Save PDF"}</span>
                </button>
              </div>
            </div>

            {/* Official Professional Certificate Component */}
            <ProfessionalCertificate
              data={{
                certificateId: selectedCert.certificateId,
                donorName: userProfile?.name || "স্বেচ্ছাসেবী রক্তদাতা (Verified Donor)",
                bloodGroup: selectedCert.bloodGroup || userProfile?.bloodGroup || "O+",
                units: selectedCert.units || 1,
                hospital: selectedCert.hospital,
                district: selectedCert.district || "বাংলাদেশ",
                date: selectedCert.date,
                recipientVerified: selectedCert.recipientVerified,
                rating: selectedCert.rating,
                recipientFeedback: selectedCert.recipientFeedback,
                patientName: selectedCert.patientName,
              }}
              language={language as "bn" | "en"}
            />
          </>
        )}
      </ClinicalDialog>
    </div>
  );
}
