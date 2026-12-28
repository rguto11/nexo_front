import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { Composer } from "./Composer";

const meta = {
  title: "Chat/Campo de mensagem",
  component: Composer,
  tags: ["autodocs"],
  args: { onSend: fn(), onAttach: fn(), onRemoveFile: fn(), busy: false },
  argTypes: {
    file: { control: "object", description: "O arquivo da conversa, mostrado como um chip acima do campo: `{ name, detail }`." },
    busy: { control: "boolean", description: "O NEXO está respondendo: o campo e o botão ficam travados." },
    defaultValue: { control: "text", description: "Texto que já vem digitado." },
    placeholder: { control: "text" },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 760, margin: "0 auto", padding: 24, background: "var(--nx-surface)", minHeight: "100vh", display: "flex", alignItems: "flex-end" }}>
        <div style={{ width: "100%" }}>
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof Composer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Vazio: Story = {};

export const Digitando: Story = { args: { defaultValue: "Qual foi a receita por região?" } };

/** O arquivo em uso aparece como chip acima do campo, no lugar de um painel lateral. */
export const ComArquivo: Story = {
  args: { file: { name: "vendas_sinteticas.xlsx", detail: "1.200 linhas" } },
};

export const ArquivoENome: Story = {
  args: {
    file: { name: "relatorio_trimestral_de_vendas_por_regiao_e_produto_2025_final_v3.xlsx", detail: "48.200 linhas" },
    defaultValue: "Compare o terceiro com o quarto trimestre",
  },
};

export const Respondendo: Story = {
  args: { busy: true, file: { name: "vendas_sinteticas.xlsx", detail: "1.200 linhas" } },
};
