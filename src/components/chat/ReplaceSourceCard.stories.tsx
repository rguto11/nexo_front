import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { ReplaceSourceCard } from "./ReplaceSourceCard";

const meta = {
  title: "Chat/Trocar a fonte",
  component: ReplaceSourceCard,
  tags: ["autodocs"],
  args: { fileName: "vendas_janeiro.xlsx", onReplace: fn(), onCancel: fn() },
  argTypes: {
    fileName: { control: "text", description: "O arquivo que a pessoa acabou de soltar." },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 640, margin: "0 auto", padding: 24, background: "var(--nx-surface)", minHeight: "40vh" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ReplaceSourceCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Já existe uma fonte na conversa e a pessoa soltou outra: trocar ou manter a atual. */
export const TrocarFonte: Story = {};

/** Nome longo: quebra a linha em vez de empurrar os botões. */
export const NomeLongo: Story = {
  args: { fileName: "relatorio_de_vendas_por_regiao_e_produto_primeiro_semestre_2026_versao_final_revisada.xlsx" },
};
