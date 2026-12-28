import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { DropZone } from "./DropZone";
import { EmptyChat } from "./EmptyChat";
import { BrandBackground } from "@/components/brand/BrandBackground";

const meta = {
  title: "Chat/Soltar arquivo",
  component: DropZone,
  tags: ["autodocs"],
  args: { onFile: fn() },
  argTypes: {
    status: {
      control: "inline-radio",
      options: [undefined, "idle", "dragging", "reading"],
      description: "Força um estado para ver o desenho. Sem valor, a área reage sozinha ao mouse e ao arrastar.",
    },
  },
  decorators: [
    (Story) => (
      <div style={{ display: "grid", placeItems: "center", minHeight: "60vh", padding: 24, background: "var(--nx-surface)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DropZone>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Parada: Story = {};

/** Com um arquivo sendo arrastado por cima. */
export const Arrastando: Story = { args: { status: "dragging" } };

export const Lendo: Story = { args: { status: "reading" } };

/** O chat antes de qualquer arquivo: a marca, uma pergunta e a área de soltar, sobre o fundo da marca. */
export const ChatVazio: StoryObj<typeof EmptyChat> = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <BrandBackground style={{ minHeight: "100vh" }}>
      <EmptyChat onFile={fn()} />
    </BrandBackground>
  ),
};
