import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { PROJECTS, SESSIONS } from "@/fixtures/shell";
import { SideNav } from "./SideNav";

// The menu is normally inside <aside> (see AppShell); this frame only gives it the same size and look.
const meta = {
  title: "Shell/SideNav",
  component: SideNav,
  args: {
    rail: false,
    compact: false,
    projects: PROJECTS,
    sessions: SESSIONS,
    currentSessionId: "vendas_sinteticas",
    closedProjects: new Set<string>(),
    query: "",
    menuSessionId: null,
    onToggleRail: fn(),
    onNewSession: fn(),
    onSelectSession: fn(),
    onToggleProject: fn(),
    onQueryChange: fn(),
    onOpenSessionMenu: fn(),
  },
  decorators: [
    (Story, context) => (
      <div
        style={{
          width: context.args.rail ? 80 : 256,
          height: "100vh",
          background: "var(--nx-surface-low)",
          borderRight: "1px solid var(--nx-outline-variant)",
        }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SideNav>;

export default meta;
type Story = StoryObj<typeof meta>;

/** poc-v2 `projetos`: projects with their sessions. */
export const ProjetosESessoes: Story = {};

/** One project closed. */
export const ProjetoFechado: Story = {
  args: { closedProjects: new Set(["p-vendas"]) },
};

/** poc-v2 `nav=collapsed`: the 80 px rail, icons only. */
export const Recolhido: Story = {
  args: { rail: true },
};
