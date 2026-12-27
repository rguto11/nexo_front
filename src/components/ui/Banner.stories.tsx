import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Banner } from "./Banner";

const meta = {
  title: "UI/Faixa de aviso",
  component: Banner,
  tags: ["autodocs"],
  args: { tone: "error", children: "Chave de acesso inválida." },
  argTypes: {
    tone: { control: "inline-radio", options: ["error", "info", "warn"], description: "`error` é lido na hora por leitores de tela; `info` é um aviso calmo; `warn` pede atenção, sem ser erro." },
    children: { control: "text", description: "A mensagem, já em português." },
  },
  decorators: [(Story) => <div style={{ padding: 24, maxWidth: 420, background: "var(--nx-surface)" }}><Story /></div>],
} satisfies Meta<typeof Banner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Erro: Story = {};

export const Informacao: Story = { args: { tone: "info", children: "Senha alterada. Entre com a nova senha." } };

export const Atencao: Story = { args: { tone: "warn", children: "Você já usou 80% da cota do mês." } };
