import { describe, it, expect } from "vitest";
import { getGoogleCalendarLink, getOutlookCalendarLink } from "@/utils/calendarUtils";

describe("calendarUtils", () => {
  const mockParams = {
    title: "Sessão de Fisioterapia",
    startTime: "2023-12-25T10:00:00.000Z",
    endTime: "2023-12-25T11:00:00.000Z",
    description: "Avaliação inicial do paciente",
    location: "Clínica FisioFlow",
  };

  describe("getGoogleCalendarLink", () => {
    it("should generate a correct Google Calendar link with all parameters", () => {
      const link = getGoogleCalendarLink(mockParams);
      const url = new URL(link);

      expect(url.origin).toBe("https://calendar.google.com");
      expect(url.pathname).toBe("/calendar/render");
      expect(url.searchParams.get("action")).toBe("TEMPLATE");
      expect(url.searchParams.get("text")).toBe(mockParams.title);
      expect(url.searchParams.get("dates")).toBe("20231225T100000Z/20231225T110000Z");
      expect(url.searchParams.get("details")).toBe(mockParams.description);
      expect(url.searchParams.get("location")).toBe(mockParams.location);
    });

    it("should handle missing optional parameters", () => {
      const { description, location, ...requiredParams } = mockParams;
      const link = getGoogleCalendarLink(requiredParams);
      const url = new URL(link);

      expect(url.searchParams.get("details")).toBe("");
      expect(url.searchParams.get("location")).toBe("");
    });

    it("should correctly format dates by removing hyphens, colons, and milliseconds", () => {
      const params = {
        ...mockParams,
        startTime: "2024-01-01T12:34:56.789Z",
        endTime: "2024-01-01T13:34:56.789Z",
      };
      const link = getGoogleCalendarLink(params);
      const url = new URL(link);
      expect(url.searchParams.get("dates")).toBe("20240101T123456Z/20240101T133456Z");
    });

    it("should properly encode special characters", () => {
      const params = {
        ...mockParams,
        title: "Event & Special @ Character",
      };
      const link = getGoogleCalendarLink(params);
      // URLSearchParams handles encoding, so we check if it's encoded in the string or just use URL to check
      const url = new URL(link);
      expect(url.searchParams.get("text")).toBe(params.title);
      expect(link).toContain("text=Event+%26+Special+%40+Character");
    });
  });

  describe("getOutlookCalendarLink", () => {
    it("should generate a correct Outlook Calendar link with all parameters", () => {
      const link = getOutlookCalendarLink(mockParams);
      const url = new URL(link);

      expect(url.origin).toBe("https://outlook.office.com");
      expect(url.pathname).toBe("/calendar/0/deeplink/compose");
      expect(url.searchParams.get("subject")).toBe(mockParams.title);
      expect(url.searchParams.get("startdt")).toBe(mockParams.startTime);
      expect(url.searchParams.get("enddt")).toBe(mockParams.endTime);
      expect(url.searchParams.get("body")).toBe(mockParams.description);
      expect(url.searchParams.get("location")).toBe(mockParams.location);
    });

    it("should handle missing optional parameters", () => {
      const { description, location, ...requiredParams } = mockParams;
      const link = getOutlookCalendarLink(requiredParams);
      const url = new URL(link);

      expect(url.searchParams.get("body")).toBe("");
      expect(url.searchParams.get("location")).toBe("");
    });
  });
});
