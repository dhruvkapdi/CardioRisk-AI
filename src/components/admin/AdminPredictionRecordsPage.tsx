import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, AlertTriangle, CheckCircle, ChevronDown, ChevronRight,
  X, User, Activity, Heart, TrendingUp, TrendingDown, Calendar,
  Droplets, Cigarette, Wine, Dumbbell, Stethoscope, BarChart2
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, BarChart, Bar, Cell
} from "recharts";

interface PredictionRow {
  id: string;
  user_email: string | null;
  user_full_name: string | null;
  profile_name: string | null;
  age: number;
  gender: number;
  bmi: number;
  ap_hi: number;
  ap_lo: number;
  cholesterol: number;
  glucose: number;
  smoke: number;
  alco: number;
  active: number;
  prediction: string;
  probability: number;
  created_at: string;
}

interface GroupedUser {
  email: string;
  fullName: string | null;
  predictions: PredictionRow[];
  highRiskCount: number;
  latestRisk: number;
  latestPrediction: string;
}

function getInitials(name: string) {
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

const AVATAR_COLORS = [
  "bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
  "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300",
  "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
  "bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300",
];

function PatientDetailModal({ user, onClose }: { user: GroupedUser; onClose: () => void }) {
  const sorted = [...user.predictions].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  const latest = sorted[sorted.length - 1];

  const trendData = sorted.map(p => ({
    date: new Date(p.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    risk: Math.round(Number(p.probability)),
    bp_sys: p.ap_hi,
    bp_dia: p.ap_lo,
    bmi: Number(p.bmi),
  }));

  const avgRisk = Math.round(sorted.reduce((s, p) => s + Number(p.probability), 0) / sorted.length);
  const maxRisk = Math.max(...sorted.map(p => Math.round(Number(p.probability))));
  const latestRisk = Math.round(Number(latest.probability) * 100);
  const isHigh = latest.prediction === "High Risk";

  const vitals = [
    { label: "Age", value: `${latest.age} yrs`, icon: User },
    { label: "Gender", value: latest.gender === 1 ? "Male" : "Female", icon: User },
    { label: "BMI", value: Number(latest.bmi).toFixed(1), icon: Activity },
    { label: "Systolic BP", value: `${latest.ap_hi} mmHg`, icon: Heart },
    { label: "Diastolic BP", value: `${latest.ap_lo} mmHg`, icon: Heart },
    { label: "Cholesterol", value: ["Normal", "Above Normal", "High"][latest.cholesterol - 1] || "—", icon: Droplets },
    { label: "Glucose", value: ["Normal", "Above Normal", "High"][latest.glucose - 1] || "—", icon: Droplets },
    { label: "Smoker", value: latest.smoke ? "Yes" : "No", icon: Cigarette },
    { label: "Alcohol", value: latest.alco ? "Yes" : "No", icon: Wine },
    { label: "Active", value: latest.active ? "Yes" : "No", icon: Dumbbell },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", duration: 0.4 }}
          onClick={e => e.stopPropagation()}
          className="bg-card rounded-2xl border border-border/50 shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className={`p-6 border-b border-border/50 flex items-start justify-between ${isHigh ? "bg-destructive/5" : "bg-emerald-500/5"}`}>
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-bold shrink-0 ${AVATAR_COLORS[0]}`}>
                {user.fullName ? getInitials(user.fullName) : user.email[0].toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-display font-bold text-foreground">
                  {user.fullName || "Unknown User"}
                </h2>
                <p className="text-sm text-muted-foreground">{user.email}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${isHigh ? "bg-destructive/10 text-destructive" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"}`}>
                    {isHigh ? <AlertTriangle className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />}
                    Latest: {latest.prediction}
                  </span>
                  <span className="text-xs text-muted-foreground">{user.predictions.length} prediction{user.predictions.length !== 1 ? "s" : ""}</span>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Risk summary cards */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Latest Risk", value: `${latestRisk}%`, color: latestRisk >= 50 ? "text-destructive" : "text-emerald-600 dark:text-emerald-400" },
                { label: "Average Risk", value: `${avgRisk}%`, color: avgRisk >= 50 ? "text-destructive" : "text-foreground" },
                { label: "Peak Risk", value: `${maxRisk}%`, color: maxRisk >= 50 ? "text-destructive" : "text-foreground" },
              ].map((s) => (
                <div key={s.label} className="bg-muted/30 rounded-xl p-4 text-center border border-border/40">
                  <div className={`text-2xl font-display font-bold ${s.color}`}>{s.value}</div>
                  <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Risk Trend Chart */}
            {trendData.length >= 2 && (
              <div className="space-y-3">
                <h3 className="font-semibold text-foreground flex items-center gap-2 text-sm">
                  <TrendingUp className="w-4 h-4 text-primary" /> Cardiovascular Risk Trend
                </h3>
                <div className="bg-muted/20 rounded-xl p-4 border border-border/40">
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={trendData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                      <XAxis dataKey="date" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                      <YAxis domain={[0, 100]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} tickFormatter={v => `${v}%`} />
                      <Tooltip
                        contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 10, fontSize: 12 }}
                        formatter={(v: number) => [`${v}%`, "Risk"]}
                      />
                      <ReferenceLine y={50} stroke="hsl(var(--destructive))" strokeDasharray="4 4" strokeOpacity={0.5} />
                      <Area type="monotone" dataKey="risk" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#riskGrad)" dot={{ fill: "hsl(var(--primary))", r: 4 }} activeDot={{ r: 6 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Blood Pressure Chart */}
            {trendData.length >= 2 && (
              <div className="space-y-3">
                <h3 className="font-semibold text-foreground flex items-center gap-2 text-sm">
                  <Heart className="w-4 h-4 text-destructive" /> Blood Pressure History
                </h3>
                <div className="bg-muted/20 rounded-xl p-4 border border-border/40">
                  <ResponsiveContainer width="100%" height={160}>
                    <BarChart data={trendData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                      <XAxis dataKey="date" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                      <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 10, fontSize: 12 }} />
                      <Bar dataKey="bp_sys" name="Systolic" fill="hsl(var(--destructive))" opacity={0.7} radius={[4, 4, 0, 0]} />
                      <Bar dataKey="bp_dia" name="Diastolic" fill="hsl(var(--primary))" opacity={0.7} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="flex gap-4 mt-2 justify-center">
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className="w-3 h-3 rounded bg-destructive/70" /> Systolic</span>
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className="w-3 h-3 rounded bg-primary/70" /> Diastolic</span>
                  </div>
                </div>
              </div>
            )}

            {/* Latest vitals grid */}
            <div className="space-y-3">
              <h3 className="font-semibold text-foreground flex items-center gap-2 text-sm">
                <Stethoscope className="w-4 h-4 text-primary" /> Latest Medical Details
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {vitals.map((v) => (
                  <div key={v.label} className="bg-muted/30 rounded-xl p-3 border border-border/40">
                    <div className="text-xs text-muted-foreground mb-1">{v.label}</div>
                    <div className="text-sm font-semibold text-foreground">{v.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* All predictions table */}
            <div className="space-y-3">
              <h3 className="font-semibold text-foreground flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-primary" /> All Predictions ({user.predictions.length})
              </h3>
              <div className="overflow-x-auto rounded-xl border border-border/50">
                <table className="w-full text-xs min-w-[480px]">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground">Date</th>
                      <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground">Profile</th>
                      <th className="text-center px-4 py-2.5 font-semibold text-muted-foreground">Risk</th>
                      <th className="text-center px-4 py-2.5 font-semibold text-muted-foreground">Probability</th>
                      <th className="text-right px-4 py-2.5 font-semibold text-muted-foreground">BMI</th>
                      <th className="text-right px-4 py-2.5 font-semibold text-muted-foreground">BP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...user.predictions].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map((p, i) => (
                      <tr key={p.id} className="border-b border-border/30 hover:bg-muted/20">
                        <td className="px-4 py-2.5 text-muted-foreground whitespace-nowrap">
                          {new Date(p.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </td>
                        <td className="px-4 py-2.5 text-muted-foreground">{p.profile_name || "—"}</td>
                        <td className="px-4 py-2.5 text-center">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${p.prediction === "High Risk" ? "bg-destructive/10 text-destructive" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"}`}>
                            {p.prediction === "High Risk" ? <AlertTriangle className="w-2.5 h-2.5" /> : <CheckCircle className="w-2.5 h-2.5" />}
                            {p.prediction}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-center font-semibold text-foreground">{Math.round(Number(p.probability))}%</td>
                        <td className="px-4 py-2.5 text-right text-foreground">{Number(p.bmi).toFixed(1)}</td>
                        <td className="px-4 py-2.5 text-right text-foreground">{p.ap_hi}/{p.ap_lo}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export function AdminPredictionRecordsPage() {
  const [records, setRecords] = useState<PredictionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedUsers, setExpandedUsers] = useState<Set<string>>(new Set());
  const [selectedUser, setSelectedUser] = useState<GroupedUser | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) { setError("Not authenticated"); setLoading(false); return; }
        const { data: result, error: fnErr } = await supabase.functions.invoke("admin-analytics", {
          headers: { Authorization: `Bearer ${session.access_token}` },
          body: { action: "predictions" },
        });
        if (fnErr) throw fnErr;
        if (result?.error) setError(result.error);
        else setRecords(result?.predictions || []);
      } catch (e: any) {
        setError(e.message || "Failed to load");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const grouped = useMemo((): GroupedUser[] => {
    const map = new Map<string, GroupedUser>();
    for (const r of records) {
      const key = r.user_email || "unknown";
      if (!map.has(key)) {
        map.set(key, {
          email: key,
          fullName: r.user_full_name || null,
          predictions: [],
          highRiskCount: 0,
          latestRisk: 0,
          latestPrediction: "",
        });
      }
      const g = map.get(key)!;
      g.predictions.push(r);
      if (r.prediction === "High Risk") g.highRiskCount++;
    }
    // Sort predictions newest first and compute latest
    map.forEach(g => {
      g.predictions.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      g.latestRisk = Math.round(Number(g.predictions[0].probability) * 100);
      g.latestPrediction = g.predictions[0].prediction;
    });
    return Array.from(map.values()).sort((a, b) => b.predictions.length - a.predictions.length);
  }, [records]);

  const toggleUser = (email: string) => {
    setExpandedUsers(prev => {
      const next = new Set(prev);
      if (next.has(email)) next.delete(email);
      else next.add(email);
      return next;
    });
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground animate-pulse">Loading predictions...</p>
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

  const totalHigh = records.filter(r => r.prediction === "High Risk").length;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <FileText className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Prediction Records</h1>
          <p className="text-sm text-muted-foreground">{records.length} predictions · {grouped.length} patients · {totalHigh} high risk</p>
        </div>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Predictions", value: records.length, color: "text-foreground" },
          { label: "Unique Patients", value: grouped.length, color: "text-primary" },
          { label: "High Risk Cases", value: totalHigh, color: "text-destructive" },
          { label: "Low Risk Cases", value: records.length - totalHigh, color: "text-emerald-600 dark:text-emerald-400" },
        ].map((s) => (
          <div key={s.label} className="bg-card rounded-xl border border-border/50 p-4 text-center">
            <div className={`text-2xl font-display font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Grouped user list */}
      <div className="space-y-3">
        {grouped.map((user, idx) => {
          const isExpanded = expandedUsers.has(user.email);
          const isHigh = user.latestPrediction === "High Risk";
          const avatarColor = AVATAR_COLORS[idx % AVATAR_COLORS.length];
          const displayName = user.fullName || user.email;
          const initials = user.fullName ? getInitials(user.fullName) : user.email[0].toUpperCase();

          return (
            <motion.div
              key={user.email}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="bg-card rounded-2xl border border-border/50 overflow-hidden shadow-sm"
            >
              {/* User row */}
              <div
                className="flex items-center gap-4 p-4 cursor-pointer hover:bg-muted/30 transition-colors"
                onClick={() => toggleUser(user.email)}
              >
                {/* Avatar */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 ${avatarColor}`}>
                  {initials}
                </div>

                {/* Name + email */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-foreground text-sm truncate">{user.fullName || "—"}</span>
                    {user.highRiskCount > 0 && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-destructive/10 text-destructive shrink-0">
                        <AlertTriangle className="w-2.5 h-2.5" />{user.highRiskCount} high
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                </div>

                {/* Stats */}
                <div className="hidden sm:flex items-center gap-6 shrink-0">
                  <div className="text-center">
                    <div className="text-xs text-muted-foreground">Predictions</div>
                    <div className="text-sm font-bold text-foreground">{user.predictions.length}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-muted-foreground">Latest Risk</div>
                    <div className={`text-sm font-bold ${isHigh ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"}`}>{user.latestRisk}%</div>
                  </div>
                  <div>
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${isHigh ? "bg-destructive/10 text-destructive" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"}`}>
                      {isHigh ? <AlertTriangle className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />}
                      {user.latestPrediction}
                    </span>
                  </div>
                </div>

                {/* View details button */}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={e => { e.stopPropagation(); setSelectedUser(user); }}
                  className="rounded-xl text-xs gap-1.5 shrink-0 hidden sm:flex"
                >
                  <BarChart2 className="w-3.5 h-3.5" />
                  Details
                </Button>

                <div className="text-muted-foreground shrink-0 ml-1">
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </div>
              </div>

              {/* Expanded prediction list */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden border-t border-border/40"
                  >
                    <div className="p-4 pt-3">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          {user.predictions.length} Prediction{user.predictions.length !== 1 ? "s" : ""}
                        </p>
                        <Button size="sm" variant="outline" onClick={() => setSelectedUser(user)} className="rounded-xl text-xs gap-1.5 sm:hidden">
                          <BarChart2 className="w-3.5 h-3.5" /> View Details
                        </Button>
                      </div>
                      <div className="space-y-2">
                        {user.predictions.map((p) => (
                          <div key={p.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-muted/30 border border-border/30 text-xs">
                            <div className="text-muted-foreground whitespace-nowrap w-28 shrink-0">
                              {new Date(p.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" })}
                            </div>
                            <div className="text-muted-foreground shrink-0">
                              {p.profile_name ? <span className="bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">{p.profile_name}</span> : "—"}
                            </div>
                            <div className="text-foreground shrink-0">
                              {p.gender === 1 ? "M" : "F"}, {p.age}y · BMI {Number(p.bmi).toFixed(1)} · BP {p.ap_hi}/{p.ap_lo}
                            </div>
                            <div className="ml-auto shrink-0">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-medium ${p.prediction === "High Risk" ? "bg-destructive/10 text-destructive" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"}`}>
                                {p.prediction === "High Risk" ? <AlertTriangle className="w-2.5 h-2.5" /> : <CheckCircle className="w-2.5 h-2.5" />}
                                {Math.round(Number(p.probability))}%
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}

        {grouped.length === 0 && (
          <div className="text-center py-20 text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No predictions found</p>
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selectedUser && <PatientDetailModal user={selectedUser} onClose={() => setSelectedUser(null)} />}
    </div>
  );
}
