import {
  checkFileLocally,
  type ChatApi,
  type ChatErrorCode,
  type ChatResult,
  type SheetOption,
  type SourceProfile,
  type UploadOutcome,
} from "./chat";

/**
 * A stand-in for the chat API, for stories and tests only: the answers are fixed, the delay is
 * adjustable, nothing goes over the network. It must not be imported by anything the real app
 * renders, because its data is invented (the app never shows made-up data).
 */

/** What a small sales spreadsheet looks like after the profile. Invented, for stories. */
export const FAKE_PROFILE: SourceProfile = {
  sourceName: "vendas_sinteticas.xlsx",
  sourceType: "xlsx",
  sheetName: "vendas",
  rowCount: 1200,
  columnCount: 6,
  summary: "Vendas de 1.200 pedidos, com data, região, produto, quantidade, receita e vendedor.",
  columns: [
    { name: "data_pedido", displayName: "data_pedido", type: "date", nullCount: 0, nullRatio: 0, uniqueCount: 365, readAsNumberFromText: false },
    { name: "regiao", displayName: "regiao", type: "category", nullCount: 0, nullRatio: 0, uniqueCount: 5, readAsNumberFromText: false },
    { name: "produto", displayName: "produto", type: "category", nullCount: 0, nullRatio: 0, uniqueCount: 12, readAsNumberFromText: false },
    { name: "quantidade", displayName: "quantidade", type: "integer", nullCount: 3, nullRatio: 0.0025, uniqueCount: 40, readAsNumberFromText: false },
    { name: "receita", displayName: "receita", type: "decimal", nullCount: 18, nullRatio: 0.015, uniqueCount: 1100, readAsNumberFromText: true },
    { name: "vendedor", displayName: "vendedor", type: "text", nullCount: 0, nullRatio: 0, uniqueCount: 24, readAsNumberFromText: false },
  ],
};

/** An Excel file with three sheets; the fullest one is the recommended one. */
export const FAKE_SHEETS: SheetOption[] = [
  { name: "vendas", rowCount: 1200, columnCount: 6, recommended: true },
  { name: "metas", rowCount: 12, columnCount: 3, recommended: false },
  { name: "regioes", rowCount: 5, columnCount: 2, recommended: false },
];

type FakeCall = "createSession" | "discardSession" | "uploadFile" | "chooseSheet" | "getProfile";

export type FakeChatOptions = {
  /** Time every call takes, in milliseconds. `Infinity` never answers (the "Lendo o arquivo…" story). Default 400. */
  delayMs?: number;
  /** When set, `uploadFile` answers `needs_sheet` with these sheets instead of reading the file. */
  sheets?: SheetOption[];
  /** The profile returned after reading. The file's name replaces `sourceName`. */
  profile?: SourceProfile;
  /** Makes a call fail with this code (the file check before sending still runs first). */
  failures?: Partial<Record<FakeCall, ChatErrorCode>>;
};

export function createFakeChatApi(options: FakeChatOptions = {}): ChatApi {
  const { delayMs = 400, sheets, profile = FAKE_PROFILE, failures = {} } = options;
  let created = 0;

  async function answer<T>(call: FakeCall, data: () => T): Promise<ChatResult<T>> {
    if (Number.isFinite(delayMs)) await new Promise((resolve) => setTimeout(resolve, delayMs));
    else await new Promise<never>(() => {});
    const code = failures[call];
    return code ? { ok: false, error: { code } } : { ok: true, data: data() };
  }

  return {
    createSession: () => answer("createSession", () => ({ sessionId: `sessao-falsa-${++created}` })),
    discardSession: () => answer("discardSession", () => null),
    async uploadFile(_sessionId, file) {
      const problem = checkFileLocally(file);
      if (problem) return { ok: false, error: problem };
      return answer<UploadOutcome>("uploadFile", () =>
        sheets ? { status: "needs_sheet", sheets } : { status: "ready", profile: { ...profile, sourceName: file.name } },
      );
    },
    chooseSheet: (_sessionId, sheetName) =>
      answer("chooseSheet", () => {
        const sheet = sheets?.find((candidate) => candidate.name === sheetName);
        return { ...profile, sheetName, rowCount: sheet?.rowCount ?? profile.rowCount, columnCount: sheet?.columnCount ?? profile.columnCount };
      }),
    getProfile: () => answer("getProfile", () => profile),
  };
}
