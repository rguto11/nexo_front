import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactNode } from "react";
import { fn } from "storybook/test";

import { BrandBackground } from "@/components/brand/BrandBackground";
import { EmailPasswordForm } from "./EmailPasswordForm";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { LoginCodeForm } from "./LoginCodeForm";
import { LoginForm } from "./LoginForm";
import { ResetPasswordForm } from "./ResetPasswordForm";

// The access screens side by side: they are built from the same card and the same
// field, so they look like one family.
function Frame({ children }: { children: ReactNode }) {
  return (
    <BrandBackground style={{ minHeight: "100vh" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "center", alignItems: "flex-start", padding: 32 }}>
        {children}
      </div>
    </BrandBackground>
  );
}

/** Entering: today's development key, then the real login (e-mail and password, then the code). */
function Entering() {
  return (
    <Frame>
      <LoginForm onSubmit={fn()} />
      <EmailPasswordForm onForgotPassword={fn()} />
      <LoginCodeForm destination="a•••@empresa.com.br" onBack={fn()} />
    </Frame>
  );
}

/** Recovering: from "Esqueci minha senha" to the new password and back to the login. */
function Recovering() {
  return (
    <Frame>
      <EmailPasswordForm onForgotPassword={fn()} />
      <ForgotPasswordForm onBack={fn()} />
      <ForgotPasswordForm sent sentTo="ana@empresa.com.br" onBack={fn()} onResend={fn()} />
      <ResetPasswordForm />
      <EmailPasswordForm notice="Senha alterada. Entre com a nova senha." />
    </Frame>
  );
}

const meta = {
  title: "Login/Fluxos",
  component: Entering,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Entering>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Entrar: a chave de hoje, depois e-mail e senha, depois o código. Use a troca de tema na barra para ver o escuro. */
export const Entrar: Story = {};

/** Esqueci minha senha: cinco telas, do link no login até voltar com o aviso de senha alterada. */
export const RecuperarSenha: StoryObj<typeof Recovering> = {
  render: () => <Recovering />,
};
