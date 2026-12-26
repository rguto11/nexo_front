import type { Metadata } from "next";

import "@/styles/tokens.css";
import "./globals.css";
import { themeInitScript } from "@/lib/theme/themeScript";

export const metadata: Metadata = {
  title: "NEXO",
  description: "Converse com os seus dados: análises, gráficos e explicações em português.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the init script may switch data-theme to "dark"
    // before React hydrates, which would otherwise be reported as a mismatch.
    <html lang="pt-BR" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
