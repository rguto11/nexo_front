import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { Icon } from "./Icon";
import { Button, IconButton } from "./Button";

// Open the "Controls" panel to change the variables of the button. The "Docs" tab lists them all.
const meta = {
  title: "UI/Botão",
  component: Button,
  tags: ["autodocs"],
  args: { children: "Continuar", variant: "default", block: false, disabled: false, onClick: fn() },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["default", "primary", "ghost"],
      description: "`primary` é a ação principal da tela; `ghost` é discreto; `default` é o padrão.",
    },
    block: { control: "boolean", description: "Ocupa a largura toda do contêiner (usado em formulários)." },
    disabled: { control: "boolean" },
    children: { control: "text", description: "O texto do botão." },
  },
  decorators: [(Story) => <div style={{ padding: 24, background: "var(--nx-surface)" }}><Story /></div>],
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The default button. Change the variables in the Controls panel. */
export const Padrao: Story = {};

export const Principal: Story = { args: { variant: "primary", children: "Entrar" } };

export const Discreto: Story = { args: { variant: "ghost", children: "Voltar" } };

export const Desabilitado: Story = { args: { variant: "primary", children: "Entrar", disabled: true } };

/** In a form the main button takes the whole width. */
export const LarguraTotal: Story = {
  args: { variant: "primary", block: true, children: "Continuar" },
  decorators: [(Story) => <div style={{ maxWidth: 360 }}><Story /></div>],
};

/** The round, icon-only button (menus, top bar). It needs an `aria-label`, because it has no text. */
export const SoIcone: StoryObj<typeof IconButton> = {
  render: () => (
    <IconButton aria-label="Configurações">
      <Icon name="settings" />
    </IconButton>
  ),
};
