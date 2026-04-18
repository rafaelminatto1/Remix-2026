import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

type Theme = "light" | "dark" | "system";

interface UIState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  theme: Theme;
  commandPaletteOpen: boolean;
  activeClinicId: string | null;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setTheme: (theme: Theme) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setActiveClinicId: (id: string | null) => void;
}

export const useUIStore = create<UIState>()(
  devtools(
    persist(
      (set) => ({
        sidebarOpen: true,
        sidebarCollapsed: false,
        theme: "system",
        commandPaletteOpen: false,
        activeClinicId: null,
        toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen }), false, "toggleSidebar"),
        setSidebarCollapsed: (collapsed) =>
          set({ sidebarCollapsed: collapsed }, false, "setSidebarCollapsed"),
        setTheme: (theme) => set({ theme }, false, "setTheme"),
        setCommandPaletteOpen: (open) =>
          set({ commandPaletteOpen: open }, false, "setCommandPaletteOpen"),
        setActiveClinicId: (id) => set({ activeClinicId: id }, false, "setActiveClinicId"),
      }),
      {
        name: "fisioflow-ui",
        partialize: (state) => ({
          theme: state.theme,
          sidebarCollapsed: state.sidebarCollapsed,
        }),
      }
    ),
    { name: "UIStore" }
  )
);
