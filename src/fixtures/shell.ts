import type { ShellConversation, ShellProject } from "@/components/shell/types";

/**
 * Example data for the Storybook stories ONLY. The real app does not import this
 * file: projects and conversations are saved from F1, and until then the menu is empty.
 */

export const PROJECTS: ShellProject[] = [
  { id: "p-vendas", name: "Vendas 2025" },
  { id: "p-clientes", name: "Pesquisa de clientes" },
];

export const CONVERSATIONS: ShellConversation[] = [
  { id: "vendas_sinteticas", title: "vendas_sinteticas", projectId: "p-vendas" },
  { id: "receita_por_mes", title: "Receita por mês", projectId: "p-vendas" },
  { id: "pesquisa_clientes", title: "Pesquisa de clientes", projectId: "p-clientes" },
];
