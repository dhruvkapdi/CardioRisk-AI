import { PredictionForm } from "@/components/PredictionForm";
import { ResultsPanel } from "@/components/ResultsPanel";
import { ProfileSelector } from "@/components/ProfileSelector";
import { PatientInput, PredictionResult } from "@/types/cardiorisk";
import { HealthProfile } from "@/hooks/use-health-profiles";
import { AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface PredictPageProps {
  onPredict: (input: PatientInput, profileId?: string | null) => void;
  isLoading: boolean;
  result: PredictionResult | null;
  onClearResult: () => void;
  profiles: HealthProfile[];
  activeProfileId: string | null;
  onSelectProfile: (id: string | null) => void;
  predictionError?: string | null;
}

export function PredictPage({
  onPredict, isLoading, result, onClearResult,
  profiles, activeProfileId, onSelectProfile, predictionError
}: PredictPageProps) {
  const activeProfile = profiles.find(p => p.id === activeProfileId) ?? null;

  const prefillValues = activeProfile ? {
    age: activeProfile.age,
    gender: activeProfile.gender,
    height: Number(activeProfile.height),
    weight: Number(activeProfile.weight),
    ap_hi: activeProfile.default_ap_hi,
    ap_lo: activeProfile.default_ap_lo,
    cholesterol: activeProfile.default_cholesterol,
    gluc: activeProfile.default_glucose,
    smoke: activeProfile.default_smoke,
    alco: activeProfile.default_alco,
    active: activeProfile.default_active,
  } : undefined;

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl space-y-4">
      {!result && (
        <ProfileSelector
          profiles={profiles}
          activeProfileId={activeProfileId}
          onSelect={onSelectProfile}
        />
      )}

      {/* Error banner */}
      <AnimatePresence>
        {predictionError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-start gap-3 p-4 rounded-xl bg-destructive/8 border border-destructive/25 text-destructive"
          >
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Prediction failed</p>
              <p className="text-xs mt-0.5 text-destructive/80">{predictionError}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {result ? (
        <ResultsPanel result={result} onBack={onClearResult} />
      ) : (
        <PredictionForm
          onSubmit={(input) => onPredict(input, activeProfileId)}
          isLoading={isLoading}
          prefillValues={prefillValues}
          prefillKey={activeProfileId}
        />
      )}
    </div>
  );
}
