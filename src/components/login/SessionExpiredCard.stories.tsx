import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { AuthScreen } from "./AuthScreen";
import { SessionExpiredCard } from "./SessionExpiredCard";

const meta = {
  title: "Login/Você saiu por segurança",
  component: SessionExpiredCard,
  tags: ["autodocs"],
  args: { onSignIn: fn() },
  argTypes: {
    onSignIn: { description: "Leva ao formulário de acesso." },
    brand: { control: false },
  },
  decorators: [
    (Story) => (
      <AuthScreen>
        <Story />
      </AuthScreen>
    ),
  ],
} satisfies Meta<typeof SessionExpiredCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** O acesso venceu: a pessoa volta ao login com uma frase e um botão. */
export const Padrao: Story = {};
