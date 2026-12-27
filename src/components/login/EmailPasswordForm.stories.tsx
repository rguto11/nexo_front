import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { AuthScreen } from "./AuthScreen";
import { EmailPasswordForm } from "./EmailPasswordForm";

const meta = {
  title: "Login/E-mail e senha (passo 1 do login real)",
  component: EmailPasswordForm,
  tags: ["autodocs"],
  args: { pending: false, onForgotPassword: fn() },
  argTypes: {
    error: { control: "text", description: "Mensagem quando o e-mail ou a senha estão errados. Também marca os dois campos como inválidos." },
    notice: { control: "text", description: "Um aviso calmo, por exemplo depois de trocar a senha. Não aparece junto com um erro." },
    onForgotPassword: { description: "Abre \"Esqueci minha senha\"." },
    pending: { control: "boolean", description: "Trava os campos enquanto a requisição está em andamento." },
    brand: { control: false },
  },
  decorators: [
    (Story) => (
      <AuthScreen>
        <Story />
      </AuthScreen>
    ),
  ],
} satisfies Meta<typeof EmailPasswordForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** poc-v2 `login`: access by invitation. Visual only until the real login (F1). */
export const Padrao: Story = {};

export const ComErro: Story = { args: { error: "E-mail ou senha incorretos. Confira e tente de novo." } };

export const Enviando: Story = { args: { pending: true } };

/** Depois de trocar a senha (ver "Nova senha"), a pessoa volta aqui com um aviso calmo. */
export const AposTrocarASenha: Story = { args: { notice: "Senha alterada. Entre com a nova senha." } };
