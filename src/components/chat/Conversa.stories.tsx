import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { CONVERSATIONS, PROJECTS } from "@/fixtures/shell";
import { AppShell } from "@/components/shell/AppShell";
import { AiBadge } from "@/components/ui/AiBadge";
import { Chips } from "./Chips";
import { Composer } from "./Composer";
import { ChatPane } from "./ChatPane";
import { DataSummary } from "./DataSummary";
import { DecisionCard } from "./DecisionCard";
import { EmptyChat } from "./EmptyChat";
import { Explanation } from "./Explanation";
import { Bubble, Message } from "./Message";
import { BarsPreview, ResultActions, ResultCard } from "./Results";

const money = (value: number) => `R$ ${(value / 1_000_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi`;
const FILE = { name: "vendas_sinteticas.xlsx", detail: "1.200 linhas" };

const meta = {
  title: "Chat/Conversa",
  component: AppShell,
  parameters: { layout: "fullscreen" },
  args: { area: "app", role: "user", onLogout: fn(), projects: PROJECTS, conversations: CONVERSATIONS },
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** O chat antes de qualquer arquivo, sobre o fundo da marca. */
export const Vazia: Story = {
  args: {
    children: (
      <ChatPane atmosphere composer={<Composer onSend={fn()} />}>
        <EmptyChat onFile={fn()} />
      </ChatPane>
    ),
  },
};

/** Uma conversa do início ao resultado: o arquivo, o resumo, uma decisão, o gráfico e a explicação. */
export const ComResultado: Story = {
  args: {
    children: (
      <ChatPane composer={<Composer file={FILE} onSend={fn()} onRemoveFile={fn()} />}>
        <Message from="ai">
        <DataSummary
          fileName="vendas_sinteticas.xlsx"
          rows={1200}
          columns={[
            { name: "regiao", kind: "Texto", missing: 0 },
            { name: "produto", kind: "Texto", missing: 0 },
            { name: "receita", kind: "Valor em R$", missing: 18 },
          ]}
        />
        </Message>
        <Message from="ai">
          <DecisionCard
            title="18 linhas estão sem valor de receita (1,5%)"
            options={[
              { id: "keep", label: "Manter e ignorar nos cálculos", detail: "Não entram nas somas e médias.", recommended: true },
              { id: "remove", label: "Remover essas linhas" },
            ]}
            status="applied"
            onUndo={fn()}
          />
        </Message>
        <Message from="user">Receita por região</Message>
        <Message from="ai">
          <Bubble>
            <strong>Sudeste</strong> lidera com R$ 1,6 mi, 37,6% do total. Norte fica em último, com R$ 316 mil.
          </Bubble>
          <ResultCard
            title="Receita por região"
            subtitle="1.182 de 1.200 linhas usadas"
            note="18 de 1.200 linhas ficaram de fora (estavam sem valor de receita)."
            actions={<ResultActions onHow={fn()} onExplain={fn()} />}
          >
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
          </Explanation>
          <Chips items={["Trocar soma por média", "Trocar para linhas", "Perguntar outra coisa"]} />
        </Message>
      </ChatPane>
    ),
  },
};

/** Janela de celular. */
export const ComResultadoNoCelular: Story = {
  ...ComResultado,
  args: { ...ComResultado.args, narrow: true },
  parameters: { layout: "fullscreen", viewport: { defaultViewport: "mobile1" } },
};

/** O lilás e o turquesa, lado a lado: lilás é o que a IA escreveu, turquesa é o que o cálculo produziu. */
export const VisualLilasDaIA: StoryObj = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: 32, display: "grid", alignContent: "start", gap: 20, background: "var(--nx-surface)", minHeight: "100vh" }}>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span aria-hidden="true" style={{ width: 20, height: 20, borderRadius: 6, background: "var(--nx-ai-soft)" }} /> Lilás: escrito pela IA
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span aria-hidden="true" style={{ width: 20, height: 20, borderRadius: 6, background: "var(--nx-calc)" }} /> Turquesa: calculado
        </span>
        <AiBadge />
      </div>
      <Message from="user">Por que o Sudeste vende mais?</Message>
      <Message from="ai">
        <Bubble>Olhando os dados, o Sudeste tem mais pedidos e um valor médio por pedido um pouco maior.</Bubble>
        <Explanation title="Em palavras simples">
          <p>Dois motivos aparecem nos números: o Sudeste tem quase o dobro de pedidos do Sul, e cada pedido vale em média 9% mais.</p>
        </Explanation>
      </Message>
    </div>
  ),
};
