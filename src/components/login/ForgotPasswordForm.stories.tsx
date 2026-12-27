import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { AuthScreen } from "./AuthScreen";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

const meta = {
  title: "Login/Esqueci minha senha",
  component: ForgotPasswordForm,
  tags: ["autodocs"],
  args: { pending: false, sent: false, onBack: fn(), onResend: fn() },
  argTypes: {
    error: { control: "text", description: "Mensagem só sobre o FORMATO do e-mail. Nunca diz se a conta existe." },
    pending: { control: "boolean", description: "Trava o formulário enquanto a requisição está em andamento." },
    sent: {
      control: "boolean",
      description: "O pedido foi enviado: o cartão vira uma confirmação. A mensagem é a mesma exista ou não a conta, para a tela nunca revelar quem tem cadastro.",
    },
    sentTo: { control: "text", description: "O e-mail digitado, mostrado de volta na confirmação." },
    onBack: { description: "Volta para a tela de e-mail e senha." },
    onResend: { description: "Pede o e-mail de novo." },
    brand: { control: false },
  },
  decorators: [
    (Story) => (
      <AuthScreen>
        <Story />
      </AuthScreen>
    ),
  ],
} satisfies Meta<typeof ForgotPasswordForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Passo 1: a pessoa digita o e-mail. Visual só, até o login real (F1). */
export const Padrao: Story = {};

export const Enviando: Story = { args: { pending: true } };

export const EmailInvalido: Story = { args: { error: "Digite um e-mail válido." } };

/** Passo 2: confirmação. Repare que ela não diz se o e-mail existe. */
export const Enviado: Story = { args: { sent: true, sentTo: "ana@empresa.com.br" } };

export const EnviadoSemEmail: Story = { args: { sent: true } };

export const Reenviando: Story = { args: { sent: true, sentTo: "ana@empresa.com.br", pending: true } };
