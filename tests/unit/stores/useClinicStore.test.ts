import { beforeEach, describe, expect, it } from "vitest";
import { useClinicStore } from "../../../stores/useClinicStore";

const mockSettings = {
  id: "clinic_123",
  name: "Clínica Teste",
  timezone: "America/Sao_Paulo",
  workingHours: { start: "08:00", end: "18:00", days: [1, 2, 3, 4, 5] },
  whatsappEnabled: true,
  aiEnabled: true,
  features: { postural_analysis: true, ai_scribe: false },
};

describe("useClinicStore", () => {
  beforeEach(() => {
    useClinicStore.getState().reset();
  });

  it("should start with null settings", () => {
    expect(useClinicStore.getState().settings).toBeNull();
    expect(useClinicStore.getState().isLoaded).toBe(false);
  });

  it("setSettings should store settings and mark loaded", () => {
    useClinicStore.getState().setSettings(mockSettings);
    const { settings, isLoaded } = useClinicStore.getState();
    expect(settings?.id).toBe("clinic_123");
    expect(settings?.name).toBe("Clínica Teste");
    expect(isLoaded).toBe(true);
  });

  it("updateFeature should toggle a feature flag", () => {
    useClinicStore.getState().setSettings(mockSettings);
    useClinicStore.getState().updateFeature("ai_scribe", true);
    expect(useClinicStore.getState().settings?.features.ai_scribe).toBe(true);
  });

  it("updateFeature should not crash when settings is null", () => {
    expect(() => {
      useClinicStore.getState().updateFeature("ai_scribe", true);
    }).not.toThrow();
  });

  it("reset should clear settings", () => {
    useClinicStore.getState().setSettings(mockSettings);
    useClinicStore.getState().reset();
    expect(useClinicStore.getState().settings).toBeNull();
    expect(useClinicStore.getState().isLoaded).toBe(false);
  });
});
