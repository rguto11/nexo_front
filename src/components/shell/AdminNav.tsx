"use client";

import { Logo } from "@/components/brand/Logo";
import { IconButton } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import own from "./AdminNav.module.css";
import styles from "./SideNav.module.css";

export type AdminPage = "overview" | "users";

export const ADMIN_PAGES: { id: AdminPage; label: string; icon: IconName }[] = [
  { id: "overview", label: "Visão geral", icon: "dashboard" },
  { id: "users", label: "Usuários", icon: "group" },
];

export type AdminNavProps = {
  rail: boolean;
  compact: boolean;
  page: AdminPage;
  onNavigate: (page: AdminPage) => void;
  onToggleRail: () => void;
};

/**
 * The left menu of the administration: its own, with no list of conversations.
 * The account owner manages people and usage here and never sees what anyone asked.
 */
export function AdminNav({ rail, compact, page, onNavigate, onToggleRail }: AdminNavProps) {
  return (
    <div className={rail ? `${styles.root} ${styles.rail}` : styles.root}>
      <div className={styles.head}>
        <span className={styles.logo}>
          <span className={styles.label}>
            <Logo layout="horizontal" tone="auto" height={30} />
          </span>
          <span className={styles.railMark}>
            <Logo layout="mark" tone="auto" height={32} />
          </span>
        </span>
        {compact ? null : (
          <IconButton aria-label={rail ? "Expandir menu" : "Recolher menu"} aria-expanded={!rail} onClick={onToggleRail}>
            <Icon name={rail ? "chevron_right" : "chevron_left"} />
          </IconButton>
        )}
      </div>

      <ul className={styles.list}>
        {ADMIN_PAGES.map((item) => {
          const active = item.id === page;
          return (
            <li key={item.id} className={`${styles.row} ${active ? styles.active : ""}`}>
              <button
                type="button"
                className={styles.main}
                aria-current={active ? "page" : undefined}
                title={item.label}
                onClick={() => onNavigate(item.id)}
              >
                <Icon name={item.icon} />
                <span className={styles.label}>{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <p className={`${own.note} ${styles.label}`}>
        <Icon name="lock" />
        <span>Aqui você vê só números de uso, nunca o conteúdo das conversas.</span>
      </p>
    </div>
  );
}
