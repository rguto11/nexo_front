import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { AuthActions, AuthCard } from "./AuthCard";
import { AuthScreen } from "./AuthScreen";

// The card all the access screens share. This is the place to try its variables:
// the title, the sentence, the label next to the logo. The form inside is only an example.
const meta = {
  title: "Login/Cartão de acesso",
  component: AuthCard,
  tags: ["autodocs"],
  args: {
    title: "Entrar no NEXO",
    description: "Uma linha só se a pessoa precisar dela para agir.",
    tag: { label: "desenvolvimento" },
    children: (
      <form onSubmit={(event) => event.preventDefault()}>
        <TextField label="Campo de exemplo" />
        <AuthActions>
          <Button type="submit" variant="primary" block>
            Continuar
          </Button>
        </AuthActions>
      </form>
    ),
  },
  argTypes: {
    title: { control: "text" },
    description: { control: "text", description: "Uma frase sob o título. Pode ficar vazio (e na maioria das telas, deve)." },
    tag: { control: "object", description: "A etiqueta ao lado do logo: `{ label, tone }`. Sem ela, o logo fica sozinho." },
    brand: { control: false, description: "O logo no topo. Sem valor, usa o logo NEXO, que troca de versão com o tema." },
    children: { control: false, description: "O formulário: campos, mensagem e botões (`AuthActions`)." },
  },
  decorators: [
    (Story) => (
      <AuthScreen>
        <Story />
      </AuthScreen>
    ),
  ],
} satisfies Meta<typeof AuthCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};

export const SemEtiqueta: Story = { args: { tag: undefined } };

export const SemDescricao: Story = { args: { description: undefined } };
