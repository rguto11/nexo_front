import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { UsedRecommendations } from "./UsedRecommendations";

const meta = {
  title: "Chat/Usei as recomendações",
  component: UsedRecommendations,
  tags: ["autodocs"],
  args: {
    labels: ["DD/MM/AAAA", "Manter e ignorar nos cálculos"],
    onChange: fn(),
  },
  argTypes: {
    labels: { control: "object", description: "Um texto por decisão, do jeito que a API escreveu. Sem textos, nada aparece." },
    busy: { control: "boolean", description: "Uma chamada está a caminho: \"Mudar\" fica desligado." },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 640, margin: "0 auto", padding: 24, background: "var(--nx-surface)", minHeight: "30vh" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof UsedRecommendations>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Depois de "Usar as recomendações e continuar": o que foi usado e a saída para mudar. */
export const Padrao: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Usei: DD/MM/AAAA; Manter e ignorar nos cálculos.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Mudar" }));
    await expect(args.onChange).toHaveBeenCalledTimes(1);
  },
};

export const UmItem: Story = { args: { labels: ["Manter as repetidas"] } };

/** Muitos itens: o texto quebra a linha em vez de empurrar o botão. */
export const MuitosItens: Story = {
  args: {
    labels: [
      "DD/MM/AAAA",
      "Valor",
      "Manter e ignorar nos cálculos",
      "Manter como está",
      "Manter as repetidas",
      "Manter e ignorar a data que não deu para ler",
    ],
  },
};

export const Ocupado: Story = {
  args: { busy: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: "Mudar" })).toBeDisabled();
  },
};

/** Sem nada usado, a peça não desenha nada. */
export const SemItens: Story = {
  args: { labels: [] },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("button")).toBeNull();
  },
};
