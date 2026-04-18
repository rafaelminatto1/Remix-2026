import * as Sentry from "@sentry/react";
import { onCLS, onFCP, onINP, onLCP, onTTFB } from "web-vitals";
import { capturePostHogEvent } from "./posthog";

type MetricName = "CLS" | "FCP" | "INP" | "LCP" | "TTFB";

function reportWebVital(name: MetricName, value: number, rating: string): void {
  // Send to PostHog for product analytics
  capturePostHogEvent("web_vital", { metric: name, value: Math.round(value), rating });

  // Flag poor metrics to Sentry
  if (rating === "poor") {
    Sentry.addBreadcrumb({
      category: "web-vitals",
      message: `${name} is poor: ${Math.round(value)}`,
      level: "warning",
      data: { name, value, rating },
    });
  }
}

export function initWebVitals(): void {
  onCLS((m) => reportWebVital("CLS", m.value * 1000, m.rating));
  onFCP((m) => reportWebVital("FCP", m.value, m.rating));
  onINP((m) => reportWebVital("INP", m.value, m.rating));
  onLCP((m) => reportWebVital("LCP", m.value, m.rating));
  onTTFB((m) => reportWebVital("TTFB", m.value, m.rating));
}
