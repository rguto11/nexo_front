import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { CONVERSATIONS, PROJECTS } from "@/fixtures/shell";
import { SideNav } from "./SideNav";

// The menu is normally inside <aside> (see AppShell); this frame only gives it the same size and look.
const meta = {
  title: "Shell/Menu lateral",
  component: SideNav,
  args: {
    rail: false,
    compact: false,
    projects: PROJECTS,
    conversations: CONVERSATIONS,
    currentConversationId: "vendas_sinteticas",
    closedProjects: new Set<string>(),
    query: "",
    onToggleRail: fn(),
    onNewConversation: fn(),
    onSelectConversation: fn(),
    onToggleProject: fn(),
    onQueryChange: fn(),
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

/** Projetos com as suas conversas. */
export const ProjetosEConversas: Story = {};

/** Um projeto fechado. */
export const ProjetoFechado: Story = {
  args: { closedProjects: new Set(["p-vendas"]) },
};

/** Conversas soltas (fora de projeto) aparecem no topo, sem recuo. */
export const ConversaSolta: Story = {
  args: {
    conversations: [{ id: "solta", title: "Dúvida sobre estoque", projectId: null }, ...CONVERSATIONS],
  },
};

/** O que o app real mostra hoje: nada salvo ainda. */
export const Vazio: Story = {
  args: { projects: [], conversations: [], currentConversationId: null },
};

/** A busca sem resultado. */
export const BuscaSemResultado: Story = {
  args: { query: "xyz" },
};

/** Os 80 px, só ícones. */
export const Recolhido: Story = {
  args: { rail: true },
};
