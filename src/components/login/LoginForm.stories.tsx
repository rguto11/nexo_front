import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { AuthScreen } from "./AuthScreen";
import { LoginForm } from "./LoginForm";

const meta = {
  title: "Login/Chave de acesso (desenvolvimento)",
  component: LoginForm,
  tags: ["autodocs"],
  args: { onSubmit: fn(), pending: false, error: null },
  argTypes: {
    pending: { control: "boolean", description: "A requisição está em andamento: o botão fica travado." },
    error: {
      control: "object",
      description: "O erro da última tentativa: `{ kind, message }`. `kind` pode ser `invalid_key`, `login_disabled`, `unreachable` ou `unexpected`.",
    },
    brand: { control: false },
    onSubmit: { description: "Recebe a chave digitada." },
  },
  decorators: [
    (Story) => (
      <AuthScreen>
        <Story />
      </AuthScreen>
    ),
  ],
} satisfies Meta<typeof LoginForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** poc-v2 `login`, with the single development key of slice 0. */
export const Padrao: Story = {};

export const Enviando: Story = { args: { pending: true } };

export const ErroDeChave: Story = {
  args: { error: { kind: "invalid_key", message: "Chave de acesso inválida." } },
};

export const LoginDesligado: Story = {
  args: { error: { kind: "login_disabled", message: "O login de desenvolvimento não está configurado neste servidor." } },
};

export const ServidorForaDoAr: Story = {
  args: { error: { kind: "unreachable", message: "Não foi possível falar com o servidor. Tente de novo." } },
};
