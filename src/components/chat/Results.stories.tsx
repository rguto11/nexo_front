import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { Explanation } from "./Explanation";
import { BarsPreview, BigNumber, NumberPair, ResultActions, ResultCard, ResultTable } from "./Results";

const money = (value: number) => (value >= 1_000_000 ? `R$ ${(value / 1_000_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi` : `R$ ${Math.round(value / 1000)} mil`);
const actions = <ResultActions onHow={fn()} onExplain={fn()} />;

const meta = {
  title: "Chat/Resultados",
  component: ResultCard,
  tags: ["autodocs"],
  args: { title: "Receita total", children: null },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 760, margin: "0 auto", padding: 24, background: "var(--nx-surface)", minHeight: "100vh" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ResultCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Um valor: só o número. */
export const UmNumero: Story = {
  args: {
    title: "Receita total",
    subtitle: "1.182 de 1.200 linhas usadas",
    note: "18 de 1.200 linhas ficaram de fora (estavam sem valor de receita).",
    actions,
    children: <BigNumber label="Total" value="R$ 4.276.965,22" detail="soma da receita" />,
  },
};

/** Dois valores: dois números lado a lado e a variação em %. Seta e sinal dizem a direção, não só a cor. */
export const DoisNumeros: Story = {
  args: {
    title: "Receita: terceiro e quarto trimestre",
    actions,
    children: <NumberPair first={{ label: "3º trimestre", value: "R$ 1,9 mi" }} second={{ label: "4º trimestre", value: "R$ 2,2 mi" }} change={12.4} />,
  },
};

export const DoisNumerosEmQueda: Story = {
  args: {
    title: "Receita: janeiro e fevereiro",
    actions,
    children: <NumberPair first={{ label: "Janeiro", value: "R$ 812 mil" }} second={{ label: "Fevereiro", value: "R$ 746 mil" }} change={-8.1} />,
  },
};

/** Três ou mais valores: gráfico. Aqui é uma prévia estática; os gráficos de verdade virão com o Plotly. */
export const GraficoDeBarras: Story = {
  args: {
    title: "Receita por região",
    subtitle: "1.182 de 1.200 linhas usadas",
    note: "18 de 1.200 linhas ficaram de fora (estavam sem valor de receita).",
    actions,
    children: (
      <BarsPreview
        format={money}
        items={[
          { label: "Centro-Oeste", value: 439_000 },
          { label: "Nordeste", value: 924_000 },
          { label: "Norte", value: 316_000 },
          { label: "Sudeste", value: 1_600_000 },
          { label: "Sul", value: 988_000 },
        ]}
        highlight={3}
      />
    ),
  },
};

export const Tabela: Story = {
  args: {
    title: "Receita por região",
    actions,
    children: (
      <ResultTable
        columns={[
          { key: "regiao", label: "Região" },
          { key: "receita", label: "Receita", numeric: true },
          { key: "parte", label: "Parte do total", numeric: true },
        ]}
        rows={[
          { regiao: "Sudeste", receita: "R$ 1.603.201,10", parte: "37,6%" },
          { regiao: "Sul", receita: "R$ 988.410,55", parte: "23,2%" },
          { regiao: "Nordeste", receita: "R$ 924.113,02", parte: "21,7%" },
          { regiao: "Centro-Oeste", receita: "R$ 439.020,80", parte: "10,3%" },
          { regiao: "Norte", receita: "R$ 316.219,75", parte: "7,4%" },
        ]}
      />
    ),
  },
};

/** O resultado e, logo abaixo, a explicação da IA em lilás. */
export const ComExplicacao: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 12 }}>
      <ResultCard title="Receita por região" actions={actions}>
        <BarsPreview
          format={money}
          items={[
            { label: "Centro-Oeste", value: 439_000 },
            { label: "Nordeste", value: 924_000 },
            { label: "Norte", value: 316_000 },
            { label: "Sudeste", value: 1_600_000 },
            { label: "Sul", value: 988_000 },
          ]}
          highlight={3}
        />
      </ResultCard>
      <Explanation>
        <p>O Sudeste vende mais que qualquer outra região: um pouco mais de um terço de tudo.</p>
        <p>O Norte é o menor, com cerca de um quinto do Sudeste.</p>
      </Explanation>
    </div>
  ),
};
