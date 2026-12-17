"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/i18n/context";
import { DIVISIONS, DISTRICTS } from "@/lib/geo/bangladeshData";
import { Lock, MapPin, CheckCircle2, User as UserIcon, KeyRound, Trash2, AlertTriangle, BellRing, ShieldCheck, Copy, Check } from "lucide-react";
import {
  isPushSupported,
  getCurrentPushSubscription,
  subscribeToBrowserPush,
  unsubscribeFromBrowserPush,
} from "@/lib/notifications/pushClient";

export default function DashboardSettingsPage() {
  const { language } = useLanguage();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [hidePhone, setHidePhone] = useState(true);
  const [notifyOnView, setNotifyOnView] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [division, setDivision] = useState("Dhaka");
  const [district, setDistrict] = useState("Dhaka");
  const [upazila, setUpazila] = useState("");
  const [address, setAddress] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Change Password State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwdMsg, setPwdMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [pwdLoading, setPwdLoading] = useState(false);

  // Delete Account State
  const [deletePassword, setDeletePassword] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Browser Web Push State
  const [pushSupported, setPushSupported] = useState(false);
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);

  // Two-Factor Authentication (TOTP) State
  const [userRole, setUserRole] = useState<string>("Donor");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [setup2faNotice, setSetup2faNotice] = useState(false);
  const [tfaSetupData, setTfaSetupData] = useState<{
    qrDataUrl: string;
    secret: string;
    setupToken: string;
  } | null>(null);
  const [tfaCode, setTfaCode] = useState("");
  const [tfaBusy, setTfaBusy] = useState(false);
  const [tfaMsg, setTfaMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [showDisable2fa, setShowDisable2fa] = useState(false);
  const [disable2faPassword, setDisable2faPassword] = useState("");
  const [disable2faCode, setDisable2faCode] = useState("");

  React.useEffect(() => {
    setPushSupported(isPushSupported());
    getCurrentPushSubscription().then((sub) => setPushSubscribed(Boolean(sub)));
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("setup2fa") === "1") {
        setSetup2faNotice(true);
      }
    }
  }, []);

  const handleToggleBrowserPush = async () => {
    setPushBusy(true);
    setError(null);
    try {
      if (pushSubscribed) {
        await unsubscribeFromBrowserPush();
        setPushSubscribed(false);
      } else {
        const res = await subscribeToBrowserPush();
        if (res.success) {
          setPushSubscribed(true);
        } else if (res.error) {
          setError(res.error);
        }
      }
    } finally {
      setPushBusy(false);
    }
  };

  React.useEffect(() => {
    fetch("/api/users/profile")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          if (d.user.name) setName(d.user.name);
          if (d.user.phone) setPhone(d.user.phone);
          if (d.user.division) setDivision(d.user.division);
          if (d.user.district) setDistrict(d.user.district);
          if (d.user.upazila) setUpazila(d.user.upazila);
          if (d.user.address) setAddress(d.user.address);
          if (d.user.role) setUserRole(d.user.role);
          setTwoFactorEnabled(Boolean(d.user.twoFactorEnabled));
          setEmailNotifications(d.user.emailNotifications ?? true);
          if (d.user.privacy) {
            setHidePhone(d.user.privacy.hidePhoneNumber ?? true);
            setNotifyOnView(d.user.privacy.notifyOnProfileView ?? true);
          }
        }
      })
      .catch(() => {});
  }, []);

  const currentDistricts = DISTRICTS.filter(
    (d) => d.division.toLowerCase() === division.toLowerCase()
  );
  const selectedDistObj = DISTRICTS.find(
    (d) => d.nameEn.toLowerCase() === district.toLowerCase()
  );
  const availableUpazilas = selectedDistObj?.upazilas || [];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || undefined,
          phone: phone.trim() || undefined,
          division,
          district,
          upazila: upazila || undefined,
          address,
          hidePhoneNumber: hidePhone,
          notifyOnProfileView: notifyOnView,
          emailNotifications,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update settings");

      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStart2faSetup = async () => {
    setTfaBusy(true);
    setTfaMsg(null);
    setBackupCodes(null);
    try {
      const res = await fetch("/api/auth/2fa/setup", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to initialize 2FA setup");
      setTfaSetupData({
        qrDataUrl: data.qrDataUrl,
        secret: data.secret,
        setupToken: data.setupToken,
      });
      setTfaCode("");
    } catch (err: any) {
      setTfaMsg({ type: "err", text: err.message });
    } finally {
      setTfaBusy(false);
    }
  };

  const handleEnable2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tfaSetupData) return;
    setTfaBusy(true);
    setTfaMsg(null);
    try {
      const res = await fetch("/api/auth/2fa/enable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          setupToken: tfaSetupData.setupToken,
          code: tfaCode.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to enable 2FA");
      setTwoFactorEnabled(true);
      setSetup2faNotice(false);
      setTfaSetupData(null);
      setTfaCode("");
      setBackupCodes(Array.isArray(data.backupCodes) ? data.backupCodes : null);
      setTfaMsg({
        type: "ok",
        text:
          language === "bn"
            ? "টু-ফ্যাক্টর অথেনটিকেশন (2FA) সফলভাবে চালু হয়েছে!"
            : data.message || "Two-Factor Authentication enabled!",
      });
    } catch (err: any) {
      setTfaMsg({ type: "err", text: err.message });
    } finally {
      setTfaBusy(false);
    }
  };

  const handleDisable2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    setTfaBusy(true);
    setTfaMsg(null);
    try {
      const res = await fetch("/api/auth/2fa/disable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: disable2faPassword,
          code: disable2faCode.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to disable 2FA");
      setTwoFactorEnabled(false);
      setShowDisable2fa(false);
      setDisable2faPassword("");
      setDisable2faCode("");
      setBackupCodes(null);
      setTfaMsg({
        type: "ok",
        text:
          language === "bn"
            ? "টু-ফ্যাক্টর অথেনটিকেশন বন্ধ করা হয়েছে।"
            : data.message || "Two-Factor Authentication disabled.",
      });
    } catch (err: any) {
      setTfaMsg({ type: "err", text: err.message });
    } finally {
      setTfaBusy(false);
    }
  };

  const handleCopySecret = async (secret: string) => {
    try {
      await navigator.clipboard.writeText(secret);
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2000);
    } catch {}
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdLoading(true);
    setPwdMsg(null);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update password");
      setPwdMsg({ type: "ok", text: data.message || "Password updated successfully!" });
      setCurrentPassword("");
      setNewPassword("");
    } catch (err: any) {
      setPwdMsg({ type: "err", text: err.message });
    } finally {
      setPwdLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    setDeleteError(null);
    try {
      const res = await fetch("/api/users/profile", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: deletePassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete account");
      window.location.href = "/";
    } catch (err: any) {
      setDeleteError(err.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="space-y-1.5 pb-4 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2.5">
          <span className="editorial-rule-crimson" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
            {language === "bn" ? "অ্যাকাউন্ট নিরাপত্তা" : "Account & Privacy"}
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          {language === "bn" ? "প্রোফাইল ও ডোনার প্রাইভেসি শিল্ড" : "Privacy Shield & Profile Settings"}
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
          {language === "bn"
            ? "আপনার প্রোফাইল তথ্য, ফোন নম্বরের নিরাপত্তা এবং নোটিফিকেশন অগ্রাধিকার পরিচালনা করুন।"
            : "Manage your personal details, anti-scraping privacy shield, password, and regional coverage."}
        </p>
      </div>

      {saved && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs sm:text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 size={16} />
          <span>
            {language === "bn"
              ? "সেটিংস সফলভাবে সংরক্ষিত হয়েছে!"
              : "Settings successfully updated and encrypted!"}
          </span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        {/* Basic Personal Details */}
        <div className="rounded-xl bg-[var(--bg-surface)] p-5 sm:p-6 border border-[var(--border-subtle)] space-y-4">
          <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold text-sm sm:text-base">
            <UserIcon size={17} className="text-[var(--brand-primary)]" />
            <span>{language === "bn" ? "ব্যক্তিগত ও যোগাযোগের তথ্য" : "Personal & Contact Details"}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-[var(--text-secondary)] mb-1.5">
                {language === "bn" ? "পুরো নাম" : "Full Name"}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-primary)] transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                {language === "bn" ? "ফোন নম্বর" : "Phone Number"}
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs font-mono font-bold outline-none focus:border-red-500"
              />
            </div>
          </div>
        </div>

        {/* Donor Privacy Shield Box */}
        <div className="card-clinical p-6 border-2 border-[var(--border-subtle)] space-y-4">
          <div className="flex items-center gap-2 text-red-500 font-bold text-sm">
            <Lock size={16} />
            <span>{language === "bn" ? "ডোনার প্রাইভেসি শিল্ড সেটিংস" : "Donor Privacy Shield (Anti-Harassment)"}</span>
          </div>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-[var(--text-primary)] block">
                  {language === "bn" ? "ফোন নম্বর পাবলিক স্ক্র্যাপার থেকে গোপন রাখুন" : "Mask Phone Number from Public Visitors"}
                </span>
                <span className="text-xs text-[var(--text-muted)] block mt-0.5">
                  {language === "bn"
                    ? "শুধুমাত্র যাচাইকৃত রোগী প্রতি ঘন্টায় সর্বোচ্চ ৩ বার কন্টাক্ট রিকোয়েস্ট করতে পারবে।"
                    : "Only verified requesters under strict rate-limits (3/hr) can reveal your telephone link."}
                </span>
              </div>
              <input
                type="checkbox"
                checked={hidePhone}
                onChange={(e) => setHidePhone(e.target.checked)}
                className="w-4 h-4 rounded text-red-600 focus:ring-red-500"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-[var(--text-primary)] block">
                  {language === "bn" ? "প্রোফাইল বা কন্টাক্ট কেউ আনলক করলে নোটিফিকেশন দিন" : "Notify Me Whenever My Contact Is Revealed"}
                </span>
                <span className="text-xs text-[var(--text-muted)] block mt-0.5">
                  {language === "bn"
                    ? "কোন রোগী আপনার নম্বর দেখেছেন তা জানতে সাথে সাথে নোটিফিকেশন পান।"
                    : "Receive instant notification with requester details when contact is accessed."}
                </span>
              </div>
              <input
                type="checkbox"
                checked={notifyOnView}
                onChange={(e) => setNotifyOnView(e.target.checked)}
                className="w-4 h-4 rounded text-red-600 focus:ring-red-500"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-[var(--text-primary)] block">
                  {language === "bn" ? "জরুরি ইমেইল অ্যালার্ট সক্রিয় রাখুন" : "Enable Emergency Email Alerts"}
                </span>
                <span className="text-xs text-[var(--text-muted)] block mt-0.5">
                  {language === "bn"
                    ? "আপনার এলাকায় জরুরি রক্তের প্রয়োজন হলে ইমেইলে সতর্কবার্তা পান।"
                    : "Receive emergency blood match notifications in your inbox."}
                </span>
              </div>
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
                className="w-4 h-4 rounded text-red-600 focus:ring-red-500"
              />
            </label>

            {pushSupported && (
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)]">
                <div>
                  <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                    <BellRing size={13} className="text-[var(--color-brand-red)]" />
                    <span>{language === "bn" ? "ব্রাউজার লাইভ পুশ নোটিফিকেশন" : "Browser Live Push Alerts"}</span>
                  </span>
                  <span className="text-xs text-[var(--text-muted)] block mt-0.5">
                    {language === "bn"
                      ? "অ্যাপ বন্ধ থাকলেও আপনার জেলায় রক্তের আবেদন আসলে তাৎক্ষণিক পপ-আপ পান।"
                      : "Receive instant device push notifications for urgent matched blood requests even when the tab is closed."}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={pushBusy}
                  onClick={handleToggleBrowserPush}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors shrink-0 ${
                    pushSubscribed
                      ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                      : "bg-red-600 hover:bg-red-700 border-red-600 text-white"
                  }`}
                >
                  {pushBusy
                    ? "..."
                    : pushSubscribed
                    ? language === "bn" ? "সক্রিয় আছে (বন্ধ করুন)" : "Enabled (Turn Off)"
                    : language === "bn" ? "চালু করুন" : "Enable Push"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Location Update Box */}
        <div className="card-clinical p-6 border border-[var(--border-subtle)] space-y-4">
          <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold text-sm">
            <MapPin size={16} className="text-red-500" />
            <span>{language === "bn" ? "জরুরী রক্তদান এলাকা ও অবস্থান" : "Regional Dispatch Location"}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                {language === "bn" ? "বিভাগ" : "Division"}
              </label>
              <select
                value={division}
                onChange={(e) => {
                  const nextDiv = e.target.value;
                  setDivision(nextDiv);
                  const first = DISTRICTS.find((d) => d.division.toLowerCase() === nextDiv.toLowerCase());
                  if (first) {
                    setDistrict(first.nameEn);
                    setUpazila(first.upazilas[0] || "");
                  }
                }}
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs font-bold outline-none"
              >
                {DIVISIONS.map((d) => (
                  <option key={d.id} value={d.nameEn}>
                    {language === "bn" ? d.nameBn : d.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                {language === "bn" ? "জেলা" : "District"}
              </label>
              <select
                value={district}
                onChange={(e) => {
                  const nextDist = e.target.value;
                  setDistrict(nextDist);
                  const obj = DISTRICTS.find((d) => d.nameEn.toLowerCase() === nextDist.toLowerCase());
                  setUpazila(obj?.upazilas[0] || "");
                }}
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs font-bold outline-none"
              >
                {(currentDistricts.length > 0 ? currentDistricts : DISTRICTS).map((d) => (
                  <option key={d.id} value={d.nameEn}>
                    {language === "bn" ? d.nameBn : d.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                {language === "bn" ? "উপজেলা / থানা" : "Upazila / Thana"}
              </label>
              {availableUpazilas.length > 0 ? (
                <select
                  value={upazila}
                  onChange={(e) => setUpazila(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs font-bold outline-none"
                >
                  {availableUpazilas.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={upazila}
                  onChange={(e) => setUpazila(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs font-bold outline-none"
                />
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
              {language === "bn" ? "বিস্তারিত ঠিকানা (ঐচ্ছিক)" : "Street / Area Address (Optional)"}
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={language === "bn" ? "যেমন: ধানমন্ডি-৩২, ঢাকা" : "e.g. Road 32, Dhanmondi"}
              className="w-full px-3 py-2 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs outline-none focus:border-red-500"
            />
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-500 text-xs font-bold">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-emergency !py-2.5 !px-6 text-xs font-bold disabled:opacity-50"
        >
          {loading
            ? language === "bn"
              ? "সংরক্ষণ হচ্ছে..."
              : "Saving..."
            : language === "bn"
            ? "পরিবর্তনগুলো সংরক্ষণ করুন"
            : "Save Preferences"}
        </button>
      </form>

      {/* Two-Factor Authentication (TOTP) Card */}
      <div className="card-clinical p-6 border border-[var(--border-subtle)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold text-sm">
            <ShieldCheck size={16} className={twoFactorEnabled ? "text-emerald-500" : "text-red-500"} />
            <span>
              {language === "bn" ? "টু-ফ্যাক্টর অথেনটিকেশন (2FA TOTP)" : "Two-Factor Authentication (2FA)"}
            </span>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border ${
              twoFactorEnabled
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400"
                : "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400"
            }`}
          >
            {twoFactorEnabled
              ? language === "bn" ? "সক্রিয়" : "Enabled"
              : language === "bn" ? "নিষ্ক্রিয়" : "Not Enabled"}
          </span>
        </div>

        {(setup2faNotice || ((userRole === "Admin" || userRole === "Volunteer") && !twoFactorEnabled)) && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold flex items-start gap-2">
            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
            <span>
              {language === "bn"
                ? `${userRole} অ্যাকাউন্টের অতিরিক্ত নিরাপত্তার জন্য অনুগ্রহ করে TOTP 2FA চালু করুন।`
                : `Security recommendation for ${userRole} accounts: enable Authenticator App 2FA to protect PII and moderation tools.`}
            </span>
          </div>
        )}

        <p className="text-xs text-[var(--text-secondary)]">
          {language === "bn"
            ? "Google Authenticator, Authy বা 1Password ব্যবহার করে ৬-ডিজিটের সময়-ভিত্তিক ওটিপি দিয়ে আপনার অ্যাকাউন্ট সুরক্ষিত করুন।"
            : "Protect your account with a 6-digit TOTP authenticator app (Google Authenticator, Authy, 1Password) plus single-use recovery codes."}
        </p>

        {tfaMsg && (
          <div
            className={`p-3 rounded-xl text-xs font-bold border ${
              tfaMsg.type === "ok"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500"
                : "bg-red-500/10 border-red-500/30 text-red-500"
            }`}
          >
            {tfaMsg.text}
          </div>
        )}

        {backupCodes && backupCodes.length > 0 && (
          <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/30 space-y-2.5">
            <p className="text-xs font-black text-emerald-600 dark:text-emerald-400">
              {language === "bn"
                ? "গুরুত্বপূর্ণ: নিচের এক-ব্যবহারযোগ্য ব্যাকআপ কোডগুলো নিরাপদে সংরক্ষণ করুন (আর দেখানো হবে না):"
                : "Save these single-use backup recovery codes securely (shown only once):"}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {backupCodes.map((code) => (
                <div
                  key={code}
                  className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-center font-mono text-xs font-bold text-[var(--text-primary)]"
                >
                  {code}
                </div>
              ))}
            </div>
          </div>
        )}

        {!twoFactorEnabled && !tfaSetupData && (
          <button
            type="button"
            disabled={tfaBusy}
            onClick={handleStart2faSetup}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold disabled:opacity-50 inline-flex items-center gap-1.5"
          >
            <ShieldCheck size={14} />
            <span>
              {tfaBusy
                ? language === "bn" ? "প্রস্তুত হচ্ছে..." : "Preparing..."
                : language === "bn" ? "2FA সেটআপ শুরু করুন" : "Setup Authenticator App"}
            </span>
          </button>
        )}

        {!twoFactorEnabled && tfaSetupData && (
          <form onSubmit={handleEnable2fa} className="p-4 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
              <div className="p-2 bg-white rounded-xl border border-slate-200 shrink-0">
                <img
                  src={tfaSetupData.qrDataUrl}
                  alt="2FA QR Code"
                  width={160}
                  height={160}
                  className="w-40 h-40"
                />
              </div>
              <div className="space-y-2.5 flex-1">
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  {language === "bn"
                    ? "১. অথেন্টিকেটর অ্যাপ দিয়ে QR কোড স্ক্যান করুন অথবা নিচের কীটি কপি করুন:"
                    : "1. Scan the QR code with your authenticator app, or enter this key manually:"}
                </p>
                <div className="flex items-center gap-2">
                  <code className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono font-bold break-all">
                    {tfaSetupData.secret}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopySecret(tfaSetupData.secret)}
                    className="p-1.5 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0"
                    title="Copy Secret Key"
                  >
                    {copiedSecret ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                    {language === "bn"
                      ? "২. নিশ্চিত করতে অ্যাপ থেকে ৬-ডিজিটের কোডটি দিন:"
                      : "2. Enter the 6-digit code from your app to activate:"}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={12}
                    value={tfaCode}
                    onChange={(e) => setTfaCode(e.target.value)}
                    placeholder="123456"
                    className="w-full sm:w-52 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono tracking-widest outline-none focus:border-red-500"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={tfaBusy}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50"
                  >
                    {tfaBusy
                      ? language === "bn" ? "যাচাই হচ্ছে..." : "Verifying..."
                      : language === "bn" ? "ভেরিফাই ও সক্রিয় করুন" : "Verify & Activate 2FA"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTfaSetupData(null);
                      setTfaCode("");
                    }}
                    className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-secondary)]"
                  >
                    {language === "bn" ? "বাতিল" : "Cancel"}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {twoFactorEnabled && !showDisable2fa && (
          <button
            type="button"
            onClick={() => {
              setShowDisable2fa(true);
              setTfaMsg(null);
            }}
            className="px-4 py-2 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 text-xs font-bold"
          >
            {language === "bn" ? "2FA বন্ধ করুন" : "Disable Two-Factor Authentication"}
          </button>
        )}

        {twoFactorEnabled && showDisable2fa && (
          <form onSubmit={handleDisable2fa} className="p-4 rounded-xl bg-[var(--bg-main)] border border-red-500/30 space-y-3">
            <p className="text-xs font-bold text-[var(--text-primary)]">
              {language === "bn"
                ? "2FA বন্ধ করতে আপনার পাসওয়ার্ড এবং একটি বৈধ TOTP/ব্যাকআপ কোড দিন:"
                : "Confirm your current password and a valid TOTP/backup code to disable 2FA:"}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="password"
                required
                value={disable2faPassword}
                onChange={(e) => setDisable2faPassword(e.target.value)}
                placeholder={language === "bn" ? "বর্তমান পাসওয়ার্ড" : "Current password"}
                className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs outline-none focus:border-red-500"
              />
              <input
                type="text"
                required
                value={disable2faCode}
                onChange={(e) => setDisable2faCode(e.target.value)}
                placeholder={language === "bn" ? "৬-ডিজিট বা ব্যাকআপ কোড" : "6-digit or backup code"}
                className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono outline-none focus:border-red-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={tfaBusy}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold disabled:opacity-50"
              >
                {tfaBusy
                  ? language === "bn" ? "বন্ধ হচ্ছে..." : "Disabling..."
                  : language === "bn" ? "2FA বন্ধ নিশ্চিত করুন" : "Confirm Disable 2FA"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDisable2fa(false);
                  setDisable2faPassword("");
                  setDisable2faCode("");
                }}
                className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-secondary)]"
              >
                {language === "bn" ? "বাতিল" : "Cancel"}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Change Password Card */}
      <form onSubmit={handleChangePassword} className="card-clinical p-6 border border-[var(--border-subtle)] space-y-4">
        <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold text-sm">
          <KeyRound size={16} className="text-blue-500" />
          <span>{language === "bn" ? "পাসওয়ার্ড পরিবর্তন করুন" : "Change Account Password"}</span>
        </div>

        {pwdMsg && (
          <div
            className={`p-3 rounded-xl text-xs font-bold border ${
              pwdMsg.type === "ok"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500"
                : "bg-red-500/10 border-red-500/30 text-red-500"
            }`}
          >
            {pwdMsg.text}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
              {language === "bn" ? "বর্তমান পাসওয়ার্ড" : "Current Password"}
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
              {language === "bn" ? "নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)" : "New Password (min 8 chars)"}
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={pwdLoading}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold disabled:opacity-50"
        >
          {pwdLoading
            ? language === "bn" ? "আপডেট হচ্ছে..." : "Updating..."
            : language === "bn" ? "পাসওয়ার্ড আপডেট করুন" : "Update Password"}
        </button>
      </form>

      {/* Danger Zone: Delete Account */}
      <div className="card-clinical p-6 border-2 border-red-500/30 bg-red-500/[0.03] space-y-3">
        <div className="flex items-center gap-2 text-red-500 font-bold text-sm">
          <AlertTriangle size={16} />
          <span>{language === "bn" ? "অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলুন" : "Danger Zone: Delete Account"}</span>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          {language === "bn"
            ? "অ্যাকাউন্ট ডিলিট করলে আপনার প্রোফাইল স্থায়ীভাবে মুছে যাবে এবং ডিরেক্টরি থেকে অপসারিত হবে।"
            : "Deleting your account permanently removes your profile from the donor network and signs you out."}
        </p>

        {!showDeleteConfirm ? (
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="px-4 py-2 rounded-xl border border-red-500/40 text-red-500 hover:bg-red-500/10 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Trash2 size={13} />
            <span>{language === "bn" ? "অ্যাকাউন্ট ডিলিট করুন" : "Delete My Account"}</span>
          </button>
        ) : (
          <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-red-500/30 space-y-3">
            {deleteError && <p className="text-xs font-bold text-red-500">{deleteError}</p>}
            <input
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder={language === "bn" ? "নিশ্চিত করতে আপনার পাসওয়ার্ড লিখুন" : "Enter current password to confirm"}
              className="w-full px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs outline-none focus:border-red-500"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deleteLoading}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold disabled:opacity-50"
              >
                {deleteLoading
                  ? language === "bn" ? "ডিলিট হচ্ছে..." : "Deleting..."
                  : language === "bn" ? "স্থায়ীভাবে ডিলিট নিশ্চিত করুন" : "Confirm Permanent Delete"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteError(null);
                }}
                className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-secondary)]"
              >
                {language === "bn" ? "বাতিল" : "Cancel"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
