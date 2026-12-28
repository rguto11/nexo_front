"use client";

import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/Button";
import styles from "./TopBar.module.css";

export type TopBarProps = {
  /** Shown to the left of the title: "Vendas 2025 › ". Hidden on a narrow window. */
  parent: string | null;
  title: string;
  /** The small colored dot of the product chip. The administration does not show it. */
  dot?: boolean;
  /** Narrow window: the left menu is a drawer, opened by a button here. */
  compact: boolean;
  accountLabel: string;
  settingsOpen: boolean;
  accountOpen: boolean;
  onOpenNav: () => void;
  onOpenSettings: (anchor: HTMLElement) => void;
  onOpenAccount: (anchor: HTMLElement) => void;
};

export function TopBar(props: TopBarProps) {
  const { parent, title, dot = true } = props;
  return (
    <>
      {props.compact ? (
        <IconButton aria-label="Abrir menu" onClick={props.onOpenNav}>
          <Icon name="menu" />
        </IconButton>
      ) : null}

      <div className={styles.chipWrap}>
        <div className={styles.chip} role="group" aria-label={parent ? `${parent}: ${title}` : title}>
          {dot ? <span className={styles.dot} aria-hidden="true" /> : null}
          <span className={styles.chipText}>
            {parent && !props.compact ? <span className={styles.chipProject}>{parent} › </span> : null}
            <span className={styles.chipTitle}>{title}</span>
          </span>
        </div>
      </div>

      <div className={styles.right}>
        <IconButton
          aria-label="Configurações"
          aria-haspopup="dialog"
          aria-expanded={props.settingsOpen}
          onClick={(event) => props.onOpenSettings(event.currentTarget)}
        >
          <Icon name="settings" />
        </IconButton>
        <button
          type="button"
          className={styles.avatar}
          aria-haspopup="menu"
          aria-expanded={props.accountOpen}
          aria-label={`Conta: ${props.accountLabel}`}
          onClick={(event) => props.onOpenAccount(event.currentTarget)}
        >
          <Icon name="person" />
        </button>
      </div>
    </>
  );
}
