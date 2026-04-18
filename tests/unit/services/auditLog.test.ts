import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../../lib/firebase", () => ({ db: {} }));
vi.mock("firebase/firestore", () => ({
  addDoc: vi.fn(() => Promise.resolve({ id: "audit-123" })),
  collection: vi.fn(() => ({})),
  serverTimestamp: vi.fn(() => new Date()),
}));

describe("auditLog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve importar logAudit sem erros", async () => {
    const { logAudit } = await import("../../../services/auditLog");
    expect(logAudit).toBeDefined();
    expect(typeof logAudit).toBe("function");
  });

  it("deve chamar addDoc ao registrar audit", async () => {
    const { addDoc } = await import("firebase/firestore");
    const { logAudit } = await import("../../../services/auditLog");

    await logAudit({
      action: "patient.create",
      userId: "user-123",
      clinicId: "clinic-456",
      resourceId: "patient-789",
    });

    expect(addDoc).toHaveBeenCalledOnce();
  });
});
