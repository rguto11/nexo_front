import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { LoginCodeForm } from "./LoginCodeForm";
import { LoginForm } from "./LoginForm";
import styles from "./Login.module.css";

const meta = {
  title: "Login/LoginForm",
  component: LoginForm,
  args: { onSubmit: fn() },
  decorators: [
    (Story) => (
      <div className={styles.screen}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LoginForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** poc-v2 `login`. */
export const Padrao: Story = {};

export const Enviando: Story = {
  args: { pending: true },
};

export const ErroDeChave: Story = {
  args: { error: { kind: "invalid_key", message: "Chave de acesso inválida." } },
};

export const LoginDesligado: Story = {
  args: { error: { kind: "login_disabled", message: "O login de desenvolvimento não está configurado neste servidor." } },
};

export const ServidorForaDoAr: Story = {
  args: {
    error: {
      kind: "unreachable",
      message: "Não foi possível falar com o servidor. Confira se o back está no ar e tente de novo.",
    },
  },
};

/** poc-v2 `login-codigo`. Visual only: the real code arrives with the real login (F1). */
export const Codigo: Story = {
  render: () => (
    <div className={styles.screen}>
      <LoginCodeForm destination="a•••@empresa.com.br" onBack={fn()} />
    </div>
  ),
};
