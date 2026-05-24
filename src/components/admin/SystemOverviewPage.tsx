import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import {
  Server, Database, Shield, Settings, Save, RefreshCw, CheckCircle,
  AlertTriangle, ToggleLeft, ToggleRight, Hash, Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface Setting {
  key: string;
  value: any;
  description: string;
}

interface AuditEntry {
  id: string;
  admin_email: string;
  action: string;
  target_email: string | null;
  created_at: string;
}

const SETTING_META: Record<string, { label: string; type: "boolean" | "number" | "text"; icon: any }> = {
  max_predictions_per_day: { label: "Max Predictions / User / Day", type: "number", icon: Hash },
  allow_batch_prediction: { label: "Batch CSV Prediction", type: "boolean", icon: Activity },
  high_risk_alert_threshold: { label: "High-Risk Threshold (0–1)", type: "number", icon: AlertTriangle },
  maintenance_mode: { label: "Maintenance Mode", type: "boolean", icon: Settings },
  allow_new_signups: { label: "Allow New Signups", type: "boolean", icon: Shield },
};

export function SystemOverviewPage() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [editedSettings, setEditedSettings] = useState<Record<string, any>>({});
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [dbStats, setDbStats] = useState<any>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      // Settings
      const { data: sData } = await supabase
        .from("system_settings")
        .select("key, value, description")
        .order("key");
      if (sData) {
        setSettings(sData as Setting[]);
        const initial: Record<string, any> = {};
        for (const s of sData as Setting[]) {
          const meta = SETTING_META[s.key];
          if (meta?.type === "boolean") initial[s.key] = s.value === true || s.value === "true";
          else if (meta?.type === "number") initial[s.key] = Number(s.value);
          else initial[s.key] = s.value;
        }
        setEditedSettings(initial);
      }

      // Audit log
      const { data: aData } = await supabase
        .from("admin_audit_log")
        .select("id, admin_email, action, target_email, created_at")
        .order("created_at", { ascending: false })
        .limit(20);
      if (aData) setAudit(aData as AuditEntry[]);

      // DB stats via admin-analytics
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data: statsData } = await supabase.functions.invoke("admin-analytics", {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        if (statsData) setDbStats(statsData);
      }
    } catch (e: any) {
      showToast(e.message || "Failed to load", false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      for (const [key, value] of Object.entries(editedSettings)) {
        await supabase.from("system_settings").update({
          value: typeof value === "boolean" ? value : String(value),
          updated_at: new Date().toISOString(),
        }).eq("key", key);
      }
      showToast("Settings saved successfully", true);
      await fetchAll();
    } catch (e: any) {
      showToast(e.message || "Save failed", false);
    } finally {
      setSaving(false);
    }
  };

  const toggleBoolean = (key: string) => {
    setEditedSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground animate-pulse">Loading system...</p>
      </div>
    </div>
  );

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Toast */}
      {toast && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${toast.ok ? "bg-emerald-600" : "bg-destructive"}`}>
          {toast.ok ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          {toast.msg}
        </motion.div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Server className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">System Overview</h1>
            <p className="text-sm text-muted-foreground">Platform settings & health</p>
          </div>
        </div>
        <Button variant="outline" size="sm" className="gap-2 rounded-xl" onClick={fetchAll}>
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </Button>
      </div>

      {/* DB Stats */}
      {dbStats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total Users", value: dbStats.totalUsers, icon: "👥" },
            { label: "Predictions", value: dbStats.totalPredictions, icon: "📊" },
            { label: "High Risk", value: dbStats.highRisk, icon: "⚠️" },
            { label: "DB Region", value: "ap-south-1", icon: "🌏" },
          ].map(s => (
            <div key={s.label} className="bg-card rounded-xl border border-border/50 p-4 text-center">
              <div className="text-xl mb-1">{s.icon}</div>
              <div className="text-lg font-display font-bold text-foreground">{s.value}</div>
              <div className="text-xs text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* System Settings */}
      <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
          <h2 className="font-display font-semibold text-foreground flex items-center gap-2">
            <Settings className="w-4 h-4 text-primary" /> Platform Settings
          </h2>
          <Button size="sm" onClick={handleSave} disabled={saving} className="gap-2 rounded-xl">
            {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Save Changes
          </Button>
        </div>
        <div className="divide-y divide-border/40">
          {settings.map(s => {
            const meta = SETTING_META[s.key];
            if (!meta) return null;
            const currentVal = editedSettings[s.key];
            return (
              <div key={s.key} className="flex items-center justify-between px-6 py-4 hover:bg-muted/20 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center shrink-0">
                    <meta.icon className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">{meta.label}</div>
                    <div className="text-xs text-muted-foreground">{s.description}</div>
                  </div>
                </div>
                <div className="shrink-0 ml-4">
                  {meta.type === "boolean" ? (
                    <button onClick={() => toggleBoolean(s.key)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${currentVal ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                      {currentVal ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                      {currentVal ? "Enabled" : "Disabled"}
                    </button>
                  ) : (
                    <input
                      type="number"
                      step={meta.key === "high_risk_alert_threshold" ? "0.05" : "1"}
                      value={currentVal ?? ""}
                      onChange={e => setEditedSettings(prev => ({ ...prev, [s.key]: Number(e.target.value) }))}
                      className="w-24 px-3 py-1.5 rounded-xl border border-border/60 bg-muted/30 text-sm text-foreground text-center focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Audit Log */}
      <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-border/50">
          <h2 className="font-display font-semibold text-foreground flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" /> Admin Audit Log
            <span className="text-xs text-muted-foreground font-normal ml-1">Last 20 actions</span>
          </h2>
        </div>
        {audit.length === 0 ? (
          <div className="p-12 text-center text-sm text-muted-foreground">No admin actions recorded yet</div>
        ) : (
          <div className="divide-y divide-border/40">
            {audit.map(entry => (
              <div key={entry.id} className="flex items-center gap-4 px-6 py-3 hover:bg-muted/20 text-sm">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 text-xs font-bold text-primary">
                  {(entry.admin_email || "?")[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-medium text-foreground">{entry.admin_email || "Admin"}</span>
                  <span className="text-muted-foreground mx-1">·</span>
                  <span className="text-muted-foreground">{entry.action}</span>
                  {entry.target_email && (
                    <span className="text-muted-foreground"> → <strong className="text-foreground">{entry.target_email}</strong></span>
                  )}
                </div>
                <div className="text-xs text-muted-foreground shrink-0">
                  {new Date(entry.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
