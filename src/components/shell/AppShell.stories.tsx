import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { AppShell } from "./AppShell";

const meta = {
  title: "Shell/AppShell",
  component: AppShell,
  args: { area: "app", role: "user", onLogout: fn() },
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** poc-v2: first screen. Menu with the example projects and sessions, empty main area. */
export const Padrao: Story = {};

/** The account owner's area. */
export const Administracao: Story = {
  args: { area: "admin", role: "admin" },
};

/** poc-v2 `janela-estreita`: a phone-sized window. The menu becomes a drawer. */
export const Estreita: Story = {
  args: { narrow: true },
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
