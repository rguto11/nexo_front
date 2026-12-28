import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { LoginForm } from "@/components/login/LoginForm";
import { BrandBackground } from "./BrandBackground";
import { Logo } from "./Logo";
import { LogoMark } from "./LogoMark";

const FULL = { minHeight: "100vh" } as const;

const meta = {
  title: "Marca/Fundo",
  component: BrandBackground,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof BrandBackground>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The wash alone, light theme. */
export const Claro: Story = {
  args: { theme: "light", style: FULL },
  globals: { theme: "light" },
};

/** The wash alone, dark theme. */
export const Escuro: Story = {
  args: { theme: "dark", style: FULL },
  globals: { theme: "dark" },
};

/** Follows the theme switch in the toolbar. */
export const SegueOTema: Story = {
  args: { theme: "auto", style: FULL },
};

// The login card over the wash, with the new logo, the way the login screen could look.
function LoginOver({ theme }: { theme: "light" | "dark" | "auto" }) {
  return (
    <BrandBackground theme={theme} style={FULL}>
      <div style={{ flex: 1, display: "grid", placeItems: "center", padding: 16 }}>
        <LoginForm brand={<Logo layout="horizontal" tone="auto" height={32} />} onSubmit={fn()} />
      </div>
    </BrandBackground>
  );
}

// `globals: { theme }` sets the app theme for the story, so the card (which uses the
// theme colors) and the background change together.
export const LoginClaro: StoryObj<typeof LoginOver> = { globals: { theme: "light" }, render: () => <LoginOver theme="light" /> };
export const LoginEscuro: StoryObj<typeof LoginOver> = { globals: { theme: "dark" }, render: () => <LoginOver theme="dark" /> };

// The empty chat ("Vamos olhar seus dados?") over the wash.
function EmptyChat({ theme }: { theme: "light" | "dark" | "auto" }) {
  return (
    <BrandBackground theme={theme} style={FULL}>
      <div style={{ flex: 1, display: "grid", placeItems: "center", padding: 24 }}>
        <div style={{ display: "grid", justifyItems: "center", gap: 16, textAlign: "center", maxWidth: 460, color: theme === "dark" ? "#e2e6eb" : "#191c1e", fontFamily: "var(--nx-font)" }}>
          <LogoMark tone={theme === "dark" ? "on-dark" : theme === "light" ? "color" : "auto"} size={84} decorative />
          <h2 style={{ margin: 0, fontSize: 30, fontWeight: 600 }}>Vamos olhar seus dados?</h2>
          <p style={{ margin: 0, opacity: 0.8 }}>Arraste uma planilha para cá e pergunte o que quiser. Eu leio, explico e mostro os gráficos aqui mesmo.</p>
          <div
            style={{
              marginTop: 8,
              width: "100%",
              padding: "28px 16px",
              borderRadius: 16,
              border: `2px dashed ${theme === "dark" ? "rgba(168,197,255,.45)" : "rgba(0,88,190,.35)"}`,
              background: theme === "dark" ? "rgba(26,32,39,.72)" : "rgba(255,255,255,.72)",
              backdropFilter: "blur(6px)",
            }}
          >
            <strong>Solte a planilha aqui</strong>
            <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>ou clique para escolher · CSV ou XLSX · até 50 MB</div>
          </div>
        </div>
      </div>
    </BrandBackground>
  );
}

export const ChatVazioClaro: StoryObj<typeof EmptyChat> = { globals: { theme: "light" }, render: () => <EmptyChat theme="light" /> };
export const ChatVazioEscuro: StoryObj<typeof EmptyChat> = { globals: { theme: "dark" }, render: () => <EmptyChat theme="dark" /> };
