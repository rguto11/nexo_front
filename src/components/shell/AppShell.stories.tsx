import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { CONVERSATIONS, PROJECTS } from "@/fixtures/shell";
import { AppShell } from "./AppShell";

const meta = {
  title: "Shell/Casca do app",
  component: AppShell,
  args: { area: "app", role: "user", onLogout: fn() },
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** O que o app real mostra hoje: menu vazio e a área principal em branco. */
export const Padrao: Story = {};

/** O menu com projetos e conversas de exemplo. */
export const ComConversas: Story = {
  args: { projects: PROJECTS, conversations: CONVERSATIONS },
};

/** Janela de celular: o menu vira uma gaveta. */
export const Estreita: Story = {
  args: { narrow: true, projects: PROJECTS, conversations: CONVERSATIONS },
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
