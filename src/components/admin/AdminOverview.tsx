import { Banner } from "@/components/ui/Banner";
import styles from "./AdminOverview.module.css";
import { UsageMeter, usageLevel } from "./UsageMeter";

export type UserUsage = { id: string; name: string; used: number; limit: number | null };

export type AdminOverviewProps = {
  /** Credits used by everyone this month, and the monthly quota of the account. */
  used: number;
  quota: number;
  /** When the count starts again, for example "1º de fevereiro". */
  renewsOn: string;
  users: UserUsage[];
};

const number = (value: number) => value.toLocaleString("pt-BR");

/**
 * The first page of the administration: how much of the monthly quota was used, and by whom.
 * Only numbers. The owner never sees what anyone asked, which files they sent or what came back.
 */
export function AdminOverview({ used, quota, renewsOn, users }: AdminOverviewProps) {
  const level = usageLevel(used, quota);
  const percent = Math.round((used / quota) * 100);
  return (
    <div className={styles.page}>
      <h1 className="nx-sr-only">Visão geral</h1>

      <section className={styles.card} aria-labelledby="quota-title">
        <h2 id="quota-title" className={styles.cardTitle}>
          Cota do mês
        </h2>
        <p className={styles.big}>
          <strong>{number(used)}</strong> de {number(quota)} créditos
          <span className={styles.percent}>{percent}%</span>
        </p>
        <UsageMeter used={used} limit={quota} label="Cota do mês" />
        <p className={styles.renews}>A contagem recomeça em {renewsOn}.</p>
        {level === "warn" ? <Banner tone="warn">Você já usou {percent}% da cota do mês.</Banner> : null}
        {level === "full" ? (
          <Banner tone="error">A cota acabou. Ninguém consegue fazer novas análises até a contagem recomeçar ou a cota aumentar.</Banner>
        ) : null}
      </section>

      <section className={styles.card} aria-labelledby="by-user-title">
        <h2 id="by-user-title" className={styles.cardTitle}>
          Uso por pessoa
        </h2>
        <ul className={styles.users}>
          {users.map((user) => (
            <li key={user.id} className={styles.user}>
              <span className={styles.name}>{user.name}</span>
              <span className={styles.amount}>
                {number(user.used)}
                {user.limit ? ` de ${number(user.limit)}` : ""}
              </span>
              {user.limit ? <UsageMeter used={user.used} limit={user.limit} label={`Uso de ${user.name}`} /> : <span className={styles.nolimit}>sem limite</span>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
