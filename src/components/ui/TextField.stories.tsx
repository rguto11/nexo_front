import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { TextField } from "./TextField";

// One field for every form of the app. Open the Controls panel to try each variable.
const meta = {
  title: "UI/Campo de texto",
  component: TextField,
  tags: ["autodocs"],
  args: { label: "E-mail", type: "email", placeholder: "voce@empresa.com.br", disabled: false, onChange: fn() },
  argTypes: {
    label: { control: "text", description: "O rótulo visível. Fica ligado ao campo, então o leitor de tela o anuncia." },
    type: { control: "select", options: ["text", "email", "password", "search", "number"] },
    hint: { control: "text", description: "Texto de ajuda curto, embaixo do campo." },
    error: { control: "text", description: "Mensagem de erro embaixo do campo. Também marca o campo como inválido." },
    invalid: { control: "boolean", description: "Marca como inválido sem mensagem própria (quando a mensagem aparece em outro lugar)." },
    variant: { control: "inline-radio", options: ["default", "code"], description: "`code` é o visual grande e espaçado dos códigos de uso único." },
    disabled: { control: "boolean" },
  },
  decorators: [(Story) => <div style={{ padding: 24, maxWidth: 360, background: "var(--nx-surface-lowest)" }}><Story /></div>],
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};

export const ComDica: Story = { args: { hint: "Use pelo menos 8 caracteres." } };

export const ComErro: Story = { args: { error: "Digite um e-mail válido." } };

export const Desabilitado: Story = { args: { disabled: true } };

export const Senha: Story = { args: { label: "Senha", type: "password", placeholder: "" } };

/** One-time code, as in the second login step. */
export const Codigo: Story = {
  args: { label: "Código de 6 números", type: "text", variant: "code", inputMode: "numeric", maxLength: 6, placeholder: "000000" },
};
