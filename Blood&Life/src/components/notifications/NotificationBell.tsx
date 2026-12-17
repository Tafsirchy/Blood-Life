"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useLanguage } from "@/lib/i18n/context";
import {
  Bell,
  ShieldCheck,
  Heart,
  AlertCircle,
  CheckCircle2,
  Droplet,
  Lock,
  Info,
  Trash2,
  BellRing,
} from "lucide-react";
import Link from "next/link";
import {
  isPushSupported,
  getCurrentPushSubscription,
  subscribeToBrowserPush,
  unsubscribeFromBrowserPush,
} from "@/lib/notifications/pushClient";

interface NotificationItem {
  id: string;
  category: "MATCH" | "VERIFIED" | "PLEDGE" | "COOLDOWN" | "SECURITY" | "SYSTEM";
  titleEn: string;
  titleBn: string;
  messageEn: string;
  messageBn: string;
  link: string;
  isRead: boolean;
  createdAt: string;
}

function formatRelativeTime(dateStr: string, language: string): string {
  try {
    if (!dateStr) return language === "bn" ? "এইমাত্র" : "Just now";
    const parsedTime = new Date(dateStr).getTime();
    if (isNaN(parsedTime)) return language === "bn" ? "এইমাত্র" : "Just now";
    const diffMs = Date.now() - parsedTime;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (language === "bn") {
      if (diffMin < 1) return "এইমাত্র";
      if (diffMin < 60) return `${diffMin} মিনিট আগে`;
      if (diffHour < 24) return `${diffHour} ঘণ্টা আগে`;
      return `${diffDay} দিন আগে`;
    } else {
      if (diffMin < 1) return "Just now";
      if (diffMin < 60) return `${diffMin}m ago`;
      if (diffHour < 24) return `${diffHour}h ago`;
      return `${diffDay}d ago`;
    }
  } catch {
    return language === "bn" ? "এইমাত্র" : "Just now";
  }
}

