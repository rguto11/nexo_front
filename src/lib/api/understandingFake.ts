import type { Clarification, ColumnRole, Suggestion, Treatment, UnderstoodColumn, Understanding, UsedItem } from "./chat";

/**
 * The smallest engine that behaves like the server's understanding routes, for stories and tests only.
 *
 * Like the server, it keeps only what the person **decided** (answers and treatment decisions) and builds
 * the whole `Understanding` from the scenario plus those decisions every time. So changing an answer gives
 * what answering that way first would have given, undoing gives back the earlier state, and the hash does not
 * depend on the order of the clicks. It never imports anything at run time: it can run outside the app.
 */

export type FakeScenario = {
  datasetId: string;
  /** Rows of the file before any treatment. */
  rowCount: number;
  columns: UnderstoodColumn[];
  clarifications: Omit<Clarification, "status" | "answerOptionId">[];
  treatments: Omit<Treatment, "status" | "appliedOptionId">[];
  suggestions: Suggestion[];
};

/** What the engine says back: `null` is a question, a treatment or an option that does not exist. */
export type Engine = {
  understand(): Understanding;
  answerClarification(clarificationId: string, optionId: string): Understanding | null;
  applyRecommendations(): { understanding: Understanding; used: UsedItem[] };
  applyTreatment(treatmentId: string, optionId: string): Understanding | null;
  postponeTreatment(treatmentId: string): Understanding | null;
  undoTreatment(treatmentId: string): Understanding | null;
};

type Decision = { status: "applied"; optionId: string } | { status: "postponed" };

/** Treatments whose option takes rows out of the working copy. */
const REMOVES_ROWS = new Set(["drop_rows", "drop_duplicates"]);

