import type { Role } from "@/lib/api/types";

/**
 * Fixed data for the app shell in slice 0. Projects and sessions are real only
 * in F1 (persistence); until then the menu shows the same examples as the
 * approved poc-v2 so the layout can be built and approved.
 */

export type FixtureProject = { id: string; name: string; example?: boolean };
export type FixtureSession = { id: string; title: string; projectId: string; example?: boolean };

export const MAX_SESSIONS = 10;

export const PROJECTS: FixtureProject[] = [
  { id: "p-vendas", name: "Vendas 2025", example: true },
  { id: "p-clientes", name: "Pesquisa de clientes", example: true },
];

export const SESSIONS: FixtureSession[] = [
  { id: "vendas_sinteticas", title: "vendas_sinteticas", projectId: "p-vendas", example: true },
  { id: "pesquisa_clientes", title: "Pesquisa de clientes", projectId: "p-clientes", example: true },
  { id: "receita_por_mes", title: "Receita por mês", projectId: "p-vendas", example: true },
];

/** Who is logged in, as the account menu shows it. The API only returns the role for now. */
export function accountFor(role: Role): { name: string; detail: string } {
  return {
    name: "Conta de desenvolvimento",
    detail: role === "admin" ? "Dono da conta" : "Usuário",
  };
}
