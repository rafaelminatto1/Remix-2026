"use client";

import React from "react";

export interface RouterContextType {
  push: (path: string) => void;
  back: () => void;
}

export const RouterContext = React.createContext<RouterContextType | null>(null);

export const useRouter = () => {
  const context = React.useContext(RouterContext);
  if (!context) {
    return {
      push: (_path: string) => {},
      back: () => {},
    };
  }
  return context;
};

export const useSearchParams = () => {
  const [search, setSearch] = React.useState(() =>
    typeof window === "undefined" ? "" : window.location.search
  );

  React.useEffect(() => {
    const updateSearch = () => setSearch(window.location.search);
    window.addEventListener("popstate", updateSearch);
    window.addEventListener("fisioflow:navigation", updateSearch);
    return () => {
      window.removeEventListener("popstate", updateSearch);
      window.removeEventListener("fisioflow:navigation", updateSearch);
    };
  }, []);

  return React.useMemo(() => new URLSearchParams(search), [search]);
};
