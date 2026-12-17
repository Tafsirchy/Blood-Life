"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/i18n/context";
import { DIVISIONS, DISTRICTS } from "@/lib/geo/bangladeshData";
import { ClinicalDialog, ClinicalDialogClose } from "@/components/ui/ClinicalDialog";
import {
  Users,
  ShieldAlert,
  Lock,
  Unlock,
  Eye,
  Search,
  PlusCircle,
  Trash2,
  X,
  FileClock,
} from "lucide-react";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  bloodGroup: string;
  district: string;
  role: "Donor" | "Requester" | "Volunteer" | "Admin";
  status: "Active" | "Blocked";
  donations: number;
}

interface AuditLogItem {
  _id: string;
  action: string;
  severity?: "info" | "warn" | "critical";
  performedBy: string;
  targetId: string;
  targetType: string;
  ipAddress?: string;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export function AdminCommandCenter() {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<"users" | "logs">("users");
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [volunteerCount, setVolunteerCount] = useState(0);
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [criticalCount, setCriticalCount] = useState(0);
  const [severityFilter, setSeverityFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  // Create User Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    bloodGroup: "O+",
    division: "Dhaka",
    district: "Dhaka",
    upazila: "Dhanmondi",
    role: "Volunteer" as AdminUser["role"],
  });

  const loadUsers = async (overrideSearch?: string, overrideRole?: string) => {
    try {
      setLoading(true);
      const q = overrideSearch !== undefined ? overrideSearch : searchTerm;
      const r = overrideRole !== undefined ? overrideRole : roleFilter;
      const params = new URLSearchParams();
      if (q.trim()) params.set("search", q.trim());
      if (r !== "all") params.set("role", r);
      params.set("limit", "50");

      const res = await fetch(`/api/admin/users?${params.toString()}`);
      const data = await res.json();
      if (data.users) {
        setUsers(
          data.users.map((u: any) => ({
            id: u._id,
            name: u.name,
            email: u.email,
            phone: u.phone,
            bloodGroup: u.bloodGroup,
            district: u.district,
            role: u.role,
            status: u.status,
            donations: u.totalDonations || 0,
          }))
        );
        setTotalUsers(data.total ?? data.users.length);
        setVolunteerCount(data.volunteerCount ?? data.users.filter((u: any) => u.role === "Volunteer").length);
      }
    } catch (e) {
      console.error("Failed to load users:", e);
    } finally {
      setLoading(false);
    }
  };

  const loadLogs = async (overrideSeverity?: string, overrideAction?: string) => {
    try {
      const sev = overrideSeverity !== undefined ? overrideSeverity : severityFilter;
      const act = overrideAction !== undefined ? overrideAction : actionFilter;
      const params = new URLSearchParams({ limit: "40" });
      if (sev !== "all") params.set("severity", sev);
      if (act !== "all") params.set("action", act);

      const res = await fetch(`/api/admin/logs?${params.toString()}`);
      const data = await res.json();
      if (data.logs) setLogs(data.logs);
      if (typeof data.criticalCount === "number") setCriticalCount(data.criticalCount);
    } catch (e) {
      console.error("Failed to load audit logs:", e);
    }
  };

  React.useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  React.useEffect(() => {
    if (activeTab === "logs") loadLogs();
  }, [activeTab, severityFilter, actionFilter]);

