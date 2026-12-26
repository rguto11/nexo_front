"use client";

import { useCallback, useSyncExternalStore } from "react";

import { THEME_STORAGE_KEY } from "./themeScript";

export type Theme = "light" | "dark";

function readTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

// The <html> attribute is the single source of truth, so any change to it
// (this hook, Storybook's toolbar, the init script) updates every component.
function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/** Apply a theme to the page and remember it for the next visit. */
export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private mode or blocked storage: the theme still applies for this visit.
  }
}

export function useTheme(): { theme: Theme; setTheme: (theme: Theme) => void } {
  // On the server there is no document, so the first render assumes "light";
  // the init script has already fixed the attribute before React hydrates.
  const theme = useSyncExternalStore(subscribe, readTheme, () => "light" as const);
  const setTheme = useCallback((next: Theme) => applyTheme(next), []);
  return { theme, setTheme };
}