export function NotificationBell() {
  const { language } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [pushEnabled, setPushEnabled] = useState<boolean>(false);
  const [pushBusy, setPushBusy] = useState<boolean>(false);

  const fetchNotifications = useCallback(async () => {
    try {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      const res = await fetch("/api/notifications");
      if (!res.ok) return;
      const data = await res.json();
      setIsAuthenticated(Boolean(data.authenticated));
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // Gracefully silent on failure
    }
  }, []);

  useEffect(() => {
    setMounted(true);
    fetchNotifications();
    getCurrentPushSubscription().then((sub) => setPushEnabled(Boolean(sub)));
  }, [fetchNotifications]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated, fetchNotifications]);

  const handleTogglePush = async () => {
    setPushBusy(true);
    try {
      if (pushEnabled) {
        await unsubscribeFromBrowserPush();
        setPushEnabled(false);
      } else {
        const res = await subscribeToBrowserPush();
        if (res.success) setPushEnabled(true);
        else if (res.error) alert(res.error);
      }
    } finally {
      setPushBusy(false);
    }
  };

  const markAllAsRead = async () => {
    try {
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "markAllRead" }),
      });
    } catch {
      // Revert if error
      fetchNotifications();
    }
  };

  const handleClearAll = async () => {
    try {
      setNotifications([]);
      setUnreadCount(0);
      await fetch("/api/notifications", { method: "DELETE" });
    } catch {
      fetchNotifications();
    }
  };

  const handleDeleteOne = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    const target = notifications.find((n) => n.id === id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    if (target && !target.isRead) {
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
    try {
      await fetch(`/api/notifications?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    } catch {
      fetchNotifications();
    }
  };

  const handleNotificationClick = async (item: NotificationItem) => {
    setIsOpen(false);
    if (!item.isRead) {
      try {
        setNotifications((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
        await fetch("/api/notifications", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: item.id }),
        });
      } catch {
        // silent
      }
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) fetchNotifications();
        }}
        className="min-w-[42px] min-h-[42px] rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--color-brand-red)] inline-flex items-center justify-center transition-colors relative"
        aria-label="Notifications"
      >
        <Bell size={18} />
        {mounted && unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex min-w-[20px] h-5 px-1 items-center justify-center rounded-full bg-[var(--brand-primary)] text-xs font-mono font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-2xl z-50 overflow-hidden">
          {/* Header */}
          <div className="p-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                {language === "bn" ? "নোটিফিকেশন সেন্টার" : "Emergency Alerts"}
              </span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-[var(--brand-primary)]/10 text-[var(--color-brand-red)] text-xs font-semibold">
                  {unreadCount} {language === "bn" ? "নতুন" : "new"}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="text-xs font-semibold text-[var(--color-brand-red)] hover:underline cursor-pointer"
                >
                  {language === "bn" ? "সবগুলো পড়া" : "Mark read"}
                </button>
              )}
              {notifications.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--color-brand-red)] cursor-pointer"
                >
                  {language === "bn" ? "সব মুছুন" : "Clear all"}
                </button>
              )}
            </div>
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-subtle)]">
            {notifications.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <CheckCircle2 size={30} className="text-emerald-600/60 dark:text-emerald-400/60 mx-auto" />
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  {language === "bn" ? "কোন নতুন নোটিফিকেশন নেই" : "No New Notifications"}
                </p>
                <p className="text-xs text-[var(--text-muted)] max-w-xs mx-auto leading-relaxed">
                  {language === "bn"
                    ? "জরুরী রক্তের আবেদন বা অঙ্গীকার সম্পর্কিত সকল আপডেট এখানে প্রদর্শিত হবে।"
                    : "Emergency blood matches, donor pledges, and case updates will appear here."}
                </p>
              </div>
            ) : (
              notifications.map((item) => (
                <Link
                  key={item.id}
                  href={item.link || "/dashboard"}
                  onClick={() => handleNotificationClick(item)}
                  className={`p-3.5 flex items-start gap-3 hover:bg-[var(--bg-main)] transition-colors block ${
                    !item.isRead ? "bg-[var(--brand-primary)]/[0.04]" : ""
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {item.category === "MATCH" && (
                      <div className="w-8 h-8 rounded-lg bg-[var(--brand-primary)]/10 text-[var(--color-brand-red)] flex items-center justify-center">
                        <Droplet size={15} />
                      </div>
                    )}
                    {item.category === "PLEDGE" && (
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                        <Heart size={15} />
                      </div>
                    )}
                    {item.category === "VERIFIED" && (
                      <div className="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                        <ShieldCheck size={15} />
                      </div>
                    )}
                    {item.category === "COOLDOWN" && (
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                        <Heart size={15} />
                      </div>
                    )}
                    {item.category === "SECURITY" && (
                      <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                        <Lock size={15} />
                      </div>
                    )}
                    {item.category === "SYSTEM" && (
                      <div className="w-8 h-8 rounded-lg bg-[var(--bg-main)] text-[var(--text-secondary)] border border-[var(--border-subtle)] flex items-center justify-center">
                        <Info size={15} />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <h5
                        className={`text-xs sm:text-sm truncate ${
                          !item.isRead
                            ? "font-bold text-[var(--text-primary)]"
                            : "font-semibold text-[var(--text-secondary)]"
                        }`}
                      >
                        {language === "bn" ? item.titleBn : item.titleEn}
                      </h5>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-xs text-[var(--text-muted)] font-medium">
                          {formatRelativeTime(item.createdAt, language)}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteOne(e, item.id)}
                          className="p-1.5 rounded text-[var(--text-muted)] hover:text-[var(--color-brand-red)] transition-colors"
                          aria-label={language === "bn" ? "মুছে ফেলুন" : "Delete notification"}
                          title={language === "bn" ? "মুছে ফেলুন" : "Delete notification"}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                      {language === "bn" ? item.messageBn : item.messageEn}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>

          <div className="p-3 bg-[var(--bg-main)] border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
            {mounted && isPushSupported() && isAuthenticated ? (
              <button
                type="button"
                disabled={pushBusy}
                onClick={handleTogglePush}
                className={`min-h-[36px] text-xs font-semibold inline-flex items-center gap-1.5 px-3 rounded-lg border transition-colors ${
                  pushEnabled
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400"
                    : "border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--color-brand-red)]"
                }`}
              >
                <BellRing size={13} />
                <span>
                  {pushBusy
                    ? "..."
                    : pushEnabled
                    ? language === "bn" ? "পুশ অ্যালার্ট চালু" : "Push Alerts On"
                    : language === "bn" ? "পুশ অ্যালার্ট চালু করুন" : "Enable Push"}
                </span>
              </button>
            ) : (
              <span />
            )}
            <Link
              href="/search"
              onClick={() => setIsOpen(false)}
              className="text-xs sm:text-sm font-semibold text-[var(--color-brand-red)] hover:underline"
            >
              {language === "bn" ? "সব জরুরী আবেদন →" : "Emergency Queue →"}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
