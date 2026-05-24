import { Heart, Moon, Sun, Activity, LogOut, Menu, X, Users, Bell } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

interface NavbarProps {
  user?: any;
  onSignOut?: () => void;
}

const navItems = [
  { id: "/", label: "Home" },
  { id: "features", label: "Features", isSection: true },
  { id: "/predict", label: "Predict", requiresAuth: true },
  { id: "/analytics", label: "Analytics", requiresAuth: true },
  { id: "/history", label: "History", requiresAuth: true },
  { id: "/profiles", label: "Profiles", icon: Users, requiresAuth: true },
];

export function Navbar({ user, onSignOut }: NavbarProps) {
  const { isDark, toggle } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile on route change
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const visibleItems = navItems.filter((item) => !item.requiresAuth || user);

  const handleFeaturesClick = () => {
    if (location.pathname === "/") {
      document.getElementById("features")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      navigate("/");
      setTimeout(() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth", block: "start" }), 250);
    }
    setMobileOpen(false);
  };

  const isActiveItem = (item: typeof navItems[0]) => {
    if (item.isSection) return false;
    return location.pathname === item.id;
  };

  return (
    <>
      <motion.nav
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-card/90 backdrop-blur-xl border-b border-border/60 shadow-sm"
            : "bg-card/70 backdrop-blur-md border-b border-border/30"
        }`}
      >
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-primary/10 group-hover:bg-primary/15 transition-colors">
              <Heart className="w-4.5 h-4.5 text-primary group-hover:scale-110 transition-transform" />
              <Activity className="absolute w-3 h-3 text-emerald-400 -top-0.5 -right-0.5 animate-pulse" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display font-bold text-base text-foreground">
                Cardio<span className="bg-gradient-to-r from-sky-500 to-teal-400 bg-clip-text text-transparent">Risk</span> AI
              </span>
              <span className="text-[9px] text-muted-foreground/60 font-medium tracking-wider uppercase hidden sm:block">by Dhruv Kapdi</span>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-0.5">
            {visibleItems.map((item) =>
              item.isSection ? (
                <button
                  key={item.id}
                  onClick={handleFeaturesClick}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-all"
                >
                  {item.label}
                </button>
              ) : (
                <Link
                  key={item.id}
                  to={item.id}
                  className={`relative px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5 ${
                    isActiveItem(item)
                      ? "text-primary bg-primary/8"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
                  }`}
                >
                  {item.icon && <item.icon className="w-3.5 h-3.5" />}
                  {item.label}
                  {isActiveItem(item) && (
                    <motion.span
                      layoutId="activeTab"
                      className="absolute inset-0 rounded-xl bg-primary/10 -z-10"
                    />
                  )}
                </Link>
              )
            )}
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-1.5">
            {user ? (
              <span className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-1.5 max-w-[160px] truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span className="truncate">{user.user_metadata?.full_name || user.email}</span>
              </span>
            ) : (
              <Link to="/login">
                <Button variant="outline" size="sm" className="rounded-xl text-sm h-8 hidden sm:flex">
                  Sign In
                </Button>
              </Link>
            )}

            {user && (
              <Button
                variant="ghost"
                size="icon"
                className="rounded-xl h-9 w-9 text-muted-foreground hover:text-foreground relative"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggle}
              className="rounded-xl h-9 w-9 text-muted-foreground hover:text-foreground"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={isDark ? "sun" : "moon"}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </motion.div>
              </AnimatePresence>
            </Button>

            {user && onSignOut && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onSignOut}
                className="rounded-xl h-9 w-9 text-muted-foreground hover:text-destructive"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden rounded-xl h-9 w-9"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={mobileOpen ? "x" : "menu"}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </motion.div>
              </AnimatePresence>
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden border-t border-border/50 bg-card/95 backdrop-blur-xl overflow-hidden"
            >
              <div className="px-4 py-3 space-y-1">
                {visibleItems.map((item, i) =>
                  item.isSection ? (
                    <motion.button
                      key={item.id}
                      initial={{ x: -10, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={handleFeaturesClick}
                      className="block w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
                    >
                      {item.label}
                    </motion.button>
                  ) : (
                    <motion.div
                      key={item.id}
                      initial={{ x: -10, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Link
                        to={item.id}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-2 w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                          isActiveItem(item)
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                        }`}
                      >
                        {item.icon && <item.icon className="w-4 h-4" />}
                        {item.label}
                      </Link>
                    </motion.div>
                  )
                )}

                <div className="pt-2 pb-1 flex items-center gap-2 border-t border-border/50 mt-2">
                  {!user ? (
                    <Link to="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                      <Button variant="outline" size="sm" className="w-full rounded-xl">Sign In</Button>
                    </Link>
                  ) : (
                    <div className="flex items-center gap-2 flex-1 text-xs text-muted-foreground px-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span className="truncate">{user.user_metadata?.full_name || user.email}</span>
                    </div>
                  )}
                  {user && onSignOut && (
                    <Button variant="ghost" size="sm" onClick={onSignOut} className="text-muted-foreground hover:text-destructive rounded-xl gap-1.5">
                      <LogOut className="w-3.5 h-3.5" />
                      Sign out
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </>
  );
}
