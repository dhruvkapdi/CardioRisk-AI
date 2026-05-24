import { Outlet, Navigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/hooks/use-auth";
import { useRole } from "@/hooks/use-role";
import { HealthChatAssistant } from "@/components/HealthChatAssistant";
import { motion } from "framer-motion";

export function AppLayout() {
  const { user, loading, signOut } = useAuth();
  const { isAdmin, roleLoading } = useRole(user?.id);

  if (loading || (user && roleLoading)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-ping" />
            <div className="absolute inset-2 rounded-full bg-primary/10 flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
            </div>
          </div>
          <p className="text-sm text-muted-foreground animate-pulse">Loading CardioRisk AI...</p>
        </div>
      </div>
    );
  }

  if (user && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar user={user} onSignOut={user ? handleSignOut : undefined} />
      <motion.main
        className="flex-1"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <Outlet />
      </motion.main>
      <Footer />
      {user && <HealthChatAssistant predictionResult={null} />}
    </div>
  );
}
