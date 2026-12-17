/**
 * Centralized Security Monitoring & Alerting Engine
 * Persists structured AuditLogs, emits SIEM-compatible JSON logs,
 * forwards critical incidents to optional SECURITY_WEBHOOK_URL,
 * and alerts Admins on high-severity security events.
 */

import crypto from "crypto";
import { connectDB } from "@/lib/db";
import { AuditLog } from "@/models/AuditLog";
import { Notification } from "@/models/Notification";
import { User } from "@/models/User";
import { AuditAction, AuditSeverity } from "@/types";
import { sendTransactionalEmail } from "@/lib/notifications/email";

export interface SecurityEventInput {
  action: AuditAction;
  severity?: AuditSeverity;
  performedBy: string;
  targetId: string;
  targetType: "DONOR" | "REQUEST" | "USER" | "FRAUD" | "INVENTORY" | "DONATION";
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
}

const DEFAULT_SEVERITY: Partial<Record<AuditAction, AuditSeverity>> = {
  TOKEN_REUSE_DETECTED: "critical",
  ROLE_CHANGE: "critical",
  USER_DELETED: "warn",
  ACCOUNT_DELETED: "warn",
  BRUTE_FORCE_BLOCKED: "warn",
  FRAUD_REVIEWED: "warn",
  LOGIN_FAILED: "warn",
  TWO_FACTOR_DISABLED: "warn",
  TWO_FACTOR_ENABLED: "info",
};

export async function recordSecurityEvent(event: SecurityEventInput) {
  const severity: AuditSeverity = event.severity || DEFAULT_SEVERITY[event.action] || "info";
  const timestamp = new Date().toISOString();

  // 1. Emit structured log for SIEM / cloud log drains (Datadog, Vercel, Axiom)
  if (severity === "critical" || severity === "warn") {
    const structured = {
      type: "SECURITY_EVENT",
      severity,
      action: event.action,
      performedBy: event.performedBy,
      targetId: event.targetId,
      targetType: event.targetType,
      ipAddress: event.ipAddress || "unknown",
      timestamp,
      metadata: event.metadata,
    };
    console.warn(`[SECURITY_MONITOR:${severity.toUpperCase()}]`, JSON.stringify(structured));
  }

  try {
    await connectDB();

    // 2. Persist immutable AuditLog
    await AuditLog.create({
      action: event.action,
      severity,
      performedBy: event.performedBy,
      targetId: event.targetId,
      targetType: event.targetType,
      ipAddress: event.ipAddress,
      userAgent: event.userAgent,
      metadata: event.metadata,
    });

    // 3. Escalate critical incidents to Admin in-app bell & optional security alert email
    if (severity === "critical") {
      const admins = await User.find({ role: "Admin", status: "Active" })
        .select("_id email")
        .limit(10)
        .lean();

      if (admins.length > 0) {
        const notifs = admins.map((a: any) => ({
          recipientId: String(a._id),
          category: "SECURITY" as const,
          titleEn: `🚨 Critical Security Event: ${event.action}`,
          titleBn: `🚨 জরুরি নিরাপত্তা সতর্কতা: ${event.action}`,
          messageEn: `Target ${event.targetType} (#${event.targetId.slice(-6)}) from IP ${event.ipAddress || "unknown"}.`,
          messageBn: `${event.targetType} (#${event.targetId.slice(-6)}) এ ক্রিটিক্যাল সিকিউরিটি ইভেন্ট শনাক্ত হয়েছে (IP: ${event.ipAddress || "unknown"})।`,
          link: "/dashboard",
          isRead: false,
        }));
        await Notification.insertMany(notifs, { ordered: false }).catch(() => {});
      }

      const alertRecipient = process.env.SECURITY_ALERT_EMAIL;
      if (alertRecipient) {
        await sendTransactionalEmail({
          to: alertRecipient,
          subject: `🚨 [SECURITY CRITICAL] ${event.action} — BLOOD&LIFE`,
          html: `<div style="font-family:monospace;padding:16px;border:2px solid #dc2626;border-radius:8px;">
            <h2 style="color:#dc2626;margin-top:0;">Security Incident Alert: ${event.action}</h2>
            <p><strong>Time:</strong> ${timestamp}</p>
            <p><strong>Actor:</strong> ${event.performedBy}</p>
            <p><strong>Target:</strong> ${event.targetType} (${event.targetId})</p>
            <p><strong>IP:</strong> ${event.ipAddress || "unknown"}</p>
            <pre style="background:#f8fafc;padding:10px;border-radius:6px;">${JSON.stringify(event.metadata || {}, null, 2)}</pre>
          </div>`,
        }).catch(() => {});
      }
    }

    // 4. Optional external SIEM / Slack / Discord webhook forwarding
    const webhookUrl = process.env.SECURITY_WEBHOOK_URL;
    if (webhookUrl && (severity === "critical" || severity === "warn")) {
      const payload = JSON.stringify({
        service: "blood-and-life",
        severity,
        action: event.action,
        performedBy: event.performedBy,
        targetId: event.targetId,
        targetType: event.targetType,
        ipAddress: event.ipAddress,
        timestamp,
        metadata: event.metadata,
      });

      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (process.env.SECURITY_WEBHOOK_SECRET) {
        const sig = crypto
          .createHmac("sha256", process.env.SECURITY_WEBHOOK_SECRET)
          .update(payload)
          .digest("hex");
        headers["X-Security-Signature-256"] = `sha256=${sig}`;
      }

      fetch(webhookUrl, { method: "POST", headers, body: payload }).catch(() => {});
    }
  } catch (err) {
    console.error("Security monitor write error:", err instanceof Error ? err.message : "unknown");
  }
}
