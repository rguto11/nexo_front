import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { InlineError } from "./InlineError";

const meta = {
  title: "Chat/Erros",
  component: InlineError,
  tags: ["autodocs"],
  args: { kind: "format", onAction: fn() },
  argTypes: {
    kind: {
      control: "select",
      options: ["format", "size", "empty", "protected", "analysis", "ai-unavailable"],
      description: "Os quatro problemas de arquivo, a conta que não deu certo e a IA fora do ar. Cada um já traz o texto e o botão.",
    },
    children: { control: "text", description: "Troca a frase de detalhe, quando houver algo mais específico a dizer." },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 640, margin: "0 auto", padding: 24, background: "var(--nx-surface)", minHeight: "40vh" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof InlineError>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FormatoInvalido: Story = {};
export const ArquivoGrande: Story = { args: { kind: "size" } };
export const ArquivoVazio: Story = { args: { kind: "empty" } };
export const ArquivoComSenha: Story = { args: { kind: "protected" } };
export const AnaliseFalhou: Story = { args: { kind: "analysis" } };
export const IaForaDoAr: Story = { args: { kind: "ai-unavailable" } };
