"use client";

import { useId, useState, type DragEvent } from "react";

import { Icon } from "@/components/ui/Icon";
import styles from "./DropZone.module.css";

export type DropZoneProps = {
  /** Called with the file the person dropped or chose. */
  onFile?: (file: File) => void;
  /** Forces a state. Without it, the zone reacts to the mouse and to dragging by itself. */
  status?: "idle" | "dragging" | "reading";
};

/** The area where a spreadsheet is dropped, or clicked to choose one. */
export function DropZone({ onFile, status }: DropZoneProps) {
  const inputId = useId();
  const [dragging, setDragging] = useState(false);
  const state = status ?? (dragging ? "dragging" : "idle");

  function drop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) onFile?.(file);
  }

  return (
    <label
      htmlFor={inputId}
      className={`${styles.zone} ${styles[state]}`}
      aria-busy={state === "reading" || undefined}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={drop}
    >
      <input
        id={inputId}
        className="nx-sr-only"
        type="file"
        accept=".csv,.xlsx,.xls"
        disabled={state === "reading"}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFile?.(file);
          event.target.value = "";
        }}
      />
      <Icon name="upload" className={styles.icon} />
      {state === "reading" ? (
        <>
          <strong>Lendo o arquivo…</strong>
          <span className={styles.bar} role="progressbar" aria-label="Lendo o arquivo" />
        </>
      ) : (
        <>
          <strong>{state === "dragging" ? "Pode soltar" : "Solte a planilha aqui"}</strong>
          <span className={styles.hint}>ou clique para escolher · CSV ou XLSX · até 50 MB</span>
        </>
      )}
    </label>
  );
}
