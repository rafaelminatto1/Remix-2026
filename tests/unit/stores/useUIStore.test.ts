import { beforeEach, describe, expect, it } from "vitest";
import { useUIStore } from "../../../stores/useUIStore";

describe("useUIStore", () => {
  beforeEach(() => {
    useUIStore.getState().toggleSidebar();
    // reset to known state
    const state = useUIStore.getState();
    if (!state.sidebarOpen) useUIStore.getState().toggleSidebar();
  });

  it("should have default state", () => {
    const state = useUIStore.getState();
    expect(state.theme).toBe("system");
    expect(state.commandPaletteOpen).toBe(false);
    expect(state.activeClinicId).toBeNull();
  });

  it("toggleSidebar should flip sidebarOpen", () => {
    const before = useUIStore.getState().sidebarOpen;
    useUIStore.getState().toggleSidebar();
    expect(useUIStore.getState().sidebarOpen).toBe(!before);
  });

  it("setTheme should update theme", () => {
    useUIStore.getState().setTheme("dark");
    expect(useUIStore.getState().theme).toBe("dark");
    useUIStore.getState().setTheme("system");
  });

  it("setCommandPaletteOpen should update state", () => {
    useUIStore.getState().setCommandPaletteOpen(true);
    expect(useUIStore.getState().commandPaletteOpen).toBe(true);
    useUIStore.getState().setCommandPaletteOpen(false);
  });

  it("setActiveClinicId should update clinicId", () => {
    useUIStore.getState().setActiveClinicId("clinic_123");
    expect(useUIStore.getState().activeClinicId).toBe("clinic_123");
    useUIStore.getState().setActiveClinicId(null);
  });

  it("setSidebarCollapsed should update collapsed state", () => {
    useUIStore.getState().setSidebarCollapsed(true);
    expect(useUIStore.getState().sidebarCollapsed).toBe(true);
    useUIStore.getState().setSidebarCollapsed(false);
  });
});
