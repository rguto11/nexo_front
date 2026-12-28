import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState, type ReactNode } from "react";
import { fn } from "storybook/test";

import { IconButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { AccountMenu } from "./AccountMenu";
import { SettingsPanel } from "./SettingsPanel";

/**
 * A menu hangs from the button that opened it. This frame provides that button and
 * mounts the menu once it exists, so each story shows the menu already open.
 */
function Anchored({ children }: { children: (anchor: HTMLElement) => ReactNode }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <div style={{ minHeight: "100vh", background: "var(--nx-background)" }}>
      <div style={{ position: "fixed", top: 16, right: 24 }}>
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
  args: { children: () => null },
} satisfies Meta<typeof Anchored>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Menu da conta, para quem é usuário comum. */
export const ContaUsuario: Story = {
  render: () => (
    <Anchored>
      {(anchor) => (
        <AccountMenu anchor={anchor} role="user" area="app" name="Conta de desenvolvimento" detail="Usuário" onClose={fn()} onLogout={fn()} />
      )}
    </Anchored>
  ),
};

/** O dono da conta no produto: o menu oferece o caminho para a administração. */
export const ContaDonoNoApp: Story = {
  render: () => (
    <Anchored>
      {(anchor) => (
        <AccountMenu anchor={anchor} role="admin" area="app" name="Conta de desenvolvimento" detail="Dono da conta" onClose={fn()} onLogout={fn()} />
      )}
    </Anchored>
  ),
};

/** O dono da conta na administração: o menu oferece o caminho de volta. */
export const ContaDonoNaAdministracao: Story = {
  render: () => (
    <Anchored>
      {(anchor) => (
        <AccountMenu anchor={anchor} role="admin" area="admin" name="Conta de desenvolvimento" detail="Dono da conta" onClose={fn()} onLogout={fn()} />
      )}
    </Anchored>
  ),
};

export const Configuracoes: Story = {
  render: () => <Anchored>{(anchor) => <SettingsPanel anchor={anchor} onClose={fn()} />}</Anchored>,
};
