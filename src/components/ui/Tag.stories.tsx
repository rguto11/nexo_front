import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Tag } from "./Tag";

const meta = {
  title: "UI/Etiqueta",
  component: Tag,
  tags: ["autodocs"],
  args: { children: "desenvolvimento", tone: "neutral" },
  argTypes: {
    tone: { control: "inline-radio", options: ["neutral", "warn"], description: "`warn` chama atenção (ex.: um estado fora do normal)." },
    children: { control: "text" },
  },
  decorators: [(Story) => <div style={{ padding: 24, background: "var(--nx-surface)" }}><Story /></div>],
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutra: Story = {};

export const Alerta: Story = { args: { tone: "warn", children: "desenvolvimento" } };
