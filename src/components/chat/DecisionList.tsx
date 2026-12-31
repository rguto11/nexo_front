import { Fragment, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import type { Clarification, Treatment, Understanding, UsedItem } from "@/lib/api/chat";
import { Chips } from "./Chips";
import { DecisionCard } from "./DecisionCard";
import styles from "./DecisionList.module.css";
import { reopenableIds, rowsLeftText, usedLabels, visibleDecisions, type DecisionMode } from "./decisions";
import { Bubble, Message } from "./Message";
import { UsedRecommendations } from "./UsedRecommendations";

/** The one sentence the screen writes by itself about treatments (R107). It goes on the first treatment only. */
const COPY_NOTICE = "Eu só mexo numa cópia de trabalho. O arquivo original não muda.";

export type DecisionListProps = {
  understanding: Understanding;
  /** Ids of the decisions opened with "Mudar". */
  reopened: string[];
  /** What "Usar as recomendações e continuar" used, for the "Usei: …" line. */
  used: UsedItem[] | null;
  /** A call is on its way (or the source is being replaced): nothing can be decided now. */
  busy: boolean;
  /** A failed call, drawn right under the decision it belongs to (`forId`), or at the end when there is none. */
  failure?: { forId: string | null; node: ReactNode } | null;
  /** For stories only (R108): the first questions as chips, once everything is decided. */
  showSuggestions?: boolean;
  onAnswer?: (clarificationId: string, optionId: string) => void;
  onApplyTreatment?: (treatmentId: string, optionId: string) => void;
  onPostpone?: (treatmentId: string) => void;
  /** "Desfazer" and "Decidir agora": the API takes the decision back. */
  onUndo?: (treatmentId: string) => void;
  onUseRecommendations?: () => void;
  /** "Mudar": opens decisions already taken. No call. */
  onReopen?: (ids: string[]) => void;
};

function QuestionCard({
  question,
  mode,
  busy,
  onAnswer,
  onReopen,
}: {
  question: Clarification;
  mode: DecisionMode;
  busy: boolean;
  onAnswer?: DecisionListProps["onAnswer"];
  onReopen?: DecisionListProps["onReopen"];
}) {
  const decided = mode === "decided";
  return (
    <DecisionCard
      key={`${question.id}:${mode}`}
      title={question.title}
      description={[question.body, question.reason].filter(Boolean).join(" ")}
      status={decided ? "applied" : "open"}
      // Nothing recommended means nothing marked (R99); a decision being changed shows the choice it has now.
      defaultSelected={mode === "pending" ? question.recommendedOptionId : question.answerOptionId}
      options={question.options.map((option) => ({
        id: option.id,
        label: option.label,
        detail: option.description,
        recommended: option.id === question.recommendedOptionId,
      }))}
      confirmLabel="Continuar"
      undoLabel="Mudar"
      undoIcon="edit"
      busy={busy}
      onConfirm={(optionId) => onAnswer?.(question.id, optionId)}
      onUndo={() => onReopen?.([question.id])}
    />
  );
}

function TreatmentCard({
  treatment,
  first,
  mode,
  rowCount,
  busy,
  onApply,
  onPostpone,
  onUndo,
}: {
  treatment: Treatment;
  first: boolean;
  mode: DecisionMode;
  rowCount: number;
  busy: boolean;
  onApply?: DecisionListProps["onApplyTreatment"];
  onPostpone?: DecisionListProps["onPostpone"];
  onUndo?: DecisionListProps["onUndo"];
}) {
  const open = mode !== "decided";
  const status = open ? "open" : treatment.status === "applied" ? "applied" : "postponed";
  return (
    <DecisionCard
      key={`${treatment.id}:${mode}`}
      icon="warning"
      title={treatment.title}
      description={first ? `${treatment.impactSummary} ${COPY_NOTICE}` : treatment.impactSummary}
      status={status}
      // Open for the first time: the recommended option. Reopened: what is applied now.
      defaultSelected={treatment.appliedOptionId ?? treatment.recommendedOptionId}
      options={treatment.options.map((option) => ({
        id: option.id,
        label: option.label,
        detail: option.description,
        recommended: option.id === treatment.recommendedOptionId,
      }))}
      confirmLabel="Aplicar"
      postponeLabel="Decidir depois"
      appliedDetail={rowsLeftText(rowCount)}
      busy={busy}
      onConfirm={(optionId) => onApply?.(treatment.id, optionId)}
      onPostpone={() => onPostpone?.(treatment.id)}
      onUndo={() => onUndo?.(treatment.id)}
      onReopen={() => onUndo?.(treatment.id)}
    />
  );
}

/**
 * The questions and treatments of the understanding, one pending at a time (R97): everything already decided
 * stays in the conversation, compact, and only the first thing still waiting is open. It draws what the API
 * sent and nothing else; it keeps no count, no text and no state of a decision of its own.
 */
export function DecisionList({
  understanding,
  reopened,
  used,
  busy,
  failure = null,
  showSuggestions = false,
  onAnswer,
  onApplyTreatment,
  onPostpone,
  onUndo,
  onUseRecommendations,
  onReopen,
}: DecisionListProps) {
  const view = visibleDecisions(understanding, reopened);
  const labels = usedLabels(used);
  const usedLine =
    labels.length > 0 && used ? (
      <Message from="ai">
        <UsedRecommendations labels={labels} busy={busy} onChange={() => onReopen?.(reopenableIds(understanding, used))} />
      </Message>
    ) : null;
  const shownIds = view.items.map(({ decision }) => decision.item.id);
  const failureHere = (id: string) => (failure && failure.forId === id ? failure.node : null);
  const failureAtEnd = failure && (failure.forId === null || !shownIds.includes(failure.forId)) ? failure.node : null;

  return (
    <>
      {view.items.map(({ decision, mode }) => {
        const id = decision.item.id;
        const pending = id === view.pendingId;
        return (
          <Fragment key={id}>
            {pending ? usedLine : null}
            <Message from="ai">
              {decision.kind === "clarification" ? (
                <QuestionCard question={decision.item} mode={mode} busy={busy} onAnswer={onAnswer} onReopen={onReopen} />
              ) : (
                <TreatmentCard
                  treatment={decision.item}
                  first={decision.first}
                  mode={mode}
                  rowCount={understanding.working.rowCount}
                  busy={busy}
                  onApply={onApplyTreatment}
                  onPostpone={onPostpone}
                  onUndo={onUndo}
                />
              )}
              {pending && view.shortcut ? (
                <Button variant="ghost" className={styles.shortcut} disabled={busy} onClick={onUseRecommendations}>
                  Usar as recomendações e continuar
                </Button>
              ) : null}
            </Message>
            {failureHere(id)}
          </Fragment>
        );
      })}
      {view.pendingId === null ? usedLine : null}
      {failureAtEnd}
      {showSuggestions && view.pendingId === null && understanding.suggestions.length > 0 ? (
        <Message from="ai">
          <Bubble>O que você quer ver primeiro?</Bubble>
          <Chips items={understanding.suggestions.map((suggestion) => suggestion.label)} />
        </Message>
      ) : null}
    </>
  );
}
