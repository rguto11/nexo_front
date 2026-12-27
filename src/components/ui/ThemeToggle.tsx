"use client";

import { useTheme } from "@/lib/theme/useTheme";
import { IconButton } from "./Button";
import { Icon } from "./Icon";

/**
 * One button that switches between the light and the dark theme. For screens that
 * have no menu to reach the settings (the login). Inside the app, the same choice is in Configurações.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const toDark = theme === "light";
  return (
    <IconButton
      className={className}
      aria-label={toDark ? "Usar o tema escuro" : "Usar o tema claro"}
      title={toDark ? "Tema escuro" : "Tema claro"}
      onClick={() => setTheme(toDark ? "dark" : "light")}
    >
      <Icon name={toDark ? "dark_mode" : "light_mode"} />
    </IconButton>
  );
}
