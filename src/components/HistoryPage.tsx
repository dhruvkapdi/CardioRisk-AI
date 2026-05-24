import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PredictionResult } from "@/types/cardiorisk";
import {
  Clock, Trash2, AlertTriangle, CheckCircle, TrendingUp, TrendingDown,
  Activity, Filter, X, Heart, Droplets, Cigarette, Wine, Dumbbell,
  Stethoscope, Calendar, BarChart2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, BarChart, Bar, RadialBarChart, RadialBar
} from "recharts";

interface HistoryItem extends PredictionResult {
  profile_id?: string | null;
  profile_name?: string;
}

interface HistoryPageProps {
  history: HistoryItem[];
  onClear: () => void;
}

function RecordDetailModal({ item, onClose }: { item: HistoryItem; onClose: () => void }) {
  const isHigh = item.prediction === "High Risk";

  const vitals = [
    { label: "Age", value: `${item.input.age} yrs`, icon: "👤" },
    { label: "Gender", value: item.input.gender === 1 ? "Male" : "Female", icon: "⚧" },
    { label: "BMI", value: item.bmi.toFixed(1), icon: "⚖️" },
    { label: "Systolic BP", value: `${item.input.ap_hi} mmHg`, icon: "🩺" },
    { label: "Diastolic BP", value: `${item.input.ap_lo} mmHg`, icon: "🩺" },
    { label: "Cholesterol", value: ["Normal", "Above Normal", "High"][item.input.cholesterol - 1] || "—", icon: "🩸" },
    { label: "Glucose", value: ["Normal", "Above Normal", "High"][item.input.gluc - 1] || "—", icon: "🩸" },
    { label: "Smoker", value: item.input.smoke ? "Yes" : "No", icon: "🚬" },
    { label: "Alcohol", value: item.input.alco ? "Yes" : "No", icon: "🍷" },
    { label: "Active", value: item.input.active ? "Yes" : "No", icon: "🏃" },
  ];

  const factorData = item.top_factors.slice(0, 5).map((f, i) => ({
    name: f.length > 22 ? f.slice(0, 22) + "…" : f,
    value: Math.max(100 - i * 18, 20),
  }));

  const gaugeData = [{ name: "Risk", value: item.probability, fill: isHigh ? "hsl(var(--destructive))" : "hsl(var(--primary))" }];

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
          className="bg-card rounded-2xl border border-border/50 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className={`p-5 border-b border-border/50 flex items-start justify-between ${isHigh ? "bg-destructive/5" : "bg-emerald-500/5"}`}>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ${isHigh ? "bg-destructive/10 text-destructive" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"}`}>
                  {isHigh ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                  {item.prediction}
                </span>
                {item.profile_name && (
                  <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium">{item.profile_name}</span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {new Date(item.timestamp).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 space-y-5">
            {/* Risk gauge + probability */}
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-1 flex flex-col items-center justify-center bg-muted/30 rounded-xl border border-border/40 p-4">
                <ResponsiveContainer width="100%" height={100}>
                  <RadialBarChart innerRadius="60%" outerRadius="90%" data={gaugeData} startAngle={180} endAngle={0}>
                    <RadialBar dataKey="value" cornerRadius={6} background={{ fill: "hsl(var(--muted))" }} />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className={`text-2xl font-display font-bold -mt-2 ${isHigh ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"}`}>{item.probability}%</div>
                <div className="text-xs text-muted-foreground">Risk Score</div>
              </div>
              <div className="col-span-2 grid grid-cols-2 gap-3">
                {[
                  { label: "Probability", value: `${item.probability}%`, highlight: isHigh },
                  { label: "Confidence", value: `${item.confidence}%`, highlight: false },
                  { label: "BMI", value: item.bmi.toFixed(1), highlight: Number(item.bmi) > 30 },
                  { label: "Blood Pressure", value: `${item.input.ap_hi}/${item.input.ap_lo}`, highlight: item.input.ap_hi > 140 },
                ].map((s) => (
                  <div key={s.label} className="bg-muted/30 rounded-xl border border-border/40 p-3 text-center">
                    <div className={`text-lg font-display font-bold ${s.highlight ? "text-destructive" : "text-foreground"}`}>{s.value}</div>
                    <div className="text-xs text-muted-foreground">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top risk factors bar chart */}
            {factorData.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary" /> Top Risk Factors
                </h3>
                <div className="bg-muted/20 rounded-xl border border-border/40 p-4">
                  <ResponsiveContainer width="100%" height={130}>
                    <BarChart data={factorData} layout="vertical" margin={{ left: 0, right: 10, top: 0, bottom: 0 }}>
                      <XAxis type="number" hide />
                      <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} width={160} />
                      <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                      <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                        {factorData.map((_, i) => (
                          <Bar key={i} dataKey="value" fill={isHigh ? "hsl(var(--destructive))" : "hsl(var(--primary))"} opacity={1 - i * 0.15} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Vitals grid */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-primary" /> Medical Details
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {vitals.map((v) => (
                  <div key={v.label} className="bg-muted/30 rounded-xl border border-border/40 p-3">
                    <div className="text-xs text-muted-foreground mb-1">{v.icon} {v.label}</div>
                    <div className="text-sm font-semibold text-foreground">{v.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export function HistoryPage({ history, onClear }: HistoryPageProps) {
  const [profileFilter, setProfileFilter] = useState<string>("all");
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);

  const profileOptions = useMemo(() => {
    const names = new Map<string, string>();
    for (const h of history) {
      if (h.profile_id && h.profile_name) names.set(h.profile_id, h.profile_name);
    }
    return Array.from(names.entries());
  }, [history]);

  const filtered = useMemo(() => {
    if (profileFilter === "all") return history;
    if (profileFilter === "none") return history.filter(h => !h.profile_id);
    return history.filter(h => h.profile_id === profileFilter);
  }, [history, profileFilter]);

  const trendData = useMemo(() => {
    if (filtered.length === 0) return [];
    return [...filtered]
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .map(item => ({
        date: new Date(item.timestamp).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
        risk: item.probability,
        bp_sys: item.input.ap_hi,
        bp_dia: item.input.ap_lo,
        bmi: item.bmi,
        prediction: item.prediction,
      }));
  }, [filtered]);

  const stats = useMemo(() => {
    if (filtered.length === 0) return null;
    const probs = filtered.map(h => h.probability);
    return {
      average: Math.round(probs.reduce((a, b) => a + b, 0) / probs.length),
      highest: Math.max(...probs),
      latest: probs[0],
    };
  }, [filtered]);

  return (
    <div className="container mx-auto px-4 py-8 space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">Prediction History</h1>
          <p className="text-muted-foreground mt-1 text-sm">{filtered.length} predictions{profileFilter !== "all" ? " (filtered)" : ""} · Click any row for details</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {profileOptions.length > 0 && (
            <Select value={profileFilter} onValueChange={setProfileFilter}>
              <SelectTrigger className="w-[160px] bg-card rounded-xl">
                <Filter className="w-3.5 h-3.5 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Profiles</SelectItem>
                <SelectItem value="none">No Profile</SelectItem>
                {profileOptions.map(([id, name]) => (
                  <SelectItem key={id} value={id}>{name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {history.length > 0 && (
            <Button variant="outline" onClick={onClear} className="text-destructive border-destructive/30 hover:bg-destructive/10 rounded-xl gap-2">
              <Trash2 className="w-4 h-4" /> Clear All
            </Button>
          )}
        </div>
      </div>

      {/* Risk trend chart */}
      {trendData.length >= 2 && stats && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl shadow-card border border-border/50 p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h3 className="font-display font-semibold text-foreground flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" /> Health Risk Trend
              </h3>
              <p className="text-sm text-muted-foreground mt-0.5">Cardiovascular risk over time</p>
            </div>
            <div className="flex gap-5">
              {[
                { label: "Average", value: `${stats.average}%`, color: "text-foreground" },
                { label: "Highest", value: `${stats.highest}%`, color: "text-destructive", icon: <TrendingUp className="w-3 h-3" /> },
                { label: "Latest", value: `${stats.latest}%`, color: "text-primary", icon: <TrendingDown className="w-3 h-3" /> },
              ].map(s => (
                <div key={s.label} className="text-center">
                  <div className="text-xs text-muted-foreground flex items-center gap-1 justify-center">{s.icon}{s.label}</div>
                  <div className={`text-lg font-display font-bold ${s.color}`}>{s.value}</div>
                </div>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="riskGrad2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} tickFormatter={v => `${v}%`} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12, color: "hsl(var(--foreground))", fontSize: 13 }} formatter={(value: number) => [`${value}%`, "Risk"]} />
              <ReferenceLine y={50} stroke="hsl(var(--destructive))" strokeDasharray="4 4" strokeOpacity={0.5} label={{ value: "High Risk Threshold", fill: "hsl(var(--muted-foreground))", fontSize: 10, position: "insideTopRight" }} />
              <Area type="monotone" dataKey="risk" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#riskGrad2)" dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* History table */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <Clock className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="font-display font-semibold text-foreground mb-2">No Predictions Yet</h3>
          <p className="text-muted-foreground text-sm">Complete an assessment to see your history here.</p>
        </div>
      ) : (
        <div className="bg-card rounded-2xl shadow-card border border-border/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left px-6 py-3 font-semibold text-muted-foreground text-xs">Date</th>
                  {profileOptions.length > 0 && <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs">Profile</th>}
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs">Patient Summary</th>
                  <th className="text-center px-4 py-3 font-semibold text-muted-foreground text-xs">Risk</th>
                  <th className="text-center px-4 py-3 font-semibold text-muted-foreground text-xs">Probability</th>
                  <th className="text-center px-4 py-3 font-semibold text-muted-foreground text-xs">Confidence</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs">Top Factor</th>
                  <th className="px-4 py-3 text-xs"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, i) => {
                  const isHigh = item.prediction === "High Risk";
                  return (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      onClick={() => setSelectedItem(item)}
                      className="border-b border-border/30 hover:bg-muted/30 transition-colors cursor-pointer group"
                    >
                      <td className="px-6 py-3.5 text-foreground whitespace-nowrap text-xs">
                        {new Date(item.timestamp).toLocaleDateString("en-IN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </td>
                      {profileOptions.length > 0 && (
                        <td className="px-4 py-3.5">
                          {item.profile_name
                            ? <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">{item.profile_name}</span>
                            : <span className="text-xs text-muted-foreground">—</span>}
                        </td>
                      )}
                      <td className="px-4 py-3.5 text-foreground text-xs">
                        {item.input.gender === 1 ? "M" : "F"}, {item.input.age}y · {item.bmi} BMI · BP {item.input.ap_hi}/{item.input.ap_lo}
                      </td>
                      <td className="text-center px-4 py-3.5">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${isHigh ? "bg-destructive/10 text-destructive" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"}`}>
                          {isHigh ? <AlertTriangle className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />}
                          {item.prediction}
                        </span>
                      </td>
                      <td className="text-center px-4 py-3.5 font-semibold text-foreground text-xs">{item.probability}%</td>
                      <td className="text-center px-4 py-3.5 text-foreground text-xs">{item.confidence}%</td>
                      <td className="px-4 py-3.5 text-muted-foreground text-xs max-w-[150px] truncate">{item.top_factors[0] || "—"}</td>
                      <td className="px-4 py-3.5">
                        <span className="text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 whitespace-nowrap">
                          <BarChart2 className="w-3 h-3" /> View
                        </span>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedItem && <RecordDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />}
    </div>
  );
}
