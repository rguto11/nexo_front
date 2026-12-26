import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState, type ReactNode } from "react";
import { fn } from "storybook/test";

import { IconButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { AccountMenu } from "./AccountMenu";
import { SessionMenu } from "./SessionMenu";
import { SettingsPanel } from "./SettingsPanel";

/**
 * A menu hangs from the button that opened it. This frame provides that button and
 * mounts the menu once it exists, so each story shows the menu already open.
 */
function Anchored({ children, placement }: { children: (anchor: HTMLElement) => ReactNode; placement: "top-right" | "left" }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const position = placement === "top-right" ? { top: 16, right: 24 } : { top: 120, left: 40 };
  return (
    <div style={{ minHeight: "100vh", background: "var(--nx-background)" }}>
      <div style={{ position: "fixed", ...position }}>
        <IconButton ref={setAnchor} aria-label="Abrir menu de teste">
          <Icon name="settings" />
        </IconButton>
      </div>
      {anchor ? children(anchor) : null}
    </div>
  );
}

const meta = {
  title: "Shell/Menus",
  component: Anchored,
  args: { children: () => null, placement: "top-right" },
} satisfies Meta<typeof Anchored>;

export default meta;
type Story = StoryObj<typeof meta>;

/** poc-v2 `menu-conta`, as a regular user. */
export const ContaUsuario: Story = {
  render: () => (
    <Anchored placement="top-right">
      {(anchor) => (
        <AccountMenu anchor={anchor} role="user" area="app" name="Conta de desenvolvimento" detail="Usuário" onClose={fn()} onLogout={fn()} />
      )}
    </Anchored>
  ),
};

/** The account owner in the product: the menu offers the way to the administration. */
export const ContaDonoNoApp: Story = {
  render: () => (
    <Anchored placement="top-right">
      {(anchor) => (
        <AccountMenu anchor={anchor} role="admin" area="app" name="Conta de desenvolvimento" detail="Dono da conta" onClose={fn()} onLogout={fn()} />
      )}
    </Anchored>
  ),
};

/** The account owner in the administration: the menu offers the way back to the product. */
export const ContaDonoNaAdministracao: Story = {
  render: () => (
    <Anchored placement="top-right">
      {(anchor) => (
        <AccountMenu anchor={anchor} role="admin" area="admin" name="Conta de desenvolvimento" detail="Dono da conta" onClose={fn()} onLogout={fn()} />
      )}
    </Anchored>
  ),
};

/** poc-v2 `configuracoes`. */
export const Configuracoes: Story = {
  render: () => <Anchored placement="top-right">{(anchor) => <SettingsPanel anchor={anchor} onClose={fn()} />}</Anchored>,
};

/** poc-v2 `menu-sessao`. */
export const MenuDaSessao: Story = {
  render: () => <Anchored placement="left">{(anchor) => <SessionMenu anchor={anchor} onClose={fn()} />}</Anchored>,
};
