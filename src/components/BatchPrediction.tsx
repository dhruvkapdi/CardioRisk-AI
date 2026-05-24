import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload, FileSpreadsheet, Download, AlertTriangle,
  CheckCircle, X, Loader2, FileDown, Info, ChevronDown, ChevronUp, User
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { predict } from "@/services/prediction-engine";
import { PatientInput, PredictionResult } from "@/types/cardiorisk";

const REQUIRED_COLUMNS = ["age","gender","height","weight","ap_hi","ap_lo","cholesterol","glucose","smoke","alco","active"];

const COLUMN_GUIDE = [
  { col: "name", type: "text", desc: "Patient name (optional)" },
  { col: "age", type: "number", desc: "Age in years (1–120)" },
  { col: "gender", type: "M or F", desc: "M = Male, F = Female" },
  { col: "height", type: "number", desc: "Height in cm (50–250)" },
  { col: "weight", type: "number", desc: "Weight in kg (20–300)" },
  { col: "ap_hi", type: "number", desc: "Systolic blood pressure (mmHg)" },
  { col: "ap_lo", type: "number", desc: "Diastolic blood pressure (mmHg)" },
  { col: "cholesterol", type: "1–3", desc: "1 = Normal, 2 = Above normal, 3 = Well above normal" },
  { col: "glucose", type: "1–3", desc: "1 = Normal, 2 = Above normal, 3 = Well above normal" },
  { col: "smoke", type: "0 or 1", desc: "0 = Non-smoker, 1 = Smoker" },
  { col: "alco", type: "0 or 1", desc: "0 = No alcohol, 1 = Drinks alcohol" },
  { col: "active", type: "0 or 1", desc: "0 = Not active, 1 = Physically active" },
];

interface BatchRow {
  rowIndex: number;
  name: string | null;
  input: PatientInput | null;
  result: PredictionResult | null;
  error: string | null;
}

function parseCSV(text: string): { headers: string[]; rows: string[][] } {
  const lines = text.trim().split(/\r?\n/).filter(l => l.trim());
  if (lines.length === 0) return { headers: [], rows: [] };
  const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
  const rows = lines.slice(1).map(l => l.split(",").map(c => c.trim()));
  return { headers, rows };
}

