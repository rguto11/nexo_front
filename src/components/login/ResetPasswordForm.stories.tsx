import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { AuthScreen } from "./AuthScreen";
import { ResetPasswordForm } from "./ResetPasswordForm";

const meta = {
  title: "Login/Nova senha (link do e-mail)",
  component: ResetPasswordForm,
  tags: ["autodocs"],
  args: { pending: false, expired: false, onRequestNewLink: fn() },
  argTypes: {
    passwordHint: {
      control: "text",
      description: "A regra mostrada sob a nova senha. É um texto provisório: as regras reais de senha são decididas junto com o login real (F1).",
    },
    confirmError: { control: "text", description: "Mensagem sob o segundo campo, como \"As senhas não são iguais\"." },
    pending: { control: "boolean", description: "Trava o formulário enquanto a requisição está em andamento." },
    expired: { control: "boolean", description: "O link do e-mail venceu: o cartão avisa e oferece pedir um novo." },
    onRequestNewLink: { description: "Volta para \"Esqueci minha senha\"." },
    brand: { control: false },
  },
  decorators: [
    (Story) => (
      <AuthScreen>
        <Story />
      </AuthScreen>
    ),
  ],
} satisfies Meta<typeof ResetPasswordForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A página que o link do e-mail abre. Visual só, até o login real (F1). */
export const Padrao: Story = {};

export const SenhasDiferentes: Story = { args: { confirmError: "As senhas não são iguais." } };

export const SenhaCurta: Story = { args: { passwordHint: "A senha precisa ter pelo menos 8 caracteres." } };

export const Salvando: Story = { args: { pending: true } };

export const LinkVencido: Story = { args: { expired: true } };
