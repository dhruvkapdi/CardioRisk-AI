import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users, AlertTriangle, CheckCircle, Shield, ShieldOff,
  Trash2, X, Search, Crown, UserCheck, UserX, Phone, Mail,
  ChevronDown, Eye, MoreVertical
} from "lucide-react";

interface UserRow {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  created_at: string;
  role: string;
  predictionCount: number;
  highRiskCount: number;
}

function getInitials(name: string) {
  return name.split(" ").filter(Boolean).map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

const AVATAR_COLORS = [
  "bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
  "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300",
  "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
  "bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300",
];

type ActionType = "promote" | "demote" | "delete" | null;

function ConfirmModal({ action, user, onConfirm, onCancel, loading }: {
  action: ActionType; user: UserRow; onConfirm: () => void; onCancel: () => void; loading: boolean;
}) {
  const config = {
    promote: { title: "Promote to Admin", desc: `Grant ${user.full_name || user.email} full admin access?`, color: "text-amber-600", icon: Crown },
    demote: { title: "Remove Admin Role", desc: `Remove admin privileges from ${user.full_name || user.email}?`, color: "text-muted-foreground", icon: ShieldOff },
    delete: { title: "Delete User", desc: `Permanently delete ${user.full_name || user.email} and ALL their data? This cannot be undone.`, color: "text-destructive", icon: Trash2 },
  };
  if (!action) return null;
  const cfg = config[action];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onCancel}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} onClick={e => e.stopPropagation()}
        className="bg-card rounded-2xl border border-border/50 shadow-2xl w-full max-w-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${action === "delete" ? "bg-destructive/10" : "bg-amber-500/10"}`}>
            <cfg.icon className={`w-5 h-5 ${cfg.color}`} />
          </div>
          <div>
            <h3 className="font-display font-bold text-foreground">{cfg.title}</h3>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mb-6 leading-relaxed">{cfg.desc}</p>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onCancel} className="flex-1 rounded-xl">Cancel</Button>
          <Button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 rounded-xl ${action === "delete" ? "bg-destructive hover:bg-destructive/90" : action === "promote" ? "bg-amber-500 hover:bg-amber-600" : ""}`}
          >
            {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : cfg.title}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

export function UserManagementPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [confirmAction, setConfirmAction] = useState<{ action: ActionType; user: UserRow } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { setError("Not authenticated"); return; }
      const { data: result, error: fnErr } = await supabase.functions.invoke("admin-analytics", {
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: { action: "users" },
      });
      if (fnErr) throw fnErr;
      if (result?.error) setError(result.error);
      else setUsers(result?.users || []);
    } catch (e: any) {
      setError(e.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleAction = async () => {
    if (!confirmAction) return;
    const { action, user } = confirmAction;
    setActionLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      if (action === "promote" || action === "demote") {
        const newRole = action === "promote" ? "admin" : "user";
        // Upsert user_roles
        const { error } = await supabase.from("user_roles").upsert(
          { user_id: user.id, role: newRole as any },
          { onConflict: "user_id" }
        );
        if (error) throw error;
        showToast(`${user.full_name || user.email} is now ${newRole === "admin" ? "an Admin" : "a User"}`, true);
      }

      if (action === "delete") {
        // Delete all user data then the auth user via admin function
        await supabase.from("prediction_history").delete().eq("user_id", user.id);
        await supabase.from("health_profiles").delete().eq("user_id", user.id);
        await supabase.from("user_profiles").delete().eq("id", user.id);
        await supabase.from("user_roles").delete().eq("user_id", user.id);
        // Note: deleting from auth.users requires service_role — handled via edge function
        const { error } = await supabase.functions.invoke("admin-analytics", {
          headers: { Authorization: `Bearer ${session.access_token}` },
          body: { action: "delete_user", user_id: user.id },
        });
        if (error) throw error;
        showToast(`${user.full_name || user.email} deleted`, true);
      }

      await fetchUsers();
    } catch (e: any) {
      showToast(e.message || "Action failed", false);
    } finally {
      setActionLoading(false);
      setConfirmAction(null);
    }
  };

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    return !q || (u.full_name?.toLowerCase().includes(q)) || (u.email?.toLowerCase().includes(q)) || (u.phone?.includes(q));
  });

  const totalAdmins = users.filter(u => u.role === "admin").length;
  const totalHighRisk = users.reduce((s, u) => s + (u.highRiskCount || 0), 0);

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground animate-pulse">Loading users...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="p-8">
      <div className="bg-destructive/5 border border-destructive/20 rounded-2xl p-8 text-center">
        <p className="text-destructive font-medium">{error}</p>
      </div>
    </div>
  );

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${toast.ok ? "bg-emerald-600" : "bg-destructive"}`}>
            {toast.ok ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Users className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">User Management</h1>
          <p className="text-sm text-muted-foreground">{users.length} registered users · {totalAdmins} admins · {totalHighRisk} high-risk predictions</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Users", value: users.length, color: "text-primary", bg: "bg-primary/5 border-primary/20" },
          { label: "Admins", value: totalAdmins, color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-500/5 border-amber-500/20" },
          { label: "High Risk", value: totalHighRisk, color: "text-destructive", bg: "bg-destructive/5 border-destructive/20" },
          { label: "Total Predictions", value: users.reduce((s, u) => s + (u.predictionCount || 0), 0), color: "text-foreground", bg: "bg-muted/40 border-border/40" },
        ].map(s => (
          <div key={s.label} className={`rounded-xl border p-4 text-center ${s.bg}`}>
            <div className={`text-2xl font-display font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, email or phone..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border/60 bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      {/* User cards */}
      <div className="space-y-3">
        {filtered.map((u, i) => {
          const displayName = u.full_name || u.email?.split("@")[0] || "Unknown";
          const initials = getInitials(displayName);
          const isAdmin = u.role === "admin";
          const menuOpen = openMenuId === u.id;

          return (
            <motion.div key={u.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="bg-card rounded-2xl border border-border/50 p-4 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow relative">
              {/* Avatar */}
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}>
                {initials}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-foreground text-sm">{u.full_name || <span className="italic text-muted-foreground">No name</span>}</span>
                  {isAdmin && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400">
                      <Crown className="w-2.5 h-2.5" /> Admin
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                  {u.email && <span className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="w-3 h-3" />{u.email}</span>}
                  {u.phone && <span className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="w-3 h-3" />{u.phone}</span>}
                </div>
              </div>

              {/* Stats */}
              <div className="hidden sm:flex items-center gap-5 shrink-0 text-center">
                <div>
                  <div className="text-xs text-muted-foreground">Predictions</div>
                  <div className="text-sm font-bold text-foreground">{u.predictionCount || 0}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">High Risk</div>
                  <div className={`text-sm font-bold ${(u.highRiskCount || 0) > 0 ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"}`}>{u.highRiskCount || 0}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Joined</div>
                  <div className="text-xs text-foreground">{new Date(u.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" })}</div>
                </div>
              </div>

              {/* Actions menu */}
              <div className="relative shrink-0">
                <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9" onClick={() => setOpenMenuId(menuOpen ? null : u.id)}>
                  <MoreVertical className="w-4 h-4" />
                </Button>
                <AnimatePresence>
                  {menuOpen && (
                    <motion.div initial={{ opacity: 0, scale: 0.95, y: -5 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -5 }}
                      className="absolute right-0 top-full mt-1 z-20 bg-card border border-border/60 rounded-xl shadow-xl overflow-hidden w-48 py-1">
                      {!isAdmin ? (
                        <button onClick={() => { setOpenMenuId(null); setConfirmAction({ action: "promote", user: u }); }}
                          className="flex items-center gap-2.5 w-full px-3 py-2.5 text-sm text-amber-600 hover:bg-amber-500/5 transition-colors">
                          <Crown className="w-4 h-4" /> Promote to Admin
                        </button>
                      ) : (
                        <button onClick={() => { setOpenMenuId(null); setConfirmAction({ action: "demote", user: u }); }}
                          className="flex items-center gap-2.5 w-full px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted transition-colors">
                          <ShieldOff className="w-4 h-4" /> Remove Admin Role
                        </button>
                      )}
                      <div className="border-t border-border/50 my-1" />
                      <button onClick={() => { setOpenMenuId(null); setConfirmAction({ action: "delete", user: u }); }}
                        className="flex items-center gap-2.5 w-full px-3 py-2.5 text-sm text-destructive hover:bg-destructive/5 transition-colors">
                        <Trash2 className="w-4 h-4" /> Delete User
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm">{search ? `No users matching "${search}"` : "No users found"}</p>
          </div>
        )}
      </div>

      {/* Click outside to close menu */}
      {openMenuId && <div className="fixed inset-0 z-10" onClick={() => setOpenMenuId(null)} />}

      {/* Confirm modal */}
      {confirmAction && (
        <ConfirmModal
          action={confirmAction.action}
          user={confirmAction.user}
          onConfirm={handleAction}
          onCancel={() => setConfirmAction(null)}
          loading={actionLoading}
        />
      )}
    </div>
  );
}
