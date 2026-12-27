import type { Role } from "@/lib/api/types";

/** Who is logged in, as the account menu shows it. The API only returns the role for now. */
export function accountFor(role: Role): { name: string; detail: string } {
  return {
    name: "Conta de desenvolvimento",
    detail: role === "admin" ? "Dono da conta" : "Usuário",
  };
}
