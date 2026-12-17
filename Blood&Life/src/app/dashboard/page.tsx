"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/lib/i18n/context";
import { DonorCockpit } from "@/components/dashboard/DonorCockpit";
import { RequesterCockpit } from "@/components/dashboard/RequesterCockpit";
import { VolunteerCockpit } from "@/components/dashboard/VolunteerCockpit";
import { AdminCommandCenter } from "@/components/dashboard/AdminCommandCenter";
import { SosBroadcastModal } from "@/components/requests/SosBroadcastModal";
import { Heart, FileText, ShieldCheck, ShieldAlert, ArrowLeftRight, Sparkles } from "lucide-react";
import { useSearchParams } from "next/navigation";

type RoleTab = "donor" | "requester" | "volunteer" | "admin";

export default function DashboardPage() {
  const { language } = useLanguage();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<RoleTab>("donor");
  const [isSosOpen, setIsSosOpen] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");

  useEffect(() => {
    // Check URL param first
    const roleParam = searchParams.get("role");
    const savedRole = localStorage.getItem("dashboard_preferred_role") as RoleTab | null;

    if (roleParam === "donor" || roleParam === "requester") {
      setActiveTab(roleParam);
    } else if (savedRole === "donor" || savedRole === "requester") {
      setActiveTab(savedRole);
    }

    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated && data.user) {
          const role = data.user.role;
          setUserRole(role);
          if (data.user.name) setUserName(data.user.name);

          // If no URL or local preference was set, default according to backend role
          if (!roleParam && !savedRole) {
            if (role === "Requester") {
              setActiveTab("requester");
            } else if (role === "Volunteer") {
              setActiveTab("volunteer");
            } else if (role === "Admin") {
              setActiveTab("admin");
            } else {
              setActiveTab("donor");
            }
          }
        }
      })
      .catch(() => {});
  }, [searchParams]);

  const handleRoleSwitch = (tab: RoleTab) => {
    setActiveTab(tab);
    localStorage.setItem("dashboard_preferred_role", tab);
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.set("role", tab);
    window.history.replaceState({}, "", newUrl.toString());
  };

  const isVolunteerOrAdmin = userRole === "Volunteer" || userRole === "Admin";
  const isAdmin = userRole === "Admin";

  return (
    <div className="space-y-6">
      {/* Prominent Multi-Role Switcher Header */}
      <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span className="editorial-rule-crimson" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                {language === "bn" ? "মাল্টি-রোল কন্ট্রোল" : "Multi-Role Control"}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {userName
                ? language === "bn" ? `স্বাগতম, ${userName}` : `Welcome, ${userName}`
                : language === "bn" ? "ইউজার কমান্ড সেন্টার" : "User Command Center"}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl">
              {language === "bn"
                ? "একই একাউন্ট থেকে রক্তদাতা ও রক্তগ্রহীতা হিসেবে ভূমিকা পরিবর্তন করুন এবং আলাদা ইতিহাস দেখুন।"
                : "Switch seamlessly between Blood Donor and Blood Requester modes with independent activity ledgers."}
            </p>
          </div>

          {/* Primary Role Switcher Toggle */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] self-start lg:self-auto">
            {/* Donor Mode Tab */}
            <button
              type="button"
              onClick={() => handleRoleSwitch("donor")}
              className={`min-h-[42px] px-4 sm:px-5 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] ${
                activeTab === "donor"
                  ? "bg-[var(--brand-primary)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
              }`}
            >
              <Heart size={15} className={activeTab === "donor" ? "fill-current" : ""} />
              <span>{language === "bn" ? "রক্তদাতা মোড" : "Donor Mode"}</span>
            </button>

            {/* Requester Mode Tab */}
            <button
              type="button"
              onClick={() => handleRoleSwitch("requester")}
              className={`min-h-[42px] px-4 sm:px-5 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] ${
                activeTab === "requester"
                  ? "bg-[var(--brand-primary)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
              }`}
            >
              <FileText size={15} />
              <span>{language === "bn" ? "গ্রহীতা মোড" : "Requester Mode"}</span>
            </button>

            {/* Staff / Volunteer Tab if permitted */}
            {isVolunteerOrAdmin && (
              <button
                type="button"
                onClick={() => handleRoleSwitch("volunteer")}
                className={`min-h-[42px] px-3.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                  activeTab === "volunteer"
                    ? "bg-emerald-600 text-white"
                    : "text-[var(--text-secondary)] hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-[var(--bg-surface)]"
                }`}
              >
                <ShieldCheck size={14} />
                <span>{language === "bn" ? "ভলান্টিয়ার" : "Volunteer"}</span>
              </button>
            )}

            {/* Staff / Admin Tab if permitted */}
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleRoleSwitch("admin")}
                className={`min-h-[42px] px-3.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-700 ${
                  activeTab === "admin"
                    ? "bg-zinc-800 dark:bg-zinc-700 text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
                }`}
              >
                <ShieldAlert size={14} />
                <span>{language === "bn" ? "এডমিন" : "Admin"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Informative Active State Ribbon with Quick-Switch Action */}
        <div className="pt-3.5 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
            <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
            <span>
              {activeTab === "donor"
                ? language === "bn"
                  ? "বর্তমানে সক্রিয়: রক্তদাতা ভিউ — আপনার রক্তদানের ইতিহাস, স্বাস্থ্য বিরতি ও সার্টিফিকেট প্রদর্শিত হচ্ছে।"
                  : "Active View: Donor Mode — Viewing your completed donation records, biological cooldown, and certificates."
                : activeTab === "requester"
                ? language === "bn"
                  ? "বর্তমানে সক্রিয়: রক্ত গ্রহীতা ভিউ — আপনার জরুরি রক্তের আবেদনের ইতিহাস ও সাড়া প্রদানকারী রক্তদাতাদের তথ্য প্রদর্শিত হচ্ছে।"
                  : "Active View: Requester Mode — Managing your emergency blood requests, volunteer verifications, and matched donors."
                : language === "bn"
                ? "বর্তমানে সক্রিয়: বিশেষায়িত স্টাফ ভিউ।"
                : "Active View: Specialized Staff Dashboard."}
            </span>
          </div>

          {(activeTab === "donor" || activeTab === "requester") && (
            <button
              type="button"
              onClick={() => handleRoleSwitch(activeTab === "donor" ? "requester" : "donor")}
              className="min-h-[36px] inline-flex items-center gap-1.5 font-semibold text-[var(--brand-primary)] hover:underline shrink-0"
            >
              <ArrowLeftRight size={13} />
              <span>
                {activeTab === "donor"
                  ? language === "bn" ? "গ্রহীতা মোডে যান" : "Switch to Requester"
                  : language === "bn" ? "রক্তদাতা মোডে যান" : "Switch to Donor"}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Render Active Role Cockpit */}
      {activeTab === "donor" && <DonorCockpit />}
      {activeTab === "requester" && <RequesterCockpit onOpenSos={() => setIsSosOpen(true)} />}
      {activeTab === "volunteer" && isVolunteerOrAdmin && <VolunteerCockpit />}
      {activeTab === "admin" && isAdmin && <AdminCommandCenter />}

      {/* SOS Modal */}
      <SosBroadcastModal
        isOpen={isSosOpen}
        onClose={() => setIsSosOpen(false)}
        onSuccess={() => setIsSosOpen(false)}
      />
    </div>
  );
}
