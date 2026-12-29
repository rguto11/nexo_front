"use client";

import { useState, type FormEvent } from "react";

import { IconButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import styles from "./Composer.module.css";

export type ComposerFile = { name: string; detail: string };

export type ComposerProps = {
  /** The file the questions are about. Shown as a chip above the field (same idea as ChatGPT and Claude). */
  file?: ComposerFile;
  onRemoveFile?: () => void;
  onAttach?: () => void;
  onSend?: (text: string) => void;
  /** NEXO is answering: the field and the send button are locked. */
  busy?: boolean;
  /** Nobody can answer a question yet: the field and the send button are off, the file can still be attached. */
  disabled?: boolean;
  /** A file is being read: the attach button is off too, so a second file cannot be sent. */
  attachDisabled?: boolean;
  defaultValue?: string;
  placeholder?: string;
};

/** The message field at the bottom of the chat. */
export function Composer({
  file,
  onRemoveFile,
  onAttach,
  onSend,
  busy = false,
  disabled = false,
  attachDisabled = false,
  defaultValue = "",
  placeholder = "Pergunte sobre os dados",
}: ComposerProps) {
  const [text, setText] = useState(defaultValue);
  const locked = busy || disabled;
  const canSend = text.trim() !== "" && !locked;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend) return;
    onSend?.(text.trim());
    setText("");
  }

  return (
    <form className={styles.box} onSubmit={submit}>
      {file ? (
        <div className={styles.chip}>
          <Icon name="description" />
          <span className={styles.chipName}>{file.name}</span>
          <span className={styles.chipDetail}>{file.detail}</span>
          <button type="button" className={styles.chipRemove} aria-label={`Tirar ${file.name}`} onClick={onRemoveFile} disabled={attachDisabled}>
            <Icon name="close" />
          </button>
        </div>
      ) : null}
      <div className={styles.line}>
        <IconButton aria-label="Anexar planilha" onClick={onAttach} disabled={attachDisabled}>
          <Icon name="attach" />
        </IconButton>
        <input
          className={styles.input}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={placeholder}
          aria-label="Mensagem"
          disabled={locked}
        />
        <button type="submit" className={styles.send} aria-label={busy ? "Aguardando a resposta" : "Enviar"} disabled={!canSend}>
          <Icon name="send" />
        </button>
      </div>
    </form>
  );
}
