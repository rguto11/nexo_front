/**
 * What the chat screen needs from the API: start a conversation, send a file, pick a sheet,
 * read the profile, discard the conversation. The screen talks to this interface only, so the
 * real client (HTTP) and the fake one used by the stories are interchangeable.
 *
 * The types here are the screen's own (camelCase, a closed set of error codes). The translation
 * from the API's wire format (snake_case, HTTP statuses, network failures) lives in one place:
 * the real client built on top of this file.
 */

/** Largest file the back end accepts. Checked here only to avoid sending 62 MB for nothing. */
export const MAX_FILE_MB = 50;
export const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;
export const ACCEPTED_EXTENSIONS = [".csv", ".xlsx"] as const;

/**
 * Every way a call can fail, as the screen sees it. Anything the API says that is not here
 * (`unknown_sheet`, `no_pending_file`, `no_dataset`, `internal_error`...) arrives as `unexpected`:
 * the screen cannot do anything different for them.
 */
export type ChatErrorCode =
  | "too_large"
  | "bad_format"
  | "empty"
  | "unreadable"
  | "session_not_found"
  | "unauthorized"
  | "unreachable"
  | "unexpected";

export type ChatError = {
  code: ChatErrorCode;
  /** The API's message, in Portuguese, when it sent one. The screen prefers its own texts by `code`. */
  message?: string;
};

/** Every call answers with this, so a failure is a value to look at and not an exception to catch. */
export type ChatResult<T> = { ok: true; data: T } | { ok: false; error: ChatError };

/** One sheet of an Excel file with more than one. */
export type SheetOption = {
  name: string;
  rowCount: number;
  columnCount: number;
  /** True for exactly one sheet: the fullest one. Only a suggestion. */
  recommended: boolean;
};

/** How the back end read a column. A type the front end does not know arrives as `unknown`. */
export type ColumnType = "integer" | "decimal" | "text" | "category" | "date" | "datetime" | "boolean" | "identifier" | "unknown";

/** What the profile knows about a column: structure and counts, never a cell value. */
export type ProfileColumn = {
  name: string;
  displayName: string;
  type: ColumnType;
  nullCount: number;
  nullRatio: number;
  uniqueCount: number;
  /** The file had this column as text (like 1.234,56) and it was read as numbers. */
  readAsNumberFromText: boolean;
};

export type SourceProfile = {
  sourceName: string;
  sourceType: "csv" | "xlsx";
  sheetName: string | null;
  rowCount: number;
  columnCount: number;
  /** One sentence about the data, in Portuguese, written by the back end. Shown as it comes. */
  summary: string;
  columns: ProfileColumn[];
};

/** The file was read, or it has several sheets and the person must pick one. */
export type UploadOutcome = { status: "ready"; profile: SourceProfile } | { status: "needs_sheet"; sheets: SheetOption[] };

// --- Understanding the file (slice 2) -----------------------------------------------------------
//
// The screen shows the last `Understanding` the API answered and nothing else: every count, text and
// state of a decision comes from it. Nothing here can hold a cell value; the API sends names, texts it
// wrote, counts and percentages.

/** What a column is, as the back end reads it. A role the front end does not know arrives as `unknown`. */
export type ColumnRole = "metric" | "dimension" | "datetime" | "identifier" | "unknown";

export type UnderstoodColumn = {
  name: string;
  displayName: string;
  role: ColumnRole;
  /** The role in plain words: Valor, Categoria, Data, Código. */
  roleLabel: string;
  confidence: "high" | "medium" | "low";
  /** One sentence on why the column has this role. */
  why: string;
};

export type ClarificationOption = {
  id: string;
  label: string;
  description: string;
};

/** A question for the person. `id` is `role:<column>` or `date:<column>`. */
export type Clarification = {
  id: string;
  kind: "column_role" | "date_format";
  columns: string[];
  title: string;
  body: string;
  /** The options exactly as the API sent them, `unsure` included when it exists. The screen adds none. */
  options: ClarificationOption[];
  /** Null when nothing recommends an option: then no option is marked. */
  recommendedOptionId: string | null;
  /** Why it is recommended. Null when there is no recommendation. */
  reason: string | null;
  status: "open" | "answered";
  answerOptionId: string | null;
};

