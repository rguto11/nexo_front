import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { Chips } from "./Chips";
import { Bubble, Message } from "./Message";

const meta = {
  title: "Chat/Mensagens",
  component: Message,
  tags: ["autodocs"],
  args: { from: "ai", children: null },
  argTypes: {
    from: { control: "inline-radio", options: ["user", "ai"], description: "Quem fala. A pessoa fica à direita, em azul. O NEXO fica à esquerda, com o avatar lilás (lilás = escrito pela IA)." },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 760, margin: "0 auto", padding: 24, background: "var(--nx-surface)", minHeight: "100vh" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Message>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DaPessoa: Story = {
  args: { from: "user", children: "Qual foi a receita por região?" },
};

export const DoNexo: Story = {
  args: {
    from: "ai",
    children: <Bubble>Certo: vou somar a <strong>receita total</strong> por região.</Bubble>,
  },
};

/** Uma troca inteira, terminando com sugestões de próxima pergunta. */
export const ComSugestoes: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      <Message from="user">Receita por região</Message>
      <Message from="ai">
        <Bubble>Sudeste lidera com R$ 1,6 mi, 37,6% do total.</Bubble>
        <Chips items={["Ranking de produtos", "Receita por mês", "Correlação"]} onPick={fn()} />
      </Message>
    </div>
  ),
};

/** Texto longo quebra de linha dentro do balão, sem estourar a coluna. */
export const TextoLongo: Story = {
  args: {
    from: "ai",
    children: (
      <Bubble>
        Também encontrei dois pontos nos dados que você pode ajustar. Eu só mexo numa cópia de trabalho: o arquivo original não muda e dá para desfazer a qualquer momento, sem perder nada do que já foi calculado.
      </Bubble>
    ),
  },
};
