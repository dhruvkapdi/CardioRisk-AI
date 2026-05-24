import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Mail, Lock, Eye, EyeOff, Activity, ArrowRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface LoginPageProps {
  onLogin: (email: string, password: string) => Promise<{ error: any }>;
  onNavigate: (page: string) => void;
}

export function LoginPage({ onLogin, onNavigate }: LoginPageProps) {
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const loginEmail = method === "phone"
      ? `${phone.replace(/\D/g, "")}@phone.cardiorisk.ai`
      : email;
    const { error } = await onLogin(loginEmail, password);
    if (error) { setError(error.message); setLoading(false); }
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
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="relative z-10 text-center max-w-sm">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white/10 border border-white/20 mb-8 relative">
            <Heart className="w-10 h-10 text-white" />
            <Activity className="absolute w-5 h-5 text-emerald-300 -top-1 -right-1 animate-pulse" />
          </div>
          <h2 className="text-3xl font-display font-bold mb-4">Know your heart,<br />protect your life.</h2>
          <p className="text-white/60 text-sm leading-relaxed mb-8">AI-powered cardiovascular risk prediction trained on 70,000+ patient records. Built by Dhruv Kapdi.</p>
          <div className="grid grid-cols-3 gap-3">
            {[{ v: "73.6%", l: "Accuracy" }, { v: "70K+", l: "Records" }, { v: "4", l: "Models" }].map((s) => (
              <div key={s.l} className="bg-white/8 border border-white/15 rounded-xl p-3">
                <div className="text-lg font-display font-bold">{s.v}</div>
                <div className="text-xs text-white/50">{s.l}</div>
              </div>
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
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="relative w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <Heart className="w-5 h-5 text-primary" />
              <Activity className="absolute w-3 h-3 text-emerald-400 -top-0.5 -right-0.5 animate-pulse" />
            </div>
            <span className="font-display font-bold text-lg text-foreground">Cardio<span className="text-primary">Risk</span> AI</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-2">Welcome back</h1>
            <p className="text-muted-foreground">Sign in to your CardioRisk AI account</p>
          </div>

          <div className="bg-card rounded-2xl border border-border/50 shadow-card p-8">
            {/* Method toggle */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-muted/40 rounded-xl mb-6">
              {(["email", "phone"] as const).map((m) => (
                <button key={m} type="button" onClick={() => setMethod(m)}
                  className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${method === m ? "bg-card shadow-sm text-foreground border border-border/50" : "text-muted-foreground hover:text-foreground"}`}>
                  {m === "email" ? <Mail className="w-3.5 h-3.5" /> : <Phone className="w-3.5 h-3.5" />}
                  {m === "email" ? "Email" : "Mobile"}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                  className="p-3 rounded-xl bg-destructive/8 border border-destructive/20 text-destructive text-sm">{error}</motion.div>
              )}

              <AnimatePresence mode="wait">
                {method === "email" ? (
                  <motion.div key="email" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="space-y-2">
                    <Label htmlFor="email" className="text-foreground font-medium">Email address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="pl-10 h-11 rounded-xl bg-muted/30 border-border/60 focus:bg-background" required />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div key="phone" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-2">
                    <Label htmlFor="phone" className="text-foreground font-medium">Mobile number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className="pl-10 h-11 rounded-xl bg-muted/30 border-border/60 focus:bg-background" required />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-foreground font-medium">Password</Label>
                  <button type="button" onClick={() => onNavigate("forgot-password")} className="text-xs text-primary hover:text-primary/80 transition-colors">Forgot password?</button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="pl-10 pr-10 h-11 rounded-xl bg-muted/30 border-border/60 focus:bg-background" required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" className="w-full h-11 rounded-xl text-sm font-semibold shadow-primary-glow group" disabled={loading}>
                {loading ? (
                  <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />Signing in...</span>
                ) : (
                  <span className="flex items-center gap-2">Sign In <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" /></span>
                )}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground mt-6">
              Don't have an account?{" "}
              <button onClick={() => onNavigate("signup")} className="text-primary hover:text-primary/80 font-semibold transition-colors">Sign up free</button>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
