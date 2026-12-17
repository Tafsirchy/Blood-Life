"use client";

import React from "react";
import { WifiOff, PhoneCall, RefreshCw } from "lucide-react";
import Link from "next/link";

export default function OfflineFallbackPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex flex-col items-center justify-center p-6 text-center select-none">
      <div className="w-16 h-16 rounded-xl bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/25 text-[var(--color-brand-red)] flex items-center justify-center mb-5">
        <WifiOff size={32} />
      </div>

      <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-brand-red)] mb-1.5">
        Offline Emergency Mode • অফলাইন মোড
      </span>
      <h1 className="text-2xl sm:text-3xl font-bold mb-2 tracking-tight">
        ইন্টারনেট সংযোগ বিচ্ছিন্ন রয়েছে
      </h1>
      <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-md mx-auto mb-6 leading-relaxed">
        হাসপাতাল বা বেইজমেন্টে নেটওয়ার্ক না থাকলেও আপনি জরুরী পরিস্থিতিতে সরাসরি আমাদের হটলাইনে ফোন করতে পারেন।
      </p>

      {/* Offline Emergency Hotlines */}
      <div className="w-full max-w-sm p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] space-y-3 mb-6 text-left">
        <div className="text-xs font-semibold text-[var(--text-secondary)]">
          জরুরী পরিস্থিতিতে ডায়াল করুন:
        </div>
        <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/25">
          <div>
            <div className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">জাতীয় জরুরী সেবা</div>
            <div className="text-xs text-[var(--color-brand-red)] font-mono font-semibold">999 (ফ্রি)</div>
          </div>
          <a
            href="tel:999"
            className="min-h-[42px] px-3.5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <PhoneCall size={13} /> কল দিন
          </a>
        </div>
        <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)]">
          <div>
            <div className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">BLOOD&LIFE হেল্পলাইন</div>
            <div className="text-xs text-[var(--text-muted)] font-mono">+880 1800-BLOOD</div>
          </div>
          <a
            href="tel:+880180025663"
            className="min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[var(--surface-card)] transition-colors"
          >
            <PhoneCall size={13} /> কল দিন
          </a>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => window.location.reload()}
          className="min-h-[44px] px-5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors"
        >
          <RefreshCw size={15} />
          <span>পুনরায় চেষ্টা করুন (Retry)</span>
        </button>
        <Link
          href="/"
          className="min-h-[44px] px-5 rounded-xl border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] text-xs sm:text-sm font-semibold inline-flex items-center transition-colors"
        >
          হোমে ফিরে যান
        </Link>
      </div>
    </div>
  );
}
