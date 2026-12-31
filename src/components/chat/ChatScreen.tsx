"use client";

import { useEffect, useRef, type ChangeEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { ACCEPTED_EXTENSIONS, COLUMN_TYPE_LABEL, type ChatApi, type ChatError, type SheetOption } from "@/lib/api/chat";
import { ChatPane } from "./ChatPane";
import styles from "./ChatScreen.module.css";
import { Composer } from "./Composer";
import { DataSummary } from "./DataSummary";
import { DecisionCard } from "./DecisionCard";
import { DecisionList } from "./DecisionList";
import { DropZone } from "./DropZone";
import { EmptyChat } from "./EmptyChat";
import { InlineError, type InlineErrorKind } from "./InlineError";
import { Bubble, Message } from "./Message";
import { ReplaceSourceCard } from "./ReplaceSourceCard";
import { useChatSession, type ChatSource, type ChatState } from "./useChatSession";
import { useWindowDrop } from "./useWindowDrop";

const ERROR_KIND: Partial<Record<ChatError["code"], InlineErrorKind>> = {
  too_large: "size",
  bad_format: "format",
  empty: "empty",
  unreadable: "unreadable",
  unreachable: "offline",
  session_not_found: "session-lost",
  unexpected: "unexpected",
};

const rowsText = (count: number) => `${count.toLocaleString("pt-BR")} ${count === 1 ? "linha" : "linhas"}`;
const columnsText = (count: number) => `${count.toLocaleString("pt-BR")} ${count === 1 ? "coluna" : "colunas"}`;

/** The file the person sent and what NEXO understood from it. */
function SourceMessages({ source }: { source: ChatSource }) {
  const { profile } = source;
  return (
    <>
      <Message from="user">{source.fileName}</Message>
      <Message from="ai">
        <DataSummary
          fileName={source.fileName}
          rows={profile.rowCount}
          summary={profile.summary}
          columns={profile.columns.map((column) => ({ name: column.displayName, kind: COLUMN_TYPE_LABEL[column.type], missing: column.nullCount }))}
        />
      </Message>
    </>
  );
}

/** "Qual aba eu leio?" The recommended sheet comes marked, and one click follows the recommendation. */
function SheetQuestion({ fileName, sheets, onChoose }: { fileName: string; sheets: SheetOption[]; onChoose: (sheetName: string) => void }) {
  const recommended = sheets.find((sheet) => sheet.recommended);
  return (
    <Message from="ai">
      <DecisionCard
        key={fileName}
        icon="table_chart"
        title="Qual aba eu leio?"
        confirmLabel="Usar esta aba"
        defaultSelected={recommended?.name}
        options={sheets.map((sheet) => ({
          id: sheet.name,
          label: sheet.name,
          detail: `${rowsText(sheet.rowCount)}, ${columnsText(sheet.columnCount)}`,
          recommended: sheet.recommended,
        }))}
        onConfirm={onChoose}
      />
      {recommended ? (
        <Button variant="ghost" className={styles.sheetLink} onClick={() => onChoose(recommended.name)}>
          Usar as recomendações e continuar
        </Button>
      ) : null}
    </Message>
  );
}

export type ChatScreenProps = {
  api: ChatApi;
  /** Where the conversation starts. For stories; the app starts empty. */
  initialState?: ChatState;
  /**
   * The screen is going away (the page is closing, the person left the account or started a new conversation)
   * while the server still holds this conversation: discard it. Without it, nothing is discarded (stories).
   */
  onLeave?: (sessionId: string) => void;
  /** For stories only (R108): show the first questions as chips once everything is decided. The app shows them from slice 3. */
  showSuggestions?: boolean;
};

/**
 * The conversation of the first slice: drop a spreadsheet anywhere, pick the sheet when there are several,
 * see what NEXO understood. The message field stays off: questions arrive with the next slice.
 */
export function ChatScreen({ api, initialState, onLeave, showSuggestions = false }: ChatScreenProps) {
  const {
    state,
    sendFile,
    confirmReplace,
    cancelReplace,
    chooseSheet,
    retry,
    reset,
    retryUnderstanding,
    answerClarification,
    applyTreatment,
    postponeTreatment,
    undoTreatment,
    applyRecommendations,
    retryDecision,
    reopen,
  } = useChatSession(api, initialState);
  const picker = useRef<HTMLInputElement>(null);
  const reading = state.status === "uploading";
  const dragging = useWindowDrop(sendFile, !reading);

  // What the leaving code needs to know is the state of the last render, not the one the effect was created with.
  const latest = useRef({ sessionId: state.sessionId, onLeave });
  useEffect(() => {
    latest.current = { sessionId: state.sessionId, onLeave };
  });
  useEffect(() => {
    const leave = () => {
      const { sessionId, onLeave: discard } = latest.current;
      if (sessionId) discard?.(sessionId);
    };
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      leave(); // unmounted: logout, "Nova conversa" or a change of page
    };
  }, []);

  function chosen(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) sendFile(file);
    event.target.value = "";
  }
  const openPicker = () => picker.current?.click();

  function failure(error: ChatError, canRetry: boolean, onRetry: () => void = retry) {
    const kind = ERROR_KIND[error.code];
    if (!kind) return null; // `unauthorized`: the gate is already taking the person to the login
    const again = (error.code === "unreachable" || error.code === "unexpected") && canRetry;
    return (
      <Message from="ai">
        <InlineError kind={kind} onAction={again ? onRetry : openPicker}>
          {error.code === "unexpected" ? error.message : undefined}
        </InlineError>
      </Message>
    );
  }

  /**
   * What NEXO understood of the source, and the decisions it asks for (slice 2). `frozen`: a file is being read or
   * replaced, so nothing can be decided until that ends.
   */
  function understandingThread(frozen: boolean): ReactNode {
    const view = state.understanding;
    if (!state.source || !view) return null;
    if (view.status === "loading") {
      return (
        <Message from="ai">
          <div role="status">
            <Bubble>Entendendo as colunas…</Bubble>
          </div>
        </Message>
      );
    }
    if (view.status === "failed") return failure(view.error, true, retryUnderstanding);
    return (
      <DecisionList
        understanding={view.data}
        reopened={view.reopened}
        used={view.used}
        busy={frozen || view.busy}
        failure={view.error ? { forId: view.retry && "id" in view.retry ? view.retry.id : null, node: failure(view.error, true, retryDecision) } : null}
        showSuggestions={showSuggestions}
        onAnswer={answerClarification}
        onApplyTreatment={applyTreatment}
        onPostpone={postponeTreatment}
        onUndo={undoTreatment}
        onUseRecommendations={applyRecommendations}
        onReopen={reopen}
      />
    );
  }

  let thread: ReactNode;
  switch (state.status) {
    case "idle":
      thread = <EmptyChat onFile={sendFile} />;
      break;
    case "ready":
      thread = (
        <>
          <SourceMessages source={state.source} />
          {understandingThread(false)}
        </>
      );
      break;
    case "replacing":
      thread = (
        <>
          <SourceMessages source={state.source} />
          {understandingThread(true)}
          <Message from="ai">
            <ReplaceSourceCard fileName={state.incoming.name} onReplace={confirmReplace} onCancel={cancelReplace} />
          </Message>
        </>
      );
      break;
    case "uploading":
      thread = (
        <>
          {state.source ? <SourceMessages source={state.source} /> : null}
          {understandingThread(true)}
          <Message from="user">{state.fileName}</Message>
          <Message from="ai">
            <div role="status">
              <Bubble>Lendo o arquivo…</Bubble>
            </div>
          </Message>
        </>
      );
      break;
    case "needs_sheet":
      thread = (
        <>
          {state.source ? <SourceMessages source={state.source} /> : null}
          {understandingThread(true)}
          <Message from="user">{state.fileName}</Message>
          <SheetQuestion fileName={state.fileName} sheets={state.sheets} onChoose={chooseSheet} />
        </>
      );
      break;
    case "error":
      thread = (
        <>
          {state.source ? <SourceMessages source={state.source} /> : null}
          {understandingThread(false)}
          {state.fileName ? <Message from="user">{state.fileName}</Message> : null}
          {failure(state.error, state.retry !== null)}
        </>
      );
      break;
  }

  return (
    <>
      <input ref={picker} type="file" accept={ACCEPTED_EXTENSIONS.join(",")} className="nx-sr-only" tabIndex={-1} aria-hidden="true" onChange={chosen} />
      <ChatPane
        atmosphere={state.status === "idle"}
        composer={
          <Composer
            file={state.source ? { name: state.source.fileName, detail: rowsText(state.source.profile.rowCount) } : undefined}
            onRemoveFile={reset}
            onAttach={openPicker}
            disabled
            attachDisabled={reading}
          />
        }
        overlay={
          dragging ? (
            <div className={styles.overlay}>
              <DropZone status="dragging" onFile={sendFile} />
            </div>
          ) : null
        }
      >
        {thread}
      </ChatPane>
    </>
  );
}
