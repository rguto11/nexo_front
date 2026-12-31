import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";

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

const DATE_QUESTION = {
  title: "Em que formato estão as datas da coluna “Data do pagamento”?",
  description: "Os valores parecem datas escritas como texto. Nenhum valor tira a dúvida: todos os números ficam até 12.",
  confirmLabel: "Continuar",
  postponeLabel: undefined,
} as const;

/** Pergunta com recomendada: já vem marcada, com o selo, e a opção "Não sei" usa a recomendada. */
export const PerguntaComRecomendada: Story = {
  args: {
    ...DATE_QUESTION,
    description: "Há datas com o primeiro número acima de 12, que só pode ser o dia.",
    options: [
      { id: "day_first", label: "DD/MM/AAAA", detail: "O primeiro número é o dia.", recommended: true },
      { id: "month_first", label: "MM/DD/AAAA", detail: "O primeiro número é o mês." },
      { id: "keep_text", label: "Não é data", detail: "Mantém a coluna como texto." },
      { id: "unsure", label: "Não sei", detail: "Uso “DD/MM/AAAA”, que é a recomendada, e aviso você." },
    ],
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: /^DD\/MM\/AAAA/ })).toBeChecked();
    await expect(canvas.getByRole("radio", { name: /^Não sei/ })).not.toBeChecked();
    await expect(canvas.getByText("Recomendado")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Continuar" }));
    await expect(args.onConfirm).toHaveBeenCalledWith("day_first");
  },
};

/** Nada recomenda uma opção: nenhuma vem marcada nem com selo, e "Continuar" só liga depois de escolher. */
export const PerguntaSemRecomendada: Story = {
  args: {
    ...DATE_QUESTION,
    defaultSelected: null,
    options: [
      { id: "day_first", label: "DD/MM/AAAA", detail: "O primeiro número é o dia." },
      { id: "month_first", label: "MM/DD/AAAA", detail: "O primeiro número é o mês." },
      { id: "keep_text", label: "Não é data", detail: "Mantém a coluna como texto." },
    ],
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText("Recomendado")).toBeNull();
    for (const radio of canvas.getAllByRole("radio")) await expect(radio).not.toBeChecked();
    await expect(canvas.getByRole("button", { name: "Continuar" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("radio", { name: /MM\/DD\/AAAA/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Continuar" }));
    await expect(args.onConfirm).toHaveBeenCalledWith("month_first");
  },
};

/** Pergunta já respondida: o botão é "Mudar", com o lápis, e não "Desfazer". */
export const PerguntaRespondida: Story = {
  args: {
    ...DATE_QUESTION,
    status: "applied",
    defaultSelected: "day_first",
    undoLabel: "Mudar",
    undoIcon: "edit",
    options: [
      { id: "day_first", label: "DD/MM/AAAA", recommended: true },
      { id: "month_first", label: "MM/DD/AAAA" },
      { id: "keep_text", label: "Não é data" },
    ],
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("DD/MM/AAAA")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Desfazer" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Mudar" }));
    await expect(args.onUndo).toHaveBeenCalled();
  },
};

/** "Mudar" aberto: a escolha atual vem marcada, e escolher a mesma opção é um jeito de manter. */
export const PerguntaMudando: Story = {
  args: {
    ...DATE_QUESTION,
    defaultSelected: "month_first",
    options: [
      { id: "day_first", label: "DD/MM/AAAA", detail: "O primeiro número é o dia.", recommended: true },
      { id: "month_first", label: "MM/DD/AAAA", detail: "O primeiro número é o mês." },
      { id: "keep_text", label: "Não é data", detail: "Mantém a coluna como texto." },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: /MM\/DD\/AAAA/ })).toBeChecked();
    await expect(canvas.getByRole("radio", { name: /DD\/MM\/AAAA/ })).not.toBeChecked();
  },
};

/** Tratamento aplicado: a linha de baixo diz quantas linhas ficam, vinda da API. */
export const TratamentoAplicadoComLinhas: Story = {
  args: {
    title: "18 linhas estão sem valor em “Receita total” (1,5%)",
    status: "applied",
    defaultSelected: "drop_rows",
    appliedDetail: "Ficam 1.182 linhas",
    options: [
      { id: "ignore", label: "Manter e ignorar nos cálculos", recommended: true },
      { id: "drop_rows", label: "Remover essas linhas" },
    ],
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Remover essas linhas")).toBeVisible();
    await expect(canvas.getByText("Ficam 1.182 linhas")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Desfazer" }));
    await expect(args.onUndo).toHaveBeenCalled();
  },
};

/** Uma chamada está a caminho: nada responde até a API devolver. */
export const Ocupado: Story = {
  args: { busy: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const radio of canvas.getAllByRole("radio")) await expect(radio).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Aplicar" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Decidir depois" })).toBeDisabled();
  },
};

/** O mesmo, com a decisão já aplicada: "Desfazer" fica desligado enquanto a chamada não volta. */
export const OcupadoAplicado: Story = {
  args: { busy: true, status: "applied", appliedDetail: "Ficam 1.182 linhas" },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: "Desfazer" })).toBeDisabled();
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