  const handleToggleStatus = async (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    const newStatus = target.status === "Active" ? "Blocked" : "Active";
    setActionLoading(userId);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, status: newStatus }),
      });
      const data = await res.json();
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, status: newStatus } : u))
        );
      } else {
        alert(data.error || "Failed to update status");
      }
    } catch (e) {
      console.error("Error updating user status:", e);
    } finally {
      setActionLoading(null);
    }
  };

  const handleRoleChange = async (userId: string, newRole: AdminUser["role"]) => {
    setActionLoading(userId);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: newRole }),
      });
      const data = await res.json();
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
        );
      } else {
        alert(data.error || "Failed to update role");
      }
    } catch (e) {
      console.error("Error updating user role:", e);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteUser = async (userId: string, name: string) => {
    const msg =
      language === "bn"
        ? `আপনি কি নিশ্চিত যে "${name}" অ্যাকাউন্টটি স্থায়ীভাবে মুছে ফেলতে চান?`
        : `Permanently delete user account "${name}"?`;
    if (!window.confirm(msg)) return;
    setActionLoading(userId);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u.id !== userId));
        setTotalUsers((prev) => Math.max(0, prev - 1));
      } else {
        alert(data.error || "Failed to delete user");
      }
    } catch {
      alert("Network error while deleting user");
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create user");
      setShowCreateModal(false);
      setCreateForm({
        name: "",
        email: "",
        phone: "",
        password: "",
        bloodGroup: "O+",
        division: "Dhaka",
        district: "Dhaka",
        upazila: "Dhanmondi",
        role: "Volunteer",
      });
      await loadUsers();
    } catch (err: any) {
      setCreateError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.district.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const modalDistricts = DISTRICTS.filter(
    (d) => d.division.toLowerCase() === createForm.division.toLowerCase()
  );

  return (
    <div className="space-y-6">
      {/* Top Admin Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Users size={20} />
          </div>
          <div>
            <span className="text-2xl font-mono font-bold tabular-nums text-[var(--text-primary)] block">{totalUsers}</span>
            <span className="text-xs text-[var(--text-muted)]">
              {language === "bn" ? "মোট নিবন্ধিত ব্যবহারকারী" : "Total Users"}
            </span>
          </div>
        </div>

        <div className="p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldAlert size={20} />
          </div>
          <div>
            <span className="text-2xl font-mono font-bold tabular-nums text-[var(--text-primary)] block">{volunteerCount}</span>
            <span className="text-xs text-[var(--text-muted)]">
              {language === "bn" ? "ভেরিফাইড ভলান্টিয়ার" : "Active Volunteers"}
            </span>
          </div>
        </div>

        <div className="p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[var(--brand-primary)]/10 text-[var(--color-brand-red)] flex items-center justify-center shrink-0">
            <Eye size={20} />
          </div>
          <div>
            <span className="text-2xl font-mono font-bold tabular-nums text-[var(--text-primary)] block">100%</span>
            <span className="text-xs text-[var(--text-muted)]">
              {language === "bn" ? "প্রাইভেসি অডিট লগ সংরক্ষণ" : "Audit Shield Active"}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs + Create Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors ${
              activeTab === "users"
                ? "bg-[var(--brand-primary)] text-white"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-main)]"
            }`}
          >
            <Users size={15} />
            <span>{language === "bn" ? "ব্যবহারকারী তালিকা" : "User Management"}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("logs")}
            className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors ${
              activeTab === "logs"
                ? "bg-[var(--brand-primary)] text-white"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-main)]"
            }`}
          >
            <FileClock size={15} />
            <span>{language === "bn" ? "সিকিউরিটি অডিট লগ" : "Audit Logs"}</span>
            {criticalCount > 0 && (
              <span className="ml-1 px-2 py-0.5 rounded-full bg-white/20 text-white text-xs font-mono font-bold">
                {criticalCount}
              </span>
            )}
          </button>
        </div>

        {activeTab === "users" && (
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="min-h-[42px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <PlusCircle size={15} />
            <span>{language === "bn" ? "নতুন ইউজার / ভলান্টিয়ার" : "Create User"}</span>
          </button>
        )}
      </div>

      {activeTab === "users" ? (
        <div className="rounded-xl bg-[var(--bg-surface)] p-5 sm:p-6 border border-[var(--border-subtle)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
              {language === "bn" ? "ব্যবহারকারী ব্যবস্থাপনা ও রোল নির্ধারণ" : "User Management & Role Elevation"}
            </h3>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs sm:text-sm font-semibold outline-none focus:border-[var(--brand-primary)]"
              >
                <option value="all">{language === "bn" ? "সকল রোল" : "All Roles"}</option>
                <option value="Donor">Donor</option>
                <option value="Requester">Requester</option>
                <option value="Volunteer">Volunteer</option>
                <option value="Admin">Admin</option>
              </select>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadUsers();
                }}
                className="relative w-full sm:w-64"
              >
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  placeholder={language === "bn" ? "নাম, ইমেইল বা জেলা..." : "Filter users..."}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full min-h-[42px] pl-9 pr-3 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs sm:text-sm outline-none focus:border-[var(--brand-primary)]"
                />
              </form>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="py-8 text-center text-sm text-[var(--text-muted)]">Loading users...</div>
            ) : (
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] text-xs">
                    <th className="pb-3 font-semibold uppercase tracking-wider">User</th>
                    <th className="pb-3 font-semibold uppercase tracking-wider">Blood</th>
                    <th className="pb-3 font-semibold uppercase tracking-wider">District</th>
                    <th className="pb-3 font-semibold uppercase tracking-wider">Role</th>
                    <th className="pb-3 font-semibold uppercase tracking-wider">Status</th>
                    <th className="pb-3 font-semibold uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-[var(--bg-main)] transition-colors">
                      <td className="py-3 font-medium">
                        <div className="font-semibold text-[var(--text-primary)]">{u.name}</div>
                        <div className="text-xs text-[var(--text-muted)]">{u.email}</div>
                      </td>
                      <td className="py-3 font-mono font-bold text-[var(--color-brand-red)]">{u.bloodGroup}</td>
                      <td className="py-3 text-[var(--text-secondary)]">{u.district}</td>
                      <td className="py-3">
                        <select
                          disabled={actionLoading === u.id}
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value as AdminUser["role"])}
                          className="min-h-[38px] px-2.5 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs font-semibold outline-none"
                        >
                          <option value="Donor">Donor</option>
                          <option value="Requester">Requester</option>
                          <option value="Volunteer">Volunteer</option>
                          <option value="Admin">Admin</option>
                        </select>
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                            u.status === "Active"
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                              : "bg-[var(--brand-primary)]/10 text-[var(--color-brand-red)]"
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            disabled={actionLoading === u.id}
                            onClick={() => handleToggleStatus(u.id)}
                            className="min-h-[38px] px-3 rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] text-xs font-semibold transition-colors"
                          >
                            {u.status === "Active" ? (
                              <span className="text-[var(--color-brand-red)] flex items-center gap-1">
                                <Lock size={12} /> Block
                              </span>
                            ) : (
                              <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                <Unlock size={12} /> Unblock
                              </span>
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={actionLoading === u.id}
                            onClick={() => handleDeleteUser(u.id, u.name)}
                            className="min-w-[38px] min-h-[38px] rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--color-brand-red)] hover:bg-[var(--brand-primary)]/10 inline-flex items-center justify-center transition-colors"
                            aria-label={`Delete ${u.name}`}
                            title={language === "bn" ? "স্থায়ীভাবে ডিলিট করুন" : "Delete User"}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-[var(--bg-surface)] p-5 sm:p-6 border border-[var(--border-subtle)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                {language === "bn" ? "সিস্টেম সিকিউরিটি ও অ্যাকশন অডিট লগ" : "Recent Security & CRUD Audit Logs"}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                {language === "bn"
                  ? `মোট ক্রিটিক্যাল ইভেন্ট: ${criticalCount}`
                  : `Critical security events recorded: ${criticalCount}`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs sm:text-sm font-semibold outline-none"
              >
                <option value="all">{language === "bn" ? "সব মাত্রা" : "All Severities"}</option>
                <option value="critical">Critical</option>
                <option value="warn">Warn</option>
                <option value="info">Info</option>
              </select>
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs sm:text-sm font-semibold outline-none"
              >
                <option value="all">{language === "bn" ? "সব ইভেন্ট" : "All Actions"}</option>
                <option value="TOKEN_REUSE_DETECTED">TOKEN_REUSE_DETECTED</option>
                <option value="BRUTE_FORCE_BLOCKED">BRUTE_FORCE_BLOCKED</option>
                <option value="LOGIN_FAILED">LOGIN_FAILED</option>
                <option value="LOGIN_SUCCESS">LOGIN_SUCCESS</option>
                <option value="TWO_FACTOR_ENABLED">TWO_FACTOR_ENABLED</option>
                <option value="TWO_FACTOR_DISABLED">TWO_FACTOR_DISABLED</option>
                <option value="ROLE_CHANGE">ROLE_CHANGE</option>
                <option value="ACCOUNT_STATUS_CHANGE">ACCOUNT_STATUS_CHANGE</option>
                <option value="FRAUD_REVIEWED">FRAUD_REVIEWED</option>
                <option value="CONTACT_REVEAL">CONTACT_REVEAL</option>
                <option value="DONATION_VERIFIED">DONATION_VERIFIED</option>
                <option value="ADMIN_CREATE_USER">ADMIN_CREATE_USER</option>
                <option value="ADMIN_DELETE_USER">ADMIN_DELETE_USER</option>
              </select>
            </div>
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {logs.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] py-6 text-center">No audit logs recorded yet.</p>
            ) : (
              logs.map((log) => {
                const sev = log.severity || "info";
                const sevStyle =
                  sev === "critical"
                    ? "bg-[var(--brand-primary)] text-white"
                    : sev === "warn"
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30"
                    : "bg-[var(--surface-card)] text-[var(--text-secondary)]";
                return (
                  <div
                    key={log._id}
                    className="p-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2 py-0.5 rounded font-mono font-bold uppercase text-xs ${sevStyle}`}>
                        {sev}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[var(--brand-primary)]/10 text-[var(--color-brand-red)] font-mono font-semibold text-xs">
                        {log.action}
                      </span>
                      <span className="font-semibold text-[var(--text-primary)]">{log.targetType}</span>
                      <span className="text-[var(--text-muted)] font-mono text-xs">#{log.targetId.slice(-6)}</span>
                      {log.ipAddress && (
                        <span className="text-xs font-mono text-[var(--text-muted)] bg-[var(--bg-surface)] px-2 py-0.5 rounded">
                          IP: {log.ipAddress}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-[var(--text-muted)] shrink-0">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Create User Modal */}
      <ClinicalDialog
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        size="lg"
        ariaLabelledBy="create-user-modal-title"
        panelClassName="p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3.5">
          <h3 id="create-user-modal-title" className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
            {language === "bn" ? "নতুন অ্যাকাউন্ট তৈরি করুন" : "Create New Platform User"}
          </h3>
          <ClinicalDialogClose onClick={() => setShowCreateModal(false)} ariaLabel="Close create user dialog" />
        </div>

        {createError && (
          <div className="p-3 rounded-xl bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/25 text-[var(--color-brand-red)] text-xs sm:text-sm font-semibold">
            {createError}
          </div>
        )}

        <form onSubmit={handleCreateUser} className="space-y-4 text-xs sm:text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Full Name *"
              aria-label="Full Name"
              value={createForm.name}
              onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[var(--brand-primary)]"
            />
            <input
              type="email"
              required
              placeholder="Email *"
              aria-label="Email"
              value={createForm.email}
              onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[var(--brand-primary)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Phone (11 digits) *"
              aria-label="Phone"
              value={createForm.phone}
              onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm outline-none font-mono focus:border-[var(--brand-primary)]"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Password (min 8, letter+digit) *"
              aria-label="Password"
              value={createForm.password}
              onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[var(--brand-primary)]"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <select
              aria-label="Blood Group"
              value={createForm.bloodGroup}
              onChange={(e) => setCreateForm({ ...createForm, bloodGroup: e.target.value })}
              className="min-h-[44px] px-3 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm font-mono font-bold focus:outline-none focus:border-[var(--brand-primary)]"
            >
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <select
              aria-label="User Role"
              value={createForm.role}
              onChange={(e) => setCreateForm({ ...createForm, role: e.target.value as AdminUser["role"] })}
              className="min-h-[44px] px-3 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm font-semibold focus:outline-none focus:border-[var(--brand-primary)]"
            >
              <option value="Donor">Donor</option>
              <option value="Requester">Requester</option>
              <option value="Volunteer">Volunteer</option>
              <option value="Admin">Admin</option>
            </select>
            <select
              aria-label="Division"
              value={createForm.division}
              onChange={(e) => {
                const nextDiv = e.target.value;
                const first = DISTRICTS.find((d) => d.division.toLowerCase() === nextDiv.toLowerCase()) || DISTRICTS[0];
                setCreateForm({
                  ...createForm,
                  division: nextDiv,
                  district: first.nameEn,
                  upazila: first.upazilas[0] || "Sadar",
                });
              }}
              className="min-h-[44px] px-3 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm font-medium focus:outline-none focus:border-[var(--brand-primary)]"
            >
              {DIVISIONS.map((d) => (
                <option key={d.id} value={d.nameEn}>{d.nameEn}</option>
              ))}
            </select>
            <select
              aria-label="District"
              value={createForm.district}
              onChange={(e) => {
                const nextDist = e.target.value;
                const obj = DISTRICTS.find((d) => d.nameEn === nextDist);
                setCreateForm({
                  ...createForm,
                  district: nextDist,
                  upazila: obj?.upazilas[0] || "Sadar",
                });
              }}
              className="min-h-[44px] px-3 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-sm font-medium focus:outline-none focus:border-[var(--brand-primary)]"
            >
              {modalDistricts.map((d) => (
                <option key={d.id} value={d.nameEn}>{d.nameEn}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="min-h-[44px] px-4 rounded-xl border border-[var(--border-strong)] text-xs sm:text-sm text-[var(--text-secondary)] font-semibold hover:bg-[var(--bg-main)] transition-colors"
            >
              {language === "bn" ? "বাতিল" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={creating}
              className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-50 transition-colors"
            >
              {creating ? "Creating..." : "Create Account"}
            </button>
          </div>
        </form>
      </ClinicalDialog>
    </div>
  );
}
