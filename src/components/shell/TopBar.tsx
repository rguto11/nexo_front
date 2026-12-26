"use client";

import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/Button";
import styles from "./TopBar.module.css";

export type TopBarProps = {
  /** Shown to the left of the title: "Vendas 2025 › ". Hidden on a narrow window. */
  projectName: string | null;
  sessionTitle: string;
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
  const { projectName, sessionTitle } = props;
  return (
    <>
      {props.compact ? (
        <IconButton aria-label="Abrir menu" onClick={props.onOpenNav}>
          <Icon name="menu" />
        </IconButton>
      ) : null}

      <div className={styles.chipWrap}>
        <div
          className={styles.chip}
          role="group"
          aria-label={`${projectName ? `Projeto: ${projectName}. ` : ""}Sessão: ${sessionTitle}. Pronta.`}
        >
          <span className={styles.dot} aria-hidden="true" />
          <span className={styles.chipText}>
            {projectName && !props.compact ? <span className={styles.chipProject}>{projectName} › </span> : null}
            Sessão: <span className={styles.chipTitle}>{sessionTitle}</span>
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
