import { Heart, Activity, Github, Linkedin, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border/50 bg-card/40 backdrop-blur-sm mt-auto">
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="sm:col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-3 group w-fit">
              <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 group-hover:bg-primary/15 transition-colors">
                <Heart className="w-4 h-4 text-primary" />
                <Activity className="absolute w-2.5 h-2.5 text-emerald-400 -top-0.5 -right-0.5" />
              </div>
              <span className="font-display font-bold text-foreground">
                Cardio<span className="bg-gradient-to-r from-sky-500 to-teal-400 bg-clip-text text-transparent">Risk</span> AI
              </span>
            </Link>
            <p className="text-xs text-muted-foreground leading-relaxed mb-4 max-w-[220px]">
              AI-powered cardiovascular risk prediction. Clinical-grade machine learning for everyone.
            </p>
            <p className="text-xs text-muted-foreground">
              Built by{" "}
              <span className="font-semibold text-foreground">Dhruv Kapdi</span>
            </p>
          </div>

          {/* Product */}
          <div>
            <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">Product</p>
            <ul className="space-y-2">
              {[
                { label: "Risk Assessment", to: "/predict" },
                { label: "Analytics", to: "/analytics" },
                { label: "History", to: "/history" },
                { label: "Health Profiles", to: "/profiles" },
              ].map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Tech */}
          <div>
            <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">Technology</p>
            <ul className="space-y-2">
              {["React + TypeScript", "Supabase", "XGBoost / Random Forest", "Framer Motion", "Tailwind CSS"].map((t) => (
                <li key={t} className="text-xs text-muted-foreground">{t}</li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">Connect</p>
            <div className="flex gap-3">
              {[
                { icon: Github, label: "GitHub", href: "#" },
                { icon: Linkedin, label: "LinkedIn", href: "#" },
                { icon: Mail, label: "Email", href: "#" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-8 h-8 rounded-lg bg-muted/60 border border-border/50 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all hover:border-border"
                >
                  <s.icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
              For educational purposes only.<br />
              Not a substitute for medical advice.
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-border/40 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            © {year} CardioRisk AI · Dhruv Kapdi. All rights reserved.
          </p>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            All systems operational
          </div>
        </div>
      </div>
    </footer>
  );
}
