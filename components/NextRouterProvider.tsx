"use client";

import type React from "react";
import { RouterContext } from "../hooks/useRouter";

export function NextRouterProvider({ children }: { children?: React.ReactNode }) {
  const routerAdapter = {
    push: (path: string) => {
      if (typeof window === "undefined") return;
      window.history.pushState(null, "", path.startsWith("/") ? path : `/${path}`);
      window.dispatchEvent(new Event("fisioflow:navigation"));
    },
    back: () => {
      if (typeof window !== "undefined") window.history.back();
    },
  };

  return <RouterContext.Provider value={routerAdapter}>{children}</RouterContext.Provider>;
}
