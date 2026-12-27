import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ThemeToggle } from "./ThemeToggle";

const meta = {
  title: "UI/Alternar tema",
  component: ThemeToggle,
  tags: ["autodocs"],
  decorators: [(Story) => <div style={{ padding: 24, background: "var(--nx-surface)", color: "var(--nx-on-surface)" }}><Story /></div>],
} satisfies Meta<typeof ThemeToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

/** O botão da tela de login: clique para trocar. Na barra do Storybook, a troca de tema muda o mesmo atributo. */
export const Padrao: Story = {};
