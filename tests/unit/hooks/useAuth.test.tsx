import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Mock the firebase module before importing useAuth
vi.mock("../../../lib/firebase", () => ({
  db: {},
  auth: { currentUser: null },
}));

describe("useAuth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve exportar AuthProvider e useAuth", async () => {
    const module = await import("../../../hooks/useAuth");
    expect(module.AuthProvider).toBeDefined();
    expect(module.useAuth).toBeDefined();
  });

  it("useAuth retorna estrutura correta", async () => {
    const { useAuth, AuthProvider } = await import("../../../hooks/useAuth");
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );

    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => {
      // Hook deve ter as propriedades esperadas
      expect(result.current).toHaveProperty("user");
      expect(result.current).toHaveProperty("loading");
    });
  });
});
