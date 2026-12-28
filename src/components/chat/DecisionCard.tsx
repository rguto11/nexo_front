"use client";

import { useId, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import styles from "./DecisionCard.module.css";

export type DecisionOption = {
  id: string;
  label: string;
  /** One line under the label saying what happens. */
  detail?: string;
  recommended?: boolean;
};

export type DecisionCardProps = {
  icon?: IconName;
  title: string;
  /** One line under the title, only when the options need context. */
  description?: ReactNode;
  options: DecisionOption[];
  /** The option marked at the start. */
  defaultSelected?: string;
  /** `open`: waiting for a choice. `applied`: done, with a way to undo. `postponed`: left for later. */
  status?: "open" | "applied" | "postponed";
  confirmLabel?: string;
  /** When set, a "decide later" button appears (treatments can wait; choosing a sheet cannot). */
  postponeLabel?: string;
  onConfirm?: (optionId: string) => void;
  onPostpone?: () => void;
  onUndo?: () => void;
  onReopen?: () => void;
};

/**
 * A question NEXO asks inside the conversation: which sheet to read, which column is meant,
 * what to do with rows that have no value. The options are real radio buttons (the arrow keys move between them).
 */
export function DecisionCard({
  icon = "info",
  title,
  description,
  options,
  defaultSelected,
  status = "open",
  confirmLabel = "Continuar",
  postponeLabel,
  onConfirm,
  onPostpone,
  onUndo,
  onReopen,
}: DecisionCardProps) {
  const name = useId();
  const titleId = `${name}-title`;
  const [selected, setSelected] = useState(defaultSelected ?? options.find((option) => option.recommended)?.id ?? options[0]?.id);
  const chosen = options.find((option) => option.id === selected);

  if (status !== "open") {
    return (
      <div className={`${styles.card} ${styles.done}`}>
        <Icon name={status === "applied" ? "check" : "info"} />
        <div className={styles.doneText}>
          <strong>{title}</strong>
          <span>{status === "applied" ? chosen?.label : "Você deixou para depois."}</span>
        </div>
        {status === "applied" ? (
          <Button variant="ghost" onClick={onUndo}>
            <Icon name="undo" />
            Desfazer
          </Button>
        ) : (
          <Button variant="ghost" onClick={onReopen}>
            Decidir agora
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className={styles.card} role="radiogroup" aria-labelledby={titleId}>
      <div className={styles.legend}>
        <Icon name={icon} />
        <span>
          <strong id={titleId}>{title}</strong>
          {description ? <span className={styles.description}>{description}</span> : null}
        </span>
      </div>
      <div className={styles.options}>
        {options.map((option) => (
          <label key={option.id} className={option.id === selected ? `${styles.option} ${styles.on}` : styles.option}>
            <input type="radio" name={name} className="nx-sr-only" checked={option.id === selected} onChange={() => setSelected(option.id)} />
            <span className={styles.radio} aria-hidden="true" />
            <span className={styles.optionText}>
              <strong>{option.label}</strong>
              {option.detail ? <span>{option.detail}</span> : null}
            </span>
            {option.recommended ? <span className={styles.recommended}>Recomendado</span> : null}
          </label>
        ))}
      </div>
      <div className={styles.actions}>
        <Button variant="primary" onClick={() => selected && onConfirm?.(selected)}>
          {confirmLabel}
        </Button>
        {postponeLabel ? <Button onClick={onPostpone}>{postponeLabel}</Button> : null}
      </div>
    </div>
  );
}
