import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import {
  Users, Activity, AlertTriangle, CheckCircle, Heart, TrendingUp,
  Scale, Gauge, RefreshCw, ArrowUpRight, Stethoscope, Brain
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar
} from "recharts";

interface AdminData {
  totalUsers: number;
  totalPredictions: number;
  highRisk: number;
  lowRisk: number;
  avgBmi: number;
  avgSystolic: number;
  avgDiastolic: number;
  avgCholesterol: number;
  recentActivity?: { date: string; count: number }[];
}

const COLORS = ["hsl(var(--destructive))", "hsl(var(--primary))"];

function KPICard({ icon: Icon, label, value, color, sub, delay = 0 }: {
  icon: any; label: string; value: string | number; color: string; sub?: string; delay?: number;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="bg-card rounded-2xl shadow-sm border border-border/50 p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-display font-bold text-foreground leading-tight">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

export function AdminDashboardPage() {
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { setError("Not authenticated"); return; }
      const { data: result, error: fnErr } = await supabase.functions.invoke("admin-analytics", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (fnErr) throw fnErr;
      if (result?.error) setError(result.error);
      else setData(result);
    } catch (e: any) {
      setError(e.message || "Failed to load");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground animate-pulse">Loading dashboard...</p>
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

  if (!data) return null;

  const highRiskPct = data.totalPredictions > 0
    ? Math.round((data.highRisk / data.totalPredictions) * 100)
    : 0;

  const pieData = [
    { name: "High Risk", value: data.highRisk },
    { name: "Low Risk", value: data.lowRisk },
  ];

  // Real weekly data from edge function
  const weeklyData = data.weeklyData || [];

  const vitalsData = [
    { name: "BMI", value: data.avgBmi, normal: 24.9, unit: "" },
    { name: "Systolic", value: data.avgSystolic, normal: 120, unit: "mmHg" },
    { name: "Diastolic", value: data.avgDiastolic, normal: 80, unit: "mmHg" },
    { name: "Cholesterol", value: data.avgCholesterol, normal: 1.5, unit: "" },
  ];

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground">Platform-wide metrics overview</p>
        </div>
        <Button variant="outline" size="sm" className="gap-2 rounded-xl" onClick={() => fetchData(true)} disabled={refreshing}>
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard icon={Users} label="Total Users" value={data.totalUsers} color="bg-primary/10 text-primary" sub="Registered accounts" delay={0} />
        <KPICard icon={Activity} label="Predictions" value={data.totalPredictions} color="bg-sky-500/10 text-sky-600 dark:text-sky-400" sub="All time" delay={0.05} />
        <KPICard icon={AlertTriangle} label="High Risk" value={data.highRisk} color="bg-destructive/10 text-destructive" sub={`${highRiskPct}% of total`} delay={0.1} />
        <KPICard icon={CheckCircle} label="Low Risk" value={data.lowRisk} color="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" sub={`${100 - highRiskPct}% of total`} delay={0.15} />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Risk distribution pie */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
          <h3 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2 text-sm">
            <Heart className="w-4 h-4 text-destructive" /> Risk Distribution
          </h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="100%" height={150}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 justify-center mt-2">
            {pieData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i] }} />
                {d.name}: <strong className="text-foreground">{d.value}</strong>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Weekly predictions bar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="lg:col-span-2 bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
          <h3 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2 text-sm">
            <TrendingUp className="w-4 h-4 text-primary" /> Weekly Predictions
          </h3>
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={weeklyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="predictions" name="Total" fill="hsl(var(--primary))" opacity={0.7} radius={[4, 4, 0, 0]} />
              <Bar dataKey="highRisk" name="High Risk" fill="hsl(var(--destructive))" opacity={0.7} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Vitals averages */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
        <h3 className="font-display font-semibold text-foreground mb-5 flex items-center gap-2 text-sm">
          <Stethoscope className="w-4 h-4 text-primary" /> Platform-wide Clinical Averages
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {vitalsData.map(v => {
            const isHigh = v.value > v.normal;
            return (
              <div key={v.name} className="bg-muted/30 rounded-xl border border-border/40 p-4">
                <div className="text-xs text-muted-foreground mb-1 font-medium">{v.name}</div>
                <div className={`text-xl font-display font-bold ${isHigh ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"}`}>
                  {v.value}{v.unit && ` ${v.unit}`}
                </div>
                <div className="text-[10px] text-muted-foreground mt-0.5">
                  Normal: ≤{v.normal}{v.unit && ` ${v.unit}`}
                </div>
                <div className={`text-[10px] font-medium mt-1 ${isHigh ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"}`}>
                  {isHigh ? "↑ Above normal" : "✓ Within range"}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Quick links */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Manage Users", desc: "Promote, demote, delete accounts", icon: Users, color: "bg-primary/5 border-primary/20 hover:bg-primary/10", to: "/admin/users" },
          { label: "Prediction Records", desc: "View all patient predictions", icon: Brain, color: "bg-sky-500/5 border-sky-500/20 hover:bg-sky-500/10", to: "/admin/predictions" },
          { label: "System Overview", desc: "Database health & performance", icon: Activity, color: "bg-emerald-500/5 border-emerald-500/20 hover:bg-emerald-500/10", to: "/admin/system" },
        ].map((l, i) => (
          <a key={l.label} href={l.to}
            className={`group rounded-2xl border p-5 flex items-center gap-4 transition-all cursor-pointer ${l.color}`}>
            <div className="w-10 h-10 rounded-xl bg-card border border-border/50 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <l.icon className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-foreground text-sm">{l.label}</div>
              <div className="text-xs text-muted-foreground">{l.desc}</div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
          </a>
        ))}
      </motion.div>
    </div>
  );
}
