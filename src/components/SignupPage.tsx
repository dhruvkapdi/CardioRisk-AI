import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart, Mail, Lock, Eye, EyeOff, Activity, ArrowRight,
  CheckCircle2, Shield, Brain, HeartPulse, Phone, User, ChevronDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SignupPageProps {
  onSignup: (email: string, password: string, fullName: string, phone?: string) => Promise<{ error: any }>;
  onNavigate: (page: string) => void;
}

const perks = [
  { icon: Brain, text: "AI-powered cardiovascular risk prediction" },
  { icon: Shield, text: "SHAP explainable results you can trust" },
  { icon: HeartPulse, text: "Family health profiles & history" },
];

export function SignupPage({ onSignup, onNavigate }: SignupPageProps) {
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const strength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;
  const strengthLabel = ["", "Weak", "Good", "Strong"];
  const strengthColor = ["", "bg-destructive", "bg-amber-500", "bg-emerald-500"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!fullName.trim()) { setError("Please enter your full name"); return; }
    if (method === "email" && !email) { setError("Please enter your email"); return; }
    if (method === "phone" && !phone) { setError("Please enter your phone number"); return; }
    if (password !== confirmPassword) { setError("Passwords do not match"); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters"); return; }
    setLoading(true);
    const signupEmail = method === "phone" ? `${phone.replace(/\D/g, "")}@phone.cardiorisk.ai` : email;
    const { error } = await onSignup(signupEmail, password, fullName.trim(), method === "phone" ? phone : undefined);
    if (error) { setError(error.message); setLoading(false); }
    else setSuccess(true);
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-hero relative overflow-hidden flex-col items-center justify-center p-12 text-white">
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div key={i} className="absolute w-1.5 h-1.5 rounded-full bg-white/30"
            style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
            animate={{ opacity: [0.2, 0.7, 0.2], scale: [1, 1.4, 1] }}
            transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }} />
        ))}
        <div className="absolute inset-0 opacity-5 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMC41Ii8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')]" />
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="relative z-10 max-w-sm">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white/10 border border-white/20 mb-8 relative">
            <Heart className="w-10 h-10 text-white" />
            <Activity className="absolute w-5 h-5 text-emerald-300 -top-1 -right-1 animate-pulse" />
          </div>
          <h2 className="text-3xl font-display font-bold mb-3">Join CardioRisk AI</h2>
          <p className="text-white/60 text-sm mb-10 leading-relaxed">Free forever. No credit card required. Built by Dhruv Kapdi.</p>
          <div className="space-y-4">
            {perks.map((p, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.15 }} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                  <p.icon className="w-4 h-4 text-emerald-300" />
                </div>
                <span className="text-sm text-white/75">{p.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
        <div className="absolute bottom-0 left-0 right-0 opacity-20">
          <svg viewBox="0 0 800 80" className="w-full">
            <polyline points="0,40 100,40 120,20 140,60 160,10 180,70 200,40 300,40 320,40 340,25 360,55 380,40 480,40 500,40 520,15 540,65 560,40 660,40 680,40 700,20 720,60 740,40 800,40" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-4 py-8 overflow-y-auto">
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-6 lg:hidden">
            <div className="relative w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <Heart className="w-5 h-5 text-primary" />
              <Activity className="absolute w-3 h-3 text-emerald-400 -top-0.5 -right-0.5 animate-pulse" />
            </div>
            <span className="font-display font-bold text-lg text-foreground">Cardio<span className="text-primary">Risk</span> AI</span>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-1">Create your account</h1>
            <p className="text-muted-foreground text-sm">Start your cardiovascular health journey today</p>
          </div>

          <div className="bg-card rounded-2xl border border-border/50 shadow-card p-6">
            <AnimatePresence mode="wait">
              {success ? (
                <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/10 border-2 border-emerald-500/20 mb-5">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                  </div>
                  <h3 className="text-xl font-display font-bold text-foreground mb-3">You're all set!</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                    {method === "email" ? `We sent a confirmation link to ${email}. Click it to activate your account.` : "Account created. You can now sign in."}
                  </p>
                  <Button onClick={() => onNavigate("login")} variant="outline" className="rounded-xl">Back to Sign In</Button>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="p-3 rounded-xl bg-destructive/8 border border-destructive/20 text-destructive text-sm">{error}</motion.div>
                  )}

                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <Label htmlFor="fullName" className="text-foreground font-medium text-sm">Full name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="fullName" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Dhruv Kapdi" className="pl-10 h-10 rounded-xl bg-muted/30 border-border/60" required />
                    </div>
                  </div>

                  {/* Method toggle */}
                  <div className="space-y-1.5">
                    <Label className="text-foreground font-medium text-sm">Sign up with</Label>
                    <div className="grid grid-cols-2 gap-2 p-1 bg-muted/40 rounded-xl">
                      {(["email", "phone"] as const).map((m) => (
                        <button key={m} type="button" onClick={() => setMethod(m)}
                          className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${method === m ? "bg-card shadow-sm text-foreground border border-border/50" : "text-muted-foreground hover:text-foreground"}`}>
                          {m === "email" ? <Mail className="w-3.5 h-3.5" /> : <Phone className="w-3.5 h-3.5" />}
                          {m === "email" ? "Email" : "Phone"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Email or Phone */}
                  <AnimatePresence mode="wait">
                    {method === "email" ? (
                      <motion.div key="email" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="space-y-1.5">
                        <Label htmlFor="email" className="text-foreground font-medium text-sm">Email address</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="pl-10 h-10 rounded-xl bg-muted/30 border-border/60" required />
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div key="phone" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-1.5">
                        <Label htmlFor="phone" className="text-foreground font-medium text-sm">Mobile number</Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className="pl-10 h-10 rounded-xl bg-muted/30 border-border/60" required />
                        </div>
                        <p className="text-[11px] text-muted-foreground">Include country code (e.g. +91 for India)</p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Password */}
                  <div className="space-y-1.5">
                    <Label htmlFor="password" className="text-foreground font-medium text-sm">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min. 6 characters" className="pl-10 pr-10 h-10 rounded-xl bg-muted/30 border-border/60" required />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {password && (
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 flex gap-1">
                          {[1, 2, 3].map((s) => (
                            <div key={s} className={`h-1 flex-1 rounded-full transition-all duration-300 ${strength >= s ? strengthColor[strength] : "bg-muted"}`} />
                          ))}
                        </div>
                        <span className="text-xs text-muted-foreground">{strengthLabel[strength]}</span>
                      </div>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div className="space-y-1.5">
                    <Label htmlFor="confirm" className="text-foreground font-medium text-sm">Confirm password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="confirm" type={showConfirm ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repeat password"
                        className={`pl-10 pr-10 h-10 rounded-xl bg-muted/30 border-border/60 ${confirmPassword && confirmPassword !== password ? "border-destructive/50" : ""}`} required />
                      <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                        {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {confirmPassword && confirmPassword === password && (
                      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-emerald-500 flex items-center gap-1 mt-1">
                        <CheckCircle2 className="w-3 h-3" /> Passwords match
                      </motion.p>
                    )}
                  </div>

                  <Button type="submit" className="w-full h-10 rounded-xl text-sm font-semibold shadow-primary-glow group mt-1" disabled={loading}>
                    {loading ? (
                      <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />Creating account...</span>
                    ) : (
                      <span className="flex items-center gap-2">Create Account <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" /></span>
                    )}
                  </Button>
                </motion.form>
              )}
            </AnimatePresence>

            {!success && (
              <p className="text-center text-sm text-muted-foreground mt-5">
                Already have an account?{" "}
                <button onClick={() => onNavigate("login")} className="text-primary hover:text-primary/80 font-semibold transition-colors">Sign in</button>
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
