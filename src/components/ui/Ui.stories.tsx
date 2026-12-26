import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Banner } from "./Banner";
import { Button, IconButton } from "./Button";
import { Icon } from "./Icon";
import { Tag } from "./Tag";

// One sheet with the small building blocks. Switch the theme in the toolbar to check both.
function Sheet() {
  return (
    <div style={{ padding: 24, display: "grid", gap: 24, maxWidth: 520, background: "var(--nx-surface)" }}>
      <section style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <Button>Padrão</Button>
        <Button variant="primary">Principal</Button>
        <Button variant="ghost">Discreto</Button>
        <Button variant="primary" disabled>
          Desabilitado
        </Button>
        <IconButton aria-label="Configurações">
          <Icon name="settings" />
        </IconButton>
      </section>
      <section style={{ display: "flex", gap: 8 }}>
        <Tag>fixo</Tag>
        <Tag>em breve</Tag>
        <Tag tone="warn">simulado</Tag>
      </section>
      <section>
        <Banner tone="error">Chave de acesso inválida.</Banner>
        <Banner tone="info">As instruções valem só dentro desta sessão.</Banner>
      </section>
    </div>
  );
}

const meta = {
  title: "UI/Componentes",
  component: Sheet,
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Todos: Story = {};