export type TreatmentOption = {
  id: string;
  label: string;
  description: string;
  /** What it does, from a closed list on the server. `none` changes nothing. */
  operation: string;
};

/** A fix the system proposes. `id` is `<issue>:<column>`; `duplicates` has no column. */
export type Treatment = {
  id: string;
  issue: "nulls" | "outliers" | "duplicates" | "invalid_dates";
  columns: string[];
  title: string;
  impactSummary: string;
  affectedRows: number;
  options: TreatmentOption[];
  /** Always an option that changes no data. */
  recommendedOptionId: string;
  status: "pending" | "postponed" | "applied";
  appliedOptionId: string | null;
};

/** A first question to ask, built by the server from the roles of the columns. */
export type Suggestion = {
  id: string;
  label: string;
  /** A ready sentence the chat can send as a message. */
  question: string;
};

export type Understanding = {
  datasetId: string;
  /** The screen does not use it (R110). Kept so the type is the whole answer. */
  aiStatus: "not_needed" | "used" | "unavailable";
  llmCalls: number;
  columns: UnderstoodColumn[];
  clarifications: Clarification[];
  treatments: Treatment[];
  suggestions: Suggestion[];
  working: {
    /** Rows of the working copy, after the treatments applied. */
    rowCount: number;
    /** Same decisions, same hash. With none it is the dataset id. */
    hash: string;
    treatmentsApplied: number;
  };
};

/** One decision "Usar as recomendações e continuar" took, with the text of the option used. */
export type UsedItem = {
  id: string;
  kind: "column_role" | "date_format" | "treatment";
  label: string;
};

export type ChatApi = {
  /** Starts a conversation on the server. Called when the first file is sent. */
  createSession(): Promise<ChatResult<{ sessionId: string }>>;
  /** Discards the conversation and everything the server kept for it. */
  discardSession(sessionId: string): Promise<ChatResult<null>>;
  /** Sends the file. Fails locally, without sending, when it is over 50 MB or not CSV/XLSX. */
  uploadFile(sessionId: string, file: File): Promise<ChatResult<UploadOutcome>>;
  /** Answers "Qual aba eu leio?". */
  chooseSheet(sessionId: string, sheetName: string): Promise<ChatResult<SourceProfile>>;
  getProfile(sessionId: string): Promise<ChatResult<SourceProfile>>;
  /** Reads the file's columns and asks what the server cannot decide. Only the first call of a file may use the AI. */
  understand(sessionId: string): Promise<ChatResult<Understanding>>;
  /** Answers a question (answering again changes the answer). */
  answerClarification(sessionId: string, clarificationId: string, optionId: string): Promise<ChatResult<Understanding>>;
  /** "Usar as recomendações e continuar": one call, and the list of what was used. */
  applyRecommendations(sessionId: string): Promise<ChatResult<{ understanding: Understanding; used: UsedItem[] }>>;
  /** Applies an option to a treatment (applying another option replaces the one before). */
  applyTreatment(sessionId: string, treatmentId: string, optionId: string): Promise<ChatResult<Understanding>>;
  /** "Decidir depois": no data changes. */
  postponeTreatment(sessionId: string, treatmentId: string): Promise<ChatResult<Understanding>>;
  /** "Desfazer" and "Decidir agora": the treatment is pending again. */
  undoTreatment(sessionId: string, treatmentId: string): Promise<ChatResult<Understanding>>;
};

/**
 * The check done before sending: size first (the server also looks at the size before anything
 * else), then the extension. Returns the error to show, or `null` when the file may be sent.
 * The back end still decides: this only saves a useless upload.
 */
export function checkFileLocally(file: { name: string; size: number }): ChatError | null {
  if (file.size > MAX_FILE_BYTES) return { code: "too_large" };
  const name = file.name.toLowerCase();
  if (!ACCEPTED_EXTENSIONS.some((extension) => name.endsWith(extension))) return { code: "bad_format" };
  return null;
}

/** How a column is named in "Ver como li o arquivo", in plain words. */
export const COLUMN_TYPE_LABEL: Record<ColumnType, string> = {
  integer: "Número",
  decimal: "Número",
  text: "Texto",
  category: "Categoria",
  date: "Data",
  datetime: "Data e hora",
  boolean: "Sim ou não",
  identifier: "Código",
  unknown: "Não identificado",
};
