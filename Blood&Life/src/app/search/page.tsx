"use client";

import React, { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { EmergencyFooter } from "@/components/home/EmergencyFooter";
import { DualSearchFeed } from "@/components/search/DualSearchFeed";
import { SosBroadcastModal } from "@/components/requests/SosBroadcastModal";
import { useLanguage } from "@/lib/i18n/context";
import { Droplet } from "lucide-react";

export default function SearchPage() {
  const { language } = useLanguage();
  const [isSosOpen, setIsSosOpen] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("openSos") === "true" || params.get("sos") === "true") {
        setIsSosOpen(true);
      }
    } catch {
      // fallback
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-primary)]">
      {/* Global Unified Responsive Navbar */}
      <Navbar onOpenSos={() => setIsSosOpen(true)} />

      {/* Main Search Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-7">
        <div className="space-y-2.5 max-w-2xl">
          <div className="editorial-rule-crimson" aria-hidden="true" />
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {language === "bn" ? "রক্তদাতা ও জরুরী আবেদন খুঁজুন" : "Find Blood Donors & Emergency Cases"}
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            {language === "bn"
              ? "৬৪ জেলার যাচাইকৃত স্বেচ্ছাসেবী রক্তদাতা এবং হাসপাতালের জরুরি রোগীদের সরাসরি লাইভ তালিকা।"
              : "Search verified voluntary donors and live ICU transfusion cases across Bangladesh."}
          </p>
        </div>

        <DualSearchFeed />
      </main>

      {/* Footer */}
      <EmergencyFooter />

      {/* SOS Modal */}
      <SosBroadcastModal
        isOpen={isSosOpen}
        onClose={() => setIsSosOpen(false)}
      />
    </div>
  );
}
