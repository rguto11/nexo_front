import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { AuthScreen } from "./AuthScreen";
import { LoginCodeForm } from "./LoginCodeForm";

const meta = {
  title: "Login/Código de 6 números (passo 2 do login real)",
  component: LoginCodeForm,
  tags: ["autodocs"],
  args: { destination: "a•••@empresa.com.br", onBack: fn() },
  argTypes: {
    destination: { control: "text", description: "Para onde o código foi enviado, já com parte escondida." },
    error: { control: "text", description: "Mensagem quando o código está errado ou venceu." },
    onBack: { description: "Volta ao passo do e-mail e da senha." },
    brand: { control: false },
  },
  decorators: [
    (Story) => (
      <AuthScreen>
        <Story />
      </AuthScreen>
    ),
  ],
} satisfies Meta<typeof LoginCodeForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** poc-v2 `login-codigo`. Visual only until the real login (F1). */
export const Padrao: Story = {};

export const CodigoErrado: Story = { args: { error: "Código incorreto ou vencido." } };
