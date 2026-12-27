import { Button } from "@/components/ui/Button";
import { AuthActions, AuthCard, type AuthCardProps } from "./AuthCard";

/** Shown at the login when the person was signed out (the access expired). One sentence and one button. */
export function SessionExpiredCard({ brand, onSignIn }: { brand?: AuthCardProps["brand"]; onSignIn?: () => void }) {
  return (
    <AuthCard brand={brand} title="Por segurança, você saiu" description="Entre de novo para continuar.">
      <AuthActions>
        <Button variant="primary" block onClick={onSignIn}>
          Entrar
        </Button>
      </AuthActions>
    </AuthCard>
  );
}
