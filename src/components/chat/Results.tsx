import type { ReactNode } from "react";

import { AiBadge } from "@/components/ui/AiBadge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import styles from "./Results.module.css";

/**
 * How a result is shown follows how many values it has:
 * 1 value is one number (`BigNumber`), 2 values are two numbers side by side with the change in % (`NumberPair`),
 * 3 or more values are a chart (`BarsPreview` here; the real chart comes with Plotly) or a table (`ResultTable`).
 * Teal marks what the calculation produced.
 */

/** The frame of a result: title, what it covers, the content, a note, and the buttons below. */
export function ResultCard({
  title,
  subtitle,
  note,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  /** Something the person should know about the numbers, such as rows left out. */
  note?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={styles.card} aria-label={title}>
      <header className={styles.head}>
        <h3>{title}</h3>
        {subtitle ? <p>{subtitle}</p> : null}
      </header>
      <div className={styles.body}>{children}</div>
      {note ? (
        <p className={styles.note}>
          <Icon name="info" />
          {note}
        </p>
      ) : null}
      {actions ? <footer className={styles.actions}>{actions}</footer> : null}
    </section>
  );
}

/** The two buttons under a result: how it was calculated (the steps, from the code) and the AI explanation. */
export function ResultActions({ onHow, onExplain }: { onHow?: () => void; onExplain?: () => void }) {
  return (
    <>
      <Button variant="ghost" onClick={onHow}>
        Como foi calculado
      </Button>
      <Button variant="ghost" onClick={onExplain}>
        Explicar em palavras simples
        <AiBadge />
      </Button>
    </>
  );
}

export function BigNumber({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className={styles.number}>
      <span className={styles.label}>{label}</span>
      <strong className={styles.value}>{value}</strong>
      {detail ? <span className={styles.detail}>{detail}</span> : null}
    </div>
  );
}

/** Two numbers and how the second compares to the first. The arrow and the sign carry the direction, not only the color. */
export function NumberPair({
  first,
  second,
  change,
}: {
  first: { label: string; value: string };
  second: { label: string; value: string };
  /** Percent change from the first to the second, as a number (12.4 or -8.1). */
  change: number;
}) {
  const up = change >= 0;
  const text = `${up ? "+" : "−"}${Math.abs(change).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
  return (
    <div className={styles.pair}>
      <BigNumber {...first} />
      <span className={`${styles.change} ${up ? styles.up : styles.down}`}>
        <Icon name={up ? "arrow_upward" : "arrow_downward"} />
        <span className="nx-sr-only">{up ? "Subiu" : "Caiu"} </span>
        {text}
      </span>
      <BigNumber {...second} />
    </div>
  );
}

export function ResultTable({ columns, rows }: { columns: { key: string; label: string; numeric?: boolean }[]; rows: Record<string, string>[] }) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className={column.numeric ? styles.num : undefined}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {columns.map((column) => (
                <td key={column.key} className={column.numeric ? styles.num : undefined}>
                  {row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * A static bar chart in SVG, only to show how the chart area looks in the cards and in both themes.
 * The real charts will be drawn with Plotly when the chat is wired to the API.
 */
export function BarsPreview({ items, highlight = 0, format }: { items: { label: string; value: number }[]; highlight?: number; format: (value: number) => string }) {
  const width = 600;
  const height = 240;
  const top = 28;
  const bottom = 28;
  const max = Math.max(...items.map((item) => item.value));
  const slot = width / items.length;
  const barWidth = slot * 0.6;
  const summary = items.map((item) => `${item.label}: ${format(item.value)}`).join("; ");
  return (
    <div className={styles.chartWrap}>
    <svg className={styles.chart} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Gráfico de barras. ${summary}.`}>
      <line x1="0" x2={width} y1={height - bottom} y2={height - bottom} className={styles.axis} />
      {items.map((item, index) => {
        const barHeight = ((height - top - bottom) * item.value) / max;
        const x = index * slot + (slot - barWidth) / 2;
        const y = height - bottom - barHeight;
        return (
          <g key={item.label}>
            <rect x={x} y={y} width={barWidth} height={barHeight} rx="3" className={index === highlight ? styles.barOn : styles.bar} />
            <text x={x + barWidth / 2} y={y - 6} textAnchor="middle" className={styles.barValue}>
              {format(item.value)}
            </text>
            <text x={x + barWidth / 2} y={height - 8} textAnchor="middle" className={styles.barLabel}>
              {item.label}
            </text>
          </g>
        );
      })}
    </svg>
    </div>
  );
}