export function createEngine(scenario: FakeScenario): Engine {
  const answers = new Map<string, string>();
  const decisions = new Map<string, Decision>();

  /** `unsure` stands for the recommended option, as on the server. */
  function effectiveAnswer(clarification: Omit<Clarification, "status" | "answerOptionId">): string | null {
    const answer = answers.get(clarification.id);
    if (answer === undefined) return null;
    return answer === "unsure" ? clarification.recommendedOptionId : answer;
  }

  function build(): Understanding {
    const clarifications: Clarification[] = scenario.clarifications.map((clarification) => {
      const answer = answers.get(clarification.id) ?? null;
      return { ...clarification, status: answer === null ? "open" : "answered", answerOptionId: answer };
    });

    const treatments: Treatment[] = scenario.treatments.map((treatment) => {
      const decision = decisions.get(treatment.id);
      return {
        ...treatment,
        status: decision === undefined ? "pending" : decision.status,
        appliedOptionId: decision?.status === "applied" ? decision.optionId : null,
      };
    });

    // The roles follow the answers: a date answered as a date reads as a date; "not a date" is a category.
    const columns = scenario.columns.map((column) => {
      const roleQuestion = scenario.clarifications.find((c) => c.id === `role:${column.name}`);
      const dateQuestion = scenario.clarifications.find((c) => c.id === `date:${column.name}`);
      const roleAnswer = roleQuestion ? effectiveAnswer(roleQuestion) : null;
      const dateAnswer = dateQuestion ? effectiveAnswer(dateQuestion) : null;
      if (dateAnswer === "day_first" || dateAnswer === "month_first") return { ...column, role: "datetime" as ColumnRole, roleLabel: "Data" };
      if (dateAnswer === "keep_text") return { ...column, role: "dimension" as ColumnRole, roleLabel: "Categoria" };
      if (roleAnswer !== null) {
        const known = LABELS[roleAnswer as ColumnRole];
        if (known) return { ...column, role: roleAnswer as ColumnRole, roleLabel: known };
      }
      return column;
    });

    // The same operations in the same fixed order give the same hash: dates first, then treatments in the
    // order the server proposes them. `none` changes nothing, so it does not count.
    const dateOperations = scenario.clarifications
      .filter((c) => c.kind === "date_format")
      .map((c) => [c.columns[0], effectiveAnswer(c)] as const)
      .filter(([, order]) => order === "day_first" || order === "month_first")
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([column, order]) => `parse_dates:${column}:${order}`);
    const applied = treatments
      .filter((t) => t.status === "applied")
      .map((t) => ({ id: t.id, rows: t.affectedRows, operation: t.options.find((o) => o.id === t.appliedOptionId)?.operation ?? "none" }));
    const treatmentOperations = applied.filter((t) => t.operation !== "none").map((t) => `${t.operation}:${t.id}`);
    const operations = [...dateOperations, ...treatmentOperations];
    const removed = applied.reduce((sum, t) => (REMOVES_ROWS.has(t.operation) ? sum + t.rows : sum), 0);

    return {
      datasetId: scenario.datasetId,
      aiStatus: "not_needed",
      llmCalls: 0,
      columns,
      clarifications,
      treatments,
      suggestions: scenario.suggestions,
      working: {
        rowCount: scenario.rowCount - removed,
        hash: operations.length === 0 ? scenario.datasetId : `${scenario.datasetId}#${operations.join("+")}`,
        treatmentsApplied: treatments.filter((t) => t.status === "applied").length,
      },
    };
  }

  function treatmentOf(id: string) {
    return scenario.treatments.find((t) => t.id === id);
  }

  return {
    understand: build,

    answerClarification(clarificationId, optionId) {
      const clarification = scenario.clarifications.find((c) => c.id === clarificationId);
      if (!clarification) return null;
      const exists = clarification.options.some((option) => option.id === optionId);
      if (!exists) return null;
      answers.set(clarificationId, optionId);
      return build();
    },

    applyRecommendations() {
      const used: UsedItem[] = [];
      for (const clarification of scenario.clarifications) {
        if (answers.has(clarification.id) || clarification.recommendedOptionId === null) continue;
        answers.set(clarification.id, clarification.recommendedOptionId);
        const option = clarification.options.find((o) => o.id === clarification.recommendedOptionId);
        used.push({ id: clarification.id, kind: clarification.kind, label: option?.label ?? clarification.recommendedOptionId });
      }
      for (const treatment of scenario.treatments) {
        if (decisions.has(treatment.id)) continue;
        decisions.set(treatment.id, { status: "applied", optionId: treatment.recommendedOptionId });
        const option = treatment.options.find((o) => o.id === treatment.recommendedOptionId);
        used.push({ id: treatment.id, kind: "treatment", label: option?.label ?? treatment.recommendedOptionId });
      }
      return { understanding: build(), used };
    },

    applyTreatment(treatmentId, optionId) {
      const treatment = treatmentOf(treatmentId);
      if (!treatment || !treatment.options.some((option) => option.id === optionId)) return null;
      decisions.set(treatmentId, { status: "applied", optionId });
      return build();
    },

    postponeTreatment(treatmentId) {
      if (!treatmentOf(treatmentId)) return null;
      decisions.set(treatmentId, { status: "postponed" });
      return build();
    },

    undoTreatment(treatmentId) {
      if (!treatmentOf(treatmentId)) return null;
      decisions.delete(treatmentId);
      return build();
    },
  };
}

const LABELS: Record<ColumnRole, string> = {
  metric: "Valor",
  dimension: "Categoria",
  datetime: "Data",
  identifier: "Código",
  unknown: "Não identificada",
};

/** No questions and no treatments: what the screen sees for a file that needs nothing. */
export const EMPTY_SCENARIO: FakeScenario = {
  datasetId: "arquivo-falso",
  rowCount: 1200,
  columns: [],
  clarifications: [],
  treatments: [],
  suggestions: [],
};

/**
 * A small sales spreadsheet that needs a bit of everything, written like the server writes it (same
 * templates, same punctuation): a question with a recommendation, a date nothing recommends, empty
 * values with the four options, and repeated rows. Invented, for stories.
 */
