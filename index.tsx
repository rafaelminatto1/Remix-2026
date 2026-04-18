import React from "react";
import ReactDOM from "react-dom/client";
import "./styles/index.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import App from "./App";
import { AuthProvider } from "./hooks/useAuth";
import { initWebVitals } from "./lib/performance";
import { initPostHog } from "./lib/posthog";
import { queryClient } from "./lib/queryClient";
import { initSentry, SentryErrorBoundary } from "./lib/sentry";

initSentry();
initPostHog();
initWebVitals();

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <SentryErrorBoundary
        fallback={<p style={{ padding: "2rem" }}>Algo deu errado. Recarregue a página.</p>}
      >
        <AuthProvider>
          <App />
        </AuthProvider>
      </SentryErrorBoundary>
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  </React.StrictMode>
);
