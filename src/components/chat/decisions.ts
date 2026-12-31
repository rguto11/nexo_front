import type { Clarification, Treatment, Understanding, UsedItem } from "@/lib/api/chat";

/** One thing the person can decide: a question or a treatment, in the order the API sent them. */
export type Decision =
  | { kind: "clarification"; item: Clarification }
  | { kind: "treatment"; item: Treatment; /** The first treatment of the list carries the "copy" sentence (R107). */ first: boolean };

/**
 * How a decision is drawn:
 * - `pending`: the open card, waiting for a choice;
 * - `decided`: the compact line, with "Mudar" or "Desfazer";
 * - `reopened`: the open card again, with the current choice marked ("Mudar").
 */
export type DecisionMode = "pending" | "decided" | "reopened";

export type VisibleDecision = { decision: Decision; mode: DecisionMode };

export type VisibleDecisions = {
  /** What the thread shows, in the order of the API. */
  items: VisibleDecision[];
  /** The id of the first pending decision (the one the person has to answer now), if any. */
  pendingId: string | null;
  /** "Usar as recomendações e continuar" is worth showing: something pending would be resolved by it. */
  shortcut: boolean;
};

const idOf = (decision: Decision) => decision.item.id;

/** Every decision of an understanding: the questions first, then the treatments. */
export function decisionsOf(data: Understanding): Decision[] {
  return [
    ...data.clarifications.map((item): Decision => ({ kind: "clarification", item })),
    ...data.treatments.map((item, index): Decision => ({ kind: "treatment", item, first: index === 0 })),
  ];
}

function isDecided(decision: Decision): boolean {
  return decision.kind === "clarification" ? decision.item.status === "answered" : decision.item.status !== "pending";
}

/** Whether "Usar as recomendações e continuar" would resolve this pending decision (R102). */
function hasRecommendation(decision: Decision): boolean {
  return decision.kind === "clarification" ? decision.item.recommendedOptionId !== null : true;
}

/**
 * What to show (R97, R102, R104): every decision already taken, and only the first one still pending.
 * The others wait, so the person answers one thing at a time. A decision undone goes back to pending; if it
 * comes before the one that was pending, it becomes the one to answer, and the ones after it that were still
 * pending are hidden again. Pure: the same understanding always gives the same answer.
 */
export function visibleDecisions(data: Understanding, reopened: readonly string[]): VisibleDecisions {
  const all = decisionsOf(data);
  const items: VisibleDecision[] = [];
  let pendingId: string | null = null;

  for (const decision of all) {
    if (isDecided(decision)) {
      items.push({ decision, mode: reopened.includes(idOf(decision)) ? "reopened" : "decided" });
    } else if (pendingId === null) {
      pendingId = idOf(decision);
      items.push({ decision, mode: "pending" });
    }
  }

  const shortcut = all.some((decision) => !isDecided(decision) && hasRecommendation(decision));
  return { items, pendingId, shortcut: pendingId !== null && shortcut };
}

/** The "Usei: …" line: the text of each option the shortcut used, as the API wrote them. */
export function usedLabels(used: readonly UsedItem[] | null): string[] {
  return used ? used.map((item) => item.label) : [];
}

/** The decisions "Mudar" on the "Usei: …" line reopens: the ones that exist and are decided. */
export function reopenableIds(data: Understanding, used: readonly UsedItem[]): string[] {
  const decided = new Set(decisionsOf(data).filter(isDecided).map(idOf));
  return used.map((item) => item.id).filter((id) => decided.has(id));
}

/** "Ficam 1.182 linhas", from the row count the API sent. */
export function rowsLeftText(rowCount: number): string {
  const text = rowCount.toLocaleString("pt-BR");
  return rowCount === 1 ? "Fica 1 linha" : `Ficam ${text} linhas`;
}
