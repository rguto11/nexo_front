import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactNode } from "react";

import { AppIcon } from "./AppIcon";
import { BRAND } from "./colors";
import { Logo } from "./Logo";
import { LogoMark } from "./LogoMark";
import { Wordmark } from "./Wordmark";

// Each panel has its own fixed background, so the light and the dark version can be
// compared side by side whatever the theme switch in the toolbar says.
function Panel({ dark = false, title, children }: { dark?: boolean; title: string; children: ReactNode }) {
  return (
    <section
      style={{
        flex: "1 1 360px",
        padding: 28,
        background: dark ? BRAND.night : "#ffffff",
        color: dark ? BRAND.paper : BRAND.graphite,
        border: "1px solid rgba(127,127,127,.25)",
        borderRadius: 16,
        display: "grid",
        gap: 28,
        alignContent: "start",
      }}
    >
      <h3 style={{ margin: 0, fontSize: 12, letterSpacing: ".06em", textTransform: "uppercase", opacity: 0.85 }}>{title}</h3>
      {children}
    </section>
  );
}

function Row({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: 28 }}>
      {children}
      {label ? <span style={{ fontSize: 12, opacity: 0.85, alignSelf: "center" }}>{label}</span> : null}
    </div>
  );
}

function Both({ children }: { children: (dark: boolean) => ReactNode }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 20, padding: 24, background: "#e9edf2", minHeight: "100vh", fontFamily: "var(--nx-font)" }}>
      <Panel title="Fundo claro">{children(false)}</Panel>
      <Panel dark title="Fundo escuro">
        {children(true)}
      </Panel>
    </div>
  );
}

const meta = {
  title: "Marca/Logo",
  component: Both,
} satisfies Meta<typeof Both>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The mark alone, in its three color versions. */
export const Marca: Story = {
  args: {
    children: (dark: boolean) => (
      <>
        <Row label={dark ? "para fundo escuro" : "colorida"}>
          <LogoMark tone={dark ? "on-dark" : "color"} size={160} />
          <LogoMark tone={dark ? "on-dark" : "color"} size={96} />
          <LogoMark tone={dark ? "on-dark" : "color"} size={48} />
        </Row>
        <Row label="uma cor só (usa a cor do texto)">
          <LogoMark tone="mono" size={160} />
          <LogoMark tone="mono" size={96} />
          <LogoMark tone="mono" size={48} />
        </Row>
      </>
    ),
  },
};

/** Mark with the word (login, open menu, landing), stacked, and the mark alone (collapsed menu). */
export const Conjuntos: Story = {
  args: {
    children: (dark: boolean) => (
      <>
        <Row label="horizontal">
          <Logo layout="horizontal" tone={dark ? "on-dark" : "color"} height={72} />
        </Row>
        <Row label="empilhado">
          <Logo layout="stacked" tone={dark ? "on-dark" : "color"} height={140} />
        </Row>
        <Row label="horizontal, uma cor">
          <Logo layout="horizontal" tone="mono" height={56} />
        </Row>
        <Row label="menu aberto (≈ 36 px)  e  menu recolhido (só a marca)">
          <Logo layout="horizontal" tone={dark ? "on-dark" : "color"} height={36} />
          <Logo layout="mark" tone={dark ? "on-dark" : "color"} height={36} />
        </Row>
      </>
    ),
  },
};

/** The word alone: letters drawn with the same rounded stroke as the mark. */
export const Palavra: Story = {
  args: {
    children: (dark: boolean) => (
      <>
        <Row label="NEXO">
          <Wordmark tone={dark ? "on-dark" : "color"} height={64} />
        </Row>
        <Row label="uma cor, em tamanho de cabeçalho">
          <Wordmark tone="mono" height={28} />
        </Row>
      </>
    ),
  },
};

/** The square icon (browser tab, home screen). Same blue on a light or a dark tab. */
export const IconeDoApp: Story = {
  args: {
    children: () => (
      <Row label="128, 64, 32 e 16 px">
        <AppIcon size={128} />
        <AppIcon size={64} />
        <AppIcon size={32} />
        <AppIcon size={16} />
      </Row>
    ),
  },
};

/**
 * The test that matters most: does it still read when it is small?
 * The mark is drawn with one thick line and large dots for this.
 */
export const TesteDeTamanho: Story = {
  args: {
    children: (dark: boolean) => (
      <>
        <Row label="colorida: 16, 24, 32, 48, 64 px">
          {[16, 24, 32, 48, 64].map((size) => (
            <LogoMark key={size} tone={dark ? "on-dark" : "color"} size={size} />
          ))}
        </Row>
        <Row label="uma cor: 16, 24, 32, 48, 64 px">
          {[16, 24, 32, 48, 64].map((size) => (
            <LogoMark key={size} tone="mono" size={size} />
          ))}
        </Row>
        <Row label="ícone do app: 16, 24, 32, 48, 64 px">
          {[16, 24, 32, 48, 64].map((size) => (
            <AppIcon key={size} size={size} />
          ))}
        </Row>
      </>
    ),
  },
};

// A single logo that follows the theme switch of the toolbar.
function FollowTheme() {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", gap: 32, background: "var(--nx-background)", color: "var(--nx-on-surface)" }}>
      <Logo layout="horizontal" tone="auto" height={88} />
      <Logo layout="stacked" tone="auto" height={150} />
      <p style={{ margin: 0, color: "var(--nx-on-surface-variant)" }}>Troque o tema na barra de ferramentas: o logo troca de versão sozinho.</p>
    </div>
  );
}

export const SegueOTema: StoryObj<typeof FollowTheme> = {
  render: () => <FollowTheme />,
};
