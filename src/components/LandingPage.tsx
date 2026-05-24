import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import {
  Heart, ArrowRight, Shield, Brain, Activity, BarChart3,
  Users, HeartPulse, Hospital, Bot, Lock, LayoutDashboard,
  PieChart, FileText, ChevronDown, Sparkles, Zap, Star
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface LandingPageProps {
  onNavigate: (page: string) => void;
}

const features = [
  { icon: Brain, title: "ML-Powered Analysis", description: "Trained on 70,000+ patient records using XGBoost, Random Forest, SVM and Logistic Regression.", color: "from-blue-500/20 to-cyan-500/20 border-blue-500/30", iconColor: "text-blue-400" },
  { icon: Shield, title: "Explainable AI", description: "Understand which factors contribute most to risk assessment with SHAP-based explanations.", color: "from-emerald-500/20 to-teal-500/20 border-emerald-500/30", iconColor: "text-emerald-400" },
  { icon: Activity, title: "Real-Time Prediction", description: "Get instant cardiovascular risk assessments with confidence scoring and actionable insights.", color: "from-rose-500/20 to-pink-500/20 border-rose-500/30", iconColor: "text-rose-400" },
  { icon: BarChart3, title: "Clinical Analytics", description: "Explore model performance, ROC curves, confusion matrices, and feature importance charts.", color: "from-violet-500/20 to-purple-500/20 border-violet-500/30", iconColor: "text-violet-400" },
  { icon: Users, title: "Multi-Profile Family Health", description: "Track cardiovascular risk for multiple family members with separate prediction history.", color: "from-orange-500/20 to-amber-500/20 border-orange-500/30", iconColor: "text-orange-400" },
  { icon: HeartPulse, title: "Health Recommendations", description: "AI suggests lifestyle improvements and preventive measures based on predicted cardiovascular risk.", color: "from-pink-500/20 to-rose-500/20 border-pink-500/30", iconColor: "text-pink-400" },
  { icon: Hospital, title: "Nearby Hospital Discovery", description: "High-risk predictions automatically recommend nearby hospitals for quick medical consultation.", color: "from-sky-500/20 to-blue-500/20 border-sky-500/30", iconColor: "text-sky-400" },
  { icon: Bot, title: "AI Health Assistant", description: "Interactive chatbot answering cardiovascular health questions and explaining prediction results.", color: "from-indigo-500/20 to-violet-500/20 border-indigo-500/30", iconColor: "text-indigo-400" },
  { icon: Lock, title: "Secure Authentication", description: "Supabase authentication with protected routes, secure sessions and role-based access control.", color: "from-teal-500/20 to-emerald-500/20 border-teal-500/30", iconColor: "text-teal-400" },
  { icon: LayoutDashboard, title: "Admin Panel", description: "Dedicated admin portal for monitoring users, predictions and system activity.", color: "from-slate-500/20 to-zinc-500/20 border-slate-500/30", iconColor: "text-slate-400" },
  { icon: PieChart, title: "Admin Analytics", description: "Platform-wide statistics including total predictions, high-risk cases and health trends.", color: "from-cyan-500/20 to-sky-500/20 border-cyan-500/30", iconColor: "text-cyan-400" },
  { icon: FileText, title: "Health Report Generation", description: "Generate downloadable cardiovascular risk reports with medical-style summaries.", color: "from-amber-500/20 to-yellow-500/20 border-amber-500/30", iconColor: "text-amber-400" },
];

const stats = [
  { value: "73.6%", label: "Model Accuracy", icon: Zap },
  { value: "70K+", label: "Training Records", icon: Star },
  { value: "11", label: "Risk Factors", icon: Shield },
  { value: "4", label: "ML Models", icon: Brain },
];

// Floating orb component
function FloatingOrb({ className }: { className: string }) {
  return (
    <motion.div
      className={`absolute rounded-full blur-3xl opacity-20 ${className}`}
      animate={{ scale: [1, 1.2, 1], x: [0, 30, 0], y: [0, -20, 0] }}
      transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

// Animated ECG line
function ECGLine() {
  return (
    <svg className="w-full h-16 opacity-30" viewBox="0 0 800 60" preserveAspectRatio="none">
      <motion.polyline
        points="0,30 80,30 100,10 120,50 140,5 160,55 180,30 260,30 280,30 300,15 320,45 340,30 420,30 440,30 460,12 480,48 500,30 580,30 600,30 620,8 640,52 660,30 740,30 800,30"
        fill="none"
        stroke="hsl(var(--primary))"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 3, ease: "easeInOut" }}
      />
    </svg>
  );
}

// Particle dots in hero
function HeroParticles() {
  const dots = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    duration: Math.random() * 4 + 3,
    delay: Math.random() * 2,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {dots.map((dot) => (
        <motion.div
          key={dot.id}
          className="absolute rounded-full bg-primary/40"
          style={{ left: `${dot.x}%`, top: `${dot.y}%`, width: dot.size, height: dot.size }}
          animate={{ opacity: [0.2, 0.8, 0.2], scale: [1, 1.5, 1] }}
          transition={{ duration: dot.duration, repeat: Infinity, delay: dot.delay, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

// Animated counter
function AnimatedCounter({ value, suffix = "" }: { value: string; suffix?: string }) {
  const [displayed, setDisplayed] = useState("0");
  const numericPart = parseFloat(value.replace(/[^0-9.]/g, ""));
  const isPercentage = value.includes("%");
  const isPlus = value.includes("+");

  useEffect(() => {
    let start = 0;
    const end = numericPart;
    const duration = 1500;
    const step = (end / duration) * 16;
    let current = start;

    const timer = setInterval(() => {
      current += step;
      if (current >= end) {
        current = end;
        clearInterval(timer);
      }
      const display = isPercentage
        ? `${current.toFixed(1)}%`
        : isPlus
        ? `${Math.floor(current)}K+`
        : `${Math.floor(current)}`;
      setDisplayed(display);
    }, 16);

    return () => clearInterval(timer);
  }, [numericPart, isPercentage, isPlus]);

  return <span>{displayed}</span>;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const [counted, setCounted] = useState(false);

  return (
    <div className="min-h-screen overflow-hidden">
      {/* ── HERO ── */}
      <section ref={heroRef} className="relative min-h-screen flex flex-col items-center justify-center bg-gradient-hero text-primary-foreground overflow-hidden">
        {/* Background effects */}
        <HeroParticles />
        <FloatingOrb className="w-96 h-96 bg-primary top-10 -left-20" />
        <FloatingOrb className="w-80 h-80 bg-accent bottom-10 -right-10" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMC4zIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-5" />

        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="container mx-auto px-4 relative z-10 text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm mb-8"
          >
            <Sparkles className="w-4 h-4 text-primary animate-pulse" />
            <span className="text-sm font-medium">AI-Powered Cardiovascular Risk Platform</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </motion.div>

          {/* Main heading */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-display font-bold mb-6 leading-[0.95]"
          >
            <span className="block">Cardio</span>
            <span className="block bg-gradient-to-r from-sky-300 via-cyan-300 to-teal-300 bg-clip-text text-transparent">
              Risk AI
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="text-lg md:text-xl text-white/65 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Advanced cardiovascular disease risk prediction powered by machine learning.
            Get instant, explainable, clinical-grade assessments — built by{" "}
            <span className="text-white/90 font-semibold">Dhruv Kapdi</span>.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
          >
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Button
                size="lg"
                onClick={() => onNavigate("predict")}
                className="relative overflow-hidden bg-white text-slate-900 hover:bg-white/90 px-8 py-6 text-base font-semibold rounded-2xl shadow-2xl group"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Start Assessment
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </Button>
            </motion.div>

            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Button
                size="lg"
                onClick={() => onNavigate("analytics")}
                className="bg-white/10 hover:bg-white/20 border border-white/25 text-white backdrop-blur-sm px-8 py-6 text-base font-semibold rounded-2xl"
              >
                View Analytics
              </Button>
            </motion.div>
          </motion.div>

          {/* ECG line */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="max-w-2xl mx-auto mb-12"
          >
            <ECGLine />
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            onViewportEnter={() => setCounted(true)}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
          >
            {stats.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 + i * 0.1 }}
                className="bg-white/8 backdrop-blur-sm border border-white/15 rounded-2xl p-4 md:p-5 text-center"
              >
                <s.icon className="w-5 h-5 text-primary mx-auto mb-2 opacity-80" />
                <div className="text-2xl md:text-3xl font-display font-bold text-white">
                  {counted ? <AnimatedCounter value={s.value} /> : "0"}
                </div>
                <div className="text-xs md:text-sm text-white/55 mt-0.5">{s.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <ChevronDown className="w-6 h-6 text-white/40" />
        </motion.div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="relative py-24 md:py-32 scroll-mt-20">
        {/* Subtle background */}
        <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background pointer-events-none" />

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span className="text-sm font-medium text-primary">Everything you need</span>
            </div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground mb-5">
              Clinical-Grade AI Platform
            </h2>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
              State-of-the-art machine learning models trained on real-world cardiovascular data,
              wrapped in an intuitive interface.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: Math.min(i * 0.05, 0.35), duration: 0.5 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className={`group relative bg-gradient-to-br ${f.color} border rounded-2xl p-5 md:p-6 backdrop-blur-sm overflow-hidden transition-all duration-300 hover:shadow-lg`}
              >
                {/* Shine effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="relative z-10">
                  <div className="w-11 h-11 rounded-xl bg-background/50 backdrop-blur-sm border border-border/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <f.icon className={`w-5 h-5 ${f.iconColor}`} />
                  </div>
                  <h3 className="font-display font-semibold text-foreground mb-2 text-sm md:text-base leading-snug">
                    {f.title}
                  </h3>
                  <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">
                    {f.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-20 md:py-28 bg-muted/20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Three simple steps to your personalized cardiovascular risk report
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto relative">
            {/* Connector line (desktop) */}
            <div className="hidden md:block absolute top-10 left-1/3 right-1/3 h-0.5 bg-gradient-to-r from-primary/20 via-primary/60 to-primary/20" />

            {[
              { step: "01", icon: FileText, title: "Enter Health Data", desc: "Input your basic vitals — age, blood pressure, cholesterol, lifestyle factors." },
              { step: "02", icon: Brain, title: "AI Analyzes", desc: "Four ML models run simultaneously, weighted by performance to give the most accurate result." },
              { step: "03", icon: HeartPulse, title: "Get Your Report", desc: "Instant risk score, key factors driving it, recommendations, and downloadable PDF report." },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="text-center relative"
              >
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/20 mb-5 relative mx-auto">
                  <item.icon className="w-8 h-8 text-primary" />
                  <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display font-semibold text-foreground text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="container mx-auto px-4 py-20 md:py-28">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-hero text-primary-foreground"
        >
          <HeroParticles />
          <FloatingOrb className="w-64 h-64 bg-primary -top-10 -right-10" />
          <FloatingOrb className="w-48 h-48 bg-accent -bottom-10 -left-10" />

          <div className="relative z-10 text-center px-6 py-16 md:py-20">
            <motion.div
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", delay: 0.2 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/10 border border-white/20 mb-6"
            >
              <Heart className="w-8 h-8 text-white" />
            </motion.div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-5">
              Your heart health matters.
            </h2>
            <p className="text-white/65 mb-8 max-w-lg mx-auto text-base md:text-lg">
              Join thousands who've already assessed their cardiovascular risk with AI-powered precision.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Button
                  size="lg"
                  onClick={() => onNavigate("predict")}
                  className="bg-white text-slate-900 hover:bg-white/90 px-8 py-6 text-base font-semibold rounded-2xl shadow-2xl"
                >
                  Start Free Assessment
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Button
                  size="lg"
                  onClick={() => onNavigate("signup")}
                  className="bg-white/10 hover:bg-white/20 border border-white/25 text-white backdrop-blur-sm px-8 py-6 text-base font-semibold rounded-2xl"
                >
                  Create Account
                </Button>
              </motion.div>
            </div>

            <p className="mt-8 text-white/35 text-sm">
              Built with ❤️ by Dhruv Kapdi · Powered by Supabase + React
            </p>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
