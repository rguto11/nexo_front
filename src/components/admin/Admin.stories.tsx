import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { AppShell } from "@/components/shell/AppShell";
import { AdminOverview } from "./AdminOverview";
import { AdminUsers, type ManagedUser } from "./AdminUsers";

const USERS: ManagedUser[] = [
  { id: "u0", email: "dono@empresa.com.br", owner: true, status: "active", used: 220, limit: null },
  { id: "u1", email: "ana@empresa.com.br", status: "active", used: 610, limit: 800 },
  { id: "u2", email: "bruno@empresa.com.br", status: "active", used: 410, limit: 500 },
  { id: "u3", email: "carla@empresa.com.br", status: "invited", used: 0, limit: 300 },
];

const USAGE = USERS.map((user) => ({ id: user.id, name: user.email, used: user.used, limit: user.limit }));

// The administration inside its own frame: its own menu, no list of conversations.
const meta = {
  title: "Administração/Telas",
  component: AppShell,
  parameters: { layout: "fullscreen" },
  args: { area: "admin", role: "admin", onLogout: fn() },
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Consumo contra a cota do mês, e quanto cada pessoa usou. Só números. */
export const VisaoGeral: Story = {
  args: { adminContent: (page) => (page === "overview" ? <AdminOverview used={1240} quota={2000} renewsOn="1º de fevereiro" users={USAGE} /> : <AdminUsers users={USERS} />) },
};

/** A partir de 80% da cota, a faixa avisa. */
export const CotaEm80PorCento: Story = {
  args: { adminContent: () => <AdminOverview used={1650} quota={2000} renewsOn="1º de fevereiro" users={USAGE} /> },
};

/** Com a cota esgotada, ninguém faz novas análises. */
export const CotaEsgotada: Story = {
  args: { adminContent: () => <AdminOverview used={2000} quota={2000} renewsOn="1º de fevereiro" users={USAGE} /> },
};

export const Usuarios: Story = {
  args: { initialAdminPage: "users", adminContent: () => <AdminUsers users={USERS} onInviteOpen={fn()} onRemoveAsk={fn()} onLimit={fn()} /> },
};

export const ConvidarPessoa: Story = {
  args: { initialAdminPage: "users", adminContent: () => <AdminUsers users={USERS} inviting onInviteCancel={fn()} onInviteSend={fn()} /> },
};

/** O e-mail já foi convidado: o erro é sobre o convite, não sobre quem tem conta. */
export const ConviteComErro: Story = {
  args: {
    initialAdminPage: "users",
    adminContent: () => <AdminUsers users={USERS} inviting inviteError="Esse e-mail já recebeu um convite." onInviteCancel={fn()} onInviteSend={fn()} />,
  },
};

export const ConfirmarRemocao: Story = {
  args: { initialAdminPage: "users", adminContent: () => <AdminUsers users={USERS} removing="u2" onRemoveConfirm={fn()} onRemoveCancel={fn()} /> },
};

/** Conta nova: só o dono. */
export const SoODono: Story = {
  args: { initialAdminPage: "users", adminContent: () => <AdminUsers users={USERS.slice(0, 1)} onInviteOpen={fn()} /> },
};

export const NoCelular: Story = {
  args: { narrow: true, adminContent: () => <AdminOverview used={1240} quota={2000} renewsOn="1º de fevereiro" users={USAGE} /> },
  parameters: { layout: "fullscreen", viewport: { defaultViewport: "mobile1" } },
};
