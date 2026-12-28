import type { Metadata, Viewport } from "next";

import "@/styles/tokens.css";
import "./globals.css";
import { themeInitScript } from "@/lib/theme/themeScript";

const DESCRIPTION = "Converse com os seus dados: análises, gráficos e explicações em português.";

export const metadata: Metadata = {
  // Absolute base for the share image. Set NEXT_PUBLIC_SITE_URL when the app has its real address.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "NEXO", template: "%s · NEXO" },
  description: DESCRIPTION,
  applicationName: "NEXO",
  openGraph: { title: "NEXO", description: DESCRIPTION, siteName: "NEXO", locale: "pt_BR", type: "website" },
};

// The color of the browser bar on phones: the page background of each theme (--nx-background).
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f9fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1318" },
  ],
  colorScheme: "light dark",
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