export const FAKE_SCENARIO: FakeScenario = {
  datasetId: "arquivo-falso-vendas",
  rowCount: 1200,
  columns: [
    { name: "regiao", displayName: "Região", role: "dimension", roleLabel: "Categoria", confidence: "high", why: "Agrupa as linhas em poucas categorias." },
    { name: "produto", displayName: "Produto", role: "dimension", roleLabel: "Categoria", confidence: "high", why: "Agrupa as linhas em poucas categorias." },
    { name: "receita", displayName: "Receita total", role: "unknown", roleLabel: "Não identificada", confidence: "low", why: "Ainda não deu para saber o que esta coluna guarda." },
    { name: "data_pgto", displayName: "Data do pagamento", role: "unknown", roleLabel: "Não identificada", confidence: "low", why: "Ainda não deu para saber o que esta coluna guarda." },
  ],
  clarifications: [
    {
      id: "role:receita",
      kind: "column_role",
      columns: ["receita"],
      title: "A coluna “Receita total” é um valor ou um código?",
      body: "Quase todos os valores são diferentes entre si e o nome não deixa claro.",
      options: [
        { id: "identifier", label: "Código", description: "Só identifica a linha; não entra em somas." },
        { id: "metric", label: "Valor", description: "Número que entra em somas e médias." },
        { id: "unsure", label: "Não sei", description: "Uso “Valor”, que é a recomendada, e aviso você." },
      ],
      recommendedOptionId: "metric",
      reason: "Os valores têm casas decimais. O nome fala de valor, total ou quantidade.",
    },
    {
      id: "date:data_pgto",
      kind: "date_format",
      columns: ["data_pgto"],
      title: "Em que formato estão as datas da coluna “Data do pagamento”?",
      body: "Os valores parecem datas escritas como texto. Nenhum valor tira a dúvida: todos os números ficam até 12.",
      options: [
        { id: "day_first", label: "DD/MM/AAAA", description: "O primeiro número é o dia." },
        { id: "month_first", label: "MM/DD/AAAA", description: "O primeiro número é o mês." },
        { id: "keep_text", label: "Não é data", description: "Mantém a coluna como texto." },
      ],
      recommendedOptionId: null,
      reason: null,
    },
  ],
  treatments: [
    {
      id: "nulls:receita",
      issue: "nulls",
      columns: ["receita"],
      title: "18 linhas estão sem valor em “Receita total” (1,5%)",
      impactSummary: "18 de 1.200 linhas (1,5%) não têm valor em “Receita total”.",
      affectedRows: 18,
      options: [
        { id: "ignore", label: "Manter e ignorar nos cálculos", description: "Nada muda no arquivo. As linhas sem valor ficam de fora das contas dessa coluna.", operation: "none" },
        { id: "fill_median", label: "Preencher com o valor típico (o do meio)", description: "Preenche 18 linhas com o valor do meio da coluna. Pode distorcer totais.", operation: "fill_median" },
        { id: "fill_mean", label: "Preencher com a média", description: "Preenche 18 linhas com a média da coluna. Pode distorcer totais.", operation: "fill_mean" },
        { id: "drop_rows", label: "Remover essas linhas", description: "Tira 18 linhas da cópia de trabalho. O arquivo original não muda.", operation: "drop_rows" },
      ],
      recommendedOptionId: "ignore",
    },
    {
      id: "duplicates",
      issue: "duplicates",
      columns: [],
      title: "12 linhas estão repetidas no arquivo (1,0%)",
      impactSummary: "12 de 1.200 linhas (1,0%) repetem outra linha inteira.",
      affectedRows: 12,
      options: [
        { id: "keep", label: "Manter as repetidas", description: "Nada muda no arquivo.", operation: "none" },
        { id: "drop_duplicates", label: "Remover as repetidas", description: "Tira 12 linhas da cópia de trabalho e fica a primeira de cada grupo. O arquivo original não muda.", operation: "drop_duplicates" },
      ],
      recommendedOptionId: "keep",
    },
  ],
  suggestions: [
    { id: "ranking", label: "Ranking de produto por receita total", question: "Mostre o ranking de produto por receita total." },
    { id: "by_dimension", label: "Receita total por região", question: "Mostre receita total por região." },
    { id: "distribution", label: "Distribuição de receita total", question: "Mostre a distribuição de receita total." },
    { id: "total", label: "Total de receita total", question: "Mostre o total de receita total." },
  ],
};