function getInitials(name: string): string {
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

function validateAndParse(
  headers: string[],
  row: string[],
  rowIndex: number
): { input: PatientInput | null; name: string | null; error: string | null } {
  const missing = REQUIRED_COLUMNS.filter(c => !headers.includes(c));
  if (missing.length > 0) return { input: null, name: null, error: `Missing columns: ${missing.join(", ")}` };

  const get = (col: string) => { const idx = headers.indexOf(col); return idx >= 0 ? row[idx] : undefined; };

  const name = get("name") || null;

  // Accept M/F/Male/Female/1/2 for gender, convert to model value (1=Male, 2=Female)
  const rawGender = (get("gender") ?? "").trim().toUpperCase();
  let genderVal: number;
  if (rawGender === "M" || rawGender === "MALE" || rawGender === "1") genderVal = 1;
  else if (rawGender === "F" || rawGender === "FEMALE" || rawGender === "2") genderVal = 2;
  else return { input: null, name, error: `Row ${rowIndex}: gender must be M or F` };

  const vals: Record<string, number> = { gender: genderVal };
  for (const col of REQUIRED_COLUMNS.filter(c => c !== "gender")) {
    const raw = get(col);
    if (raw === undefined || raw === "") return { input: null, name, error: `Row ${rowIndex}: missing value for "${col}"` };
    const num = Number(raw);
    if (isNaN(num)) return { input: null, name, error: `Row ${rowIndex}: invalid number for "${col}": "${raw}"` };
    vals[col] = num;
  }

  if (vals.age < 1 || vals.age > 120) return { input: null, name, error: `Row ${rowIndex}: age must be 1–20` };
  if (vals.height < 50 || vals.height > 250) return { input: null, name, error: `Row ${rowIndex}: height must be 50–250 cm` };
  if (vals.weight < 20 || vals.weight > 300) return { input: null, name, error: `Row ${rowIndex}: weight must be 20–300 kg` };

  return {
    name,
    input: { age: vals.age, gender: vals.gender, height: vals.height, weight: vals.weight, ap_hi: vals.ap_hi, ap_lo: vals.ap_lo, cholesterol: vals.cholesterol, gluc: vals.glucose, smoke: vals.smoke, alco: vals.alco, active: vals.active },
    error: null,
  };
}

// Avatar colors cycle for named patients
const AVATAR_COLORS = [
  "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
  "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300",
];

export function BatchPrediction() {
  const [results, setResults] = useState<BatchRow[]>([]);
  const [processing, setProcessing] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const summary = results.length > 0 ? {
    total: results.length,
    highRisk: results.filter(r => r.result?.prediction === "High Risk").length,
    lowRisk: results.filter(r => r.result?.prediction === "Low Risk").length,
    errors: results.filter(r => r.error).length,
  } : null;

  const handleFile = useCallback(async (file: File) => {
    setFileName(file.name);
    setProcessing(true);
    setProgress(0);
    const text = await file.text();
    const { headers, rows } = parseCSV(text);

    if (rows.length === 0) {
      setResults([{ rowIndex: 1, name: null, input: null, result: null, error: "CSV file is empty or has no data rows" }]);
      setProcessing(false);
      return;
    }

    const batchResults: BatchRow[] = [];
    for (let i = 0; i < rows.length; i++) {
      const { input, name, error } = validateAndParse(headers, rows[i], i + 2);
      if (error || !input) {
        batchResults.push({ rowIndex: i + 2, name, input: null, result: null, error });
      } else {
        const result = predict(input);
        batchResults.push({ rowIndex: i + 2, name, input, result, error: null });
      }
      setProgress(Math.round(((i + 1) / rows.length) * 100));
      if (i % 10 === 0) await new Promise(r => setTimeout(r, 0));
    }

    setResults(batchResults);
    setProcessing(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith(".csv")) handleFile(file);
  }, [handleFile]);

  const downloadCSV = useCallback(() => {
    const header = "Row,Name,Age,Gender,Height(cm),Weight(kg),BMI,Systolic,Diastolic,Cholesterol,Glucose,Smoker,Alcohol,Active,Prediction,Probability(%),Confidence(%),Top Factor\n";
    const rows = results.filter(r => r.result).map(r => {
      const res = r.result!;
      const inp = res.input;
      return `${r.rowIndex},"${r.name || "—"}",${inp.age},${inp.gender === 1 ? "Male" : "Female"},${inp.height},${inp.weight},${res.bmi},${inp.ap_hi},${inp.ap_lo},${inp.cholesterol},${inp.gluc},${inp.smoke},${inp.alco},${inp.active},"${res.prediction}",${res.probability},${res.confidence},"${res.top_factors[0] || ""}"`;
    }).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cardiorisk_batch_results.csv";
    a.click();
    URL.revokeObjectURL(url);
  }, [results]);

  const downloadSample = () => {
    const a = document.createElement("a");
    a.href = "/sample_batch_patients.csv";
    a.download = "sample_batch_patients.csv";
    a.click();
  };

  const reset = () => {
    setResults([]);
    setFileName(null);
    setProgress(0);
    if (fileRef.current) fileRef.current.value = "";
  };

  const highRiskPct = summary && summary.total > 0 ? Math.round((summary.highRisk / summary.total) * 100) : 0;
  const hasNames = results.some(r => r.name);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="bg-card rounded-2xl shadow-card border border-border/50 p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h3 className="font-display font-semibold text-foreground flex items-center gap-2 text-lg">
            <FileSpreadsheet className="w-5 h-5 text-primary" />
            Batch Prediction
          </h3>
          <p className="text-sm text-muted-foreground mt-0.5">
            Upload a CSV with multiple patients for bulk risk analysis
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={downloadSample} className="gap-1.5 rounded-xl text-xs">
            <FileDown className="w-3.5 h-3.5" />
            Download Sample CSV
          </Button>
          {results.length > 0 && (
            <>
              <Button variant="outline" size="sm" onClick={reset} className="gap-1.5 rounded-xl text-xs">
                <X className="w-3.5 h-3.5" /> Clear
              </Button>
              {summary && summary.errors < summary.total && (
                <Button size="sm" onClick={downloadCSV} className="gap-1.5 rounded-xl text-xs">
                  <Download className="w-3.5 h-3.5" /> Export Results
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Column guide toggle */}
      <div className="rounded-xl border border-border/50 overflow-hidden">
        <button
          onClick={() => setGuideOpen(!guideOpen)}
          className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-all"
        >
          <span className="flex items-center gap-2">
            <Info className="w-4 h-4 text-primary" />
            CSV column reference
          </span>
          {guideOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        <AnimatePresence>
          {guideOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-border/40"
            >
              <div className="p-4 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border/40">
                      <th className="text-left py-1.5 px-2 text-muted-foreground font-semibold">Column</th>
                      <th className="text-left py-1.5 px-2 text-muted-foreground font-semibold">Expected value</th>
                      <th className="text-left py-1.5 px-2 text-muted-foreground font-semibold">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COLUMN_GUIDE.map((g) => (
                      <tr key={g.col} className={`border-b border-border/20 hover:bg-muted/20 ${g.col === "name" ? "bg-primary/3" : ""}`}>
                        <td className="py-1.5 px-2 font-mono font-semibold text-primary">{g.col}</td>
                        <td className="py-1.5 px-2 text-muted-foreground">{g.type}</td>
                        <td className="py-1.5 px-2 text-foreground">{g.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Upload area */}
      <AnimatePresence>
        {results.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {processing ? (
              <div className="border-2 border-dashed border-primary/30 rounded-xl p-10 text-center bg-primary/3 space-y-4">
                <Loader2 className="w-10 h-10 text-primary mx-auto animate-spin" />
                <p className="text-sm font-medium text-foreground">Processing {fileName}…</p>
                <div className="max-w-xs mx-auto">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                    <span>Analyzing patients</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-primary rounded-full"
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.15 }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200 ${
                  dragOver
                    ? "border-primary bg-primary/5 scale-[1.01]"
                    : "border-border hover:border-primary/50 hover:bg-muted/30"
                }`}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
                />
                <motion.div animate={dragOver ? { scale: 1.1 } : { scale: 1 }} transition={{ type: "spring", stiffness: 300 }}>
                  <Upload className={`w-12 h-12 mx-auto mb-4 transition-colors ${dragOver ? "text-primary" : "text-muted-foreground/40"}`} />
                </motion.div>
                <p className="text-base font-medium text-foreground mb-1">
                  {dragOver ? "Release to upload" : "Drop CSV here or click to upload"}
                </p>
                <p className="text-xs text-muted-foreground">CSV format · Max recommended: 5,000 rows</p>
                <p className="text-xs text-muted-foreground/60 mt-2">
                  Optional: name column · Required: {REQUIRED_COLUMNS.join(", ")}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary cards */}
      <AnimatePresence>
        {summary && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-muted/50 border border-border/40 p-3 text-center">
                <div className="text-2xl font-display font-bold text-foreground">{summary.total}</div>
                <div className="text-xs text-muted-foreground mt-0.5">Total patients</div>
              </div>
              <div className="rounded-xl bg-destructive/5 border border-destructive/15 p-3 text-center">
                <div className="text-2xl font-display font-bold text-destructive">{summary.highRisk}</div>
                <div className="text-xs text-muted-foreground mt-0.5">High risk</div>
              </div>
              <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/15 p-3 text-center">
                <div className="text-2xl font-display font-bold text-emerald-600 dark:text-emerald-400">{summary.lowRisk}</div>
                <div className="text-xs text-muted-foreground mt-0.5">Low risk</div>
              </div>
              <div className="rounded-xl bg-amber-500/5 border border-amber-500/15 p-3 text-center">
                <div className="text-2xl font-display font-bold text-amber-600 dark:text-amber-400">{summary.errors}</div>
                <div className="text-xs text-muted-foreground mt-0.5">Parse errors</div>
              </div>
            </div>

            {summary.total > 0 && summary.errors < summary.total && (
              <div className="bg-muted/30 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground font-medium">High risk rate</span>
                  <span className="font-semibold text-foreground">{highRiskPct}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-destructive"
                    initial={{ width: 0 }}
                    animate={{ width: `${highRiskPct}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>Low risk ({100 - highRiskPct}%)</span>
                  <span>High risk ({highRiskPct}%)</span>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/30 rounded-lg px-3 py-2">
              <FileSpreadsheet className="w-3.5 h-3.5 text-primary" />
              <span>{fileName} · {summary.total} patients processed</span>
              {hasNames && (
                <span className="ml-1 flex items-center gap-1 text-primary">
                  <User className="w-3 h-3" /> names detected
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results table */}
      {results.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-border/50">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground text-xs">#</th>
                <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground text-xs">Patient</th>
                <th className="text-center px-4 py-2.5 font-semibold text-muted-foreground text-xs">BMI</th>
                <th className="text-center px-4 py-2.5 font-semibold text-muted-foreground text-xs">Result</th>
                <th className="text-center px-4 py-2.5 font-semibold text-muted-foreground text-xs">Probability</th>
                <th className="text-center px-4 py-2.5 font-semibold text-muted-foreground text-xs">Confidence</th>
                <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground text-xs">Top factor</th>
              </tr>
            </thead>
            <tbody>
              {results.map((row, i) => (
                <motion.tr
                  key={i}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: Math.min(i * 0.02, 0.4) }}
                  className="border-b border-border/30 hover:bg-muted/20 transition-colors"
                >
                  {row.error ? (
                    <td colSpan={7} className="px-4 py-2.5">
                      <span className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-xs">
                        <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                        {row.name && <strong>{row.name}:</strong>} {row.error}
                      </span>
                    </td>
                  ) : (
                    <>
                      <td className="px-4 py-2.5 text-muted-foreground text-xs">{row.rowIndex}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          {row.name ? (
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0 ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}>
                              {getInitials(row.name)}
                            </div>
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0">
                              <User className="w-3.5 h-3.5 text-muted-foreground" />
                            </div>
                          )}
                          <div>
                            <div className="text-xs font-medium text-foreground leading-none">
                              {row.name || `Patient ${row.rowIndex}`}
                            </div>
                            <div className="text-[10px] text-muted-foreground mt-0.5">
                              {row.result!.input.gender === 1 ? "Male" : "Female"}, {row.result!.input.age}y · BP {row.result!.input.ap_hi}/{row.result!.input.ap_lo}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="text-center px-4 py-2.5 text-foreground text-xs">{row.result!.bmi}</td>
                      <td className="text-center px-4 py-2.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          row.result!.prediction === "High Risk"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        }`}>
                          {row.result!.prediction === "High Risk"
                            ? <AlertTriangle className="w-2.5 h-2.5" />
                            : <CheckCircle className="w-2.5 h-2.5" />}
                          {row.result!.prediction}
                        </span>
                      </td>
                      <td className="text-center px-4 py-2.5 font-semibold text-foreground text-xs">{row.result!.probability}%</td>
                      <td className="text-center px-4 py-2.5 text-foreground text-xs">{row.result!.confidence}%</td>
                      <td className="px-4 py-2.5 text-muted-foreground text-xs max-w-[160px] truncate">{row.result!.top_factors[0] || "—"}</td>
                    </>
                  )}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  );
}
