import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { DataSummary } from "./DataSummary";
import { DecisionCard } from "./DecisionCard";

const meta = {
  title: "Chat/Perguntas e decisões",
  component: DecisionCard,
  tags: ["autodocs"],
  args: {
    title: "18 linhas estão sem valor de receita (1,5%)",
    description: "Eu só mexo numa cópia de trabalho. O arquivo original não muda.",
    icon: "info",
    status: "open",
    confirmLabel: "Aplicar",
    postponeLabel: "Decidir depois",
    onConfirm: fn(),
    onPostpone: fn(),
    onUndo: fn(),
    onReopen: fn(),
    options: [
      { id: "keep", label: "Manter e ignorar nos cálculos", detail: "As linhas continuam no arquivo, mas não entram nas somas e médias.", recommended: true },
      { id: "remove", label: "Remover essas linhas", detail: "Exclui 18 linhas da cópia de trabalho." },
      { id: "fill", label: "Preencher com o valor típico", detail: "Pode distorcer totais." },
    ],
  },
  argTypes: {
    status: { control: "inline-radio", options: ["open", "applied", "postponed"], description: "`open` espera a escolha; `applied` mostra o que foi feito e deixa desfazer; `postponed` deixa para depois." },
    options: { control: "object", description: "As opções: `{ id, label, detail?, recommended? }`. A recomendada já vem marcada." },
    postponeLabel: { control: "text", description: "Quando existe, aparece o botão de deixar para depois. Tratamentos podem esperar; escolher a aba, não." },
    icon: { control: "select", options: ["info", "description", "table_chart", "warning"] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 640, margin: "0 auto", padding: 24, background: "var(--nx-surface)", minHeight: "100vh" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DecisionCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Linhas sem valor: o tratamento recomendado já vem marcado. */
export const Tratamento: Story = {};

export const TratamentoAplicado: Story = { args: { status: "applied" } };

export const DecididoDepois: Story = { args: { status: "postponed" } };

/** O arquivo tem mais de uma aba: não dá para adiar, então não há "Decidir depois". */
export const EscolherAba: Story = {
  args: {
    title: "Qual aba eu leio?",
    description: undefined,
    icon: "table_chart",
    confirmLabel: "Usar esta aba",
    postponeLabel: undefined,
    options: [
      { id: "vendas", label: "vendas", detail: "1.200 linhas, 6 colunas" },
      { id: "metas", label: "metas", detail: "12 linhas, 3 colunas" },
      { id: "regioes", label: "regioes", detail: "5 linhas, 2 colunas" },
    ],
  },
};

/** Duas colunas poderiam ser a que a pessoa quis dizer. */
export const ColunaAmbigua: Story = {
  args: {
    title: "“Data” pode ser duas colunas. Qual você quer?",
    description: undefined,
    icon: "info",
    confirmLabel: "Usar esta coluna",
    postponeLabel: undefined,
    options: [
      { id: "pedido", label: "data_pedido", detail: "Quando o pedido foi feito" },
      { id: "entrega", label: "data_entrega", detail: "Quando o pedido chegou" },
    ],
  },
};

/** O resumo do que o NEXO entendeu do arquivo, com o detalhe escondido. */
export const ResumoDosDados: StoryObj<typeof DataSummary> = {
  render: () => (
    <DataSummary
      fileName="vendas_sinteticas.xlsx"
      rows={1200}
      columns={[
        { name: "data_pedido", kind: "Data", missing: 0 },
        { name: "regiao", kind: "Texto", missing: 0 },
        { name: "produto", kind: "Texto", missing: 0 },
        { name: "quantidade", kind: "Número", missing: 3 },
        { name: "receita", kind: "Valor em R$", missing: 18 },
        { name: "vendedor", kind: "Texto", missing: 0 },
      ]}
    />
  ),
};
