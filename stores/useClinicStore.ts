import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface WorkingHours {
  start: string;
  end: string;
  days: number[];
}

interface ClinicSettings {
  id: string;
  name: string;
  timezone: string;
  workingHours: WorkingHours;
  whatsappEnabled: boolean;
  aiEnabled: boolean;
  features: Record<string, boolean>;
}

interface ClinicState {
  settings: ClinicSettings | null;
  isLoaded: boolean;
  setSettings: (settings: ClinicSettings) => void;
  updateFeature: (feature: string, enabled: boolean) => void;
  reset: () => void;
}

export const useClinicStore = create<ClinicState>()(
  devtools(
    (set) => ({
      settings: null,
      isLoaded: false,
      setSettings: (settings) => set({ settings, isLoaded: true }, false, "setSettings"),
      updateFeature: (feature, enabled) =>
        set(
          (s) => ({
            settings: s.settings
              ? { ...s.settings, features: { ...s.settings.features, [feature]: enabled } }
              : null,
          }),
          false,
          "updateFeature"
        ),
      reset: () => set({ settings: null, isLoaded: false }, false, "reset"),
    }),
    { name: "ClinicStore" }
  )
);
