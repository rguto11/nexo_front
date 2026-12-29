import type { Client } from "openapi-fetch";

import { expireLogin, getStoredAuth } from "@/lib/auth/storage";
import {
  checkFileLocally,
  type ChatApi,
  type ChatError,
  type ChatErrorCode,
  type ChatResult,
  type ColumnType,
  type SourceProfile,
  type UploadOutcome,
} from "./chat";
import { API_URL, api } from "./client";
import type { components, paths } from "./schema";

type ProfileBody = components["schemas"]["ProfileResponse"];
type UploadBody = components["schemas"]["UploadResponse"];

/** The codes of the API that the screen treats on their own. Every other code arrives as `unexpected`. */
const KNOWN_CODES: readonly ChatErrorCode[] = ["too_large", "bad_format", "empty", "unreadable", "session_not_found", "unauthorized"];

/**
 * The one place that turns what the server answered (a status and an `ApiError` body) into the screen's
 * closed set of errors. A body that is not an `ApiError` (a proxy page, a validation error) becomes `unexpected`.
 */
export function errorFromResponse(status: number, body: unknown): ChatError {
  const { code, message } = (typeof body === "object" && body !== null ? body : {}) as { code?: unknown; message?: unknown };
  const text = typeof message === "string" ? message : undefined;
  const known = KNOWN_CODES.find((candidate) => candidate === code);
  if (known) return { code: known, message: text };
  if (status === 401) return { code: "unauthorized", message: text };
  if (status === 413) return { code: "too_large", message: text }; // a proxy in front of the API can say it too
  return { code: "unexpected", message: text };
}

const COLUMN_TYPES: readonly ColumnType[] = ["integer", "decimal", "text", "category", "date", "datetime", "boolean", "identifier", "unknown"];

export function profileFromBody(body: ProfileBody): SourceProfile {
  return {
    sourceName: body.source_name,
    sourceType: body.source_type,
    sheetName: body.sheet_name,
    rowCount: body.row_count,
    columnCount: body.column_count,
    summary: body.summary,
    columns: body.columns.map((column) => ({
      name: column.name,
      displayName: column.display_name,
      // A type this version does not know is shown as "Não identificado" instead of breaking the screen.
      type: COLUMN_TYPES.find((candidate) => candidate === column.inferred_type) ?? "unknown",
      nullCount: column.null_count,
      nullRatio: column.null_ratio,
      uniqueCount: column.unique_count,
      readAsNumberFromText: column.read_as_number_from_text ?? false,
    })),
  };
}

/** `ready` carries the profile, `needs_sheet` the sheets. Anything else is a contract mismatch, so `null`. */
export function uploadFromBody(body: UploadBody): UploadOutcome | null {
  if (body.status === "ready" && body.profile) return { status: "ready", profile: profileFromBody(body.profile) };
  if (body.status === "needs_sheet") {
    return {
      status: "needs_sheet",
      sheets: (body.sheets ?? []).map((sheet) => ({
        name: sheet.name,
        rowCount: sheet.row_count,
        columnCount: sheet.column_count,
        recommended: sheet.looks_like_data,
      })),
    };
  }
  return null;
}

type Answer<T> = { data?: T; error?: unknown; response: Response };

/**
 * Runs one call and turns every outcome into a `ChatResult`:
 * - the network failed (server down, no connection, blocked) → `unreachable`;
 * - 401 → the login is dropped, through the same function the role gate uses, and `unauthorized`;
 * - another failure status → `errorFromResponse`;
 * - success → `read` of the body (`undefined` from `read` means the body is not what the contract promised;
 *   `null` is a valid value, the answer of a discard).
 */
async function call<T, R>(run: () => Promise<Answer<T>>, read: (data: T) => R | undefined): Promise<ChatResult<R>> {
  let answer: Answer<T>;
  try {
    answer = await run();
  } catch {
    return { ok: false, error: { code: "unreachable" } };
  }
  const { data, error, response } = answer;
  if (response.status === 401) {
    expireLogin();
    return { ok: false, error: errorFromResponse(401, error) };
  }
  if (!response.ok) return { ok: false, error: errorFromResponse(response.status, error) };
  const value = read(data as T);
  return value === undefined ? { ok: false, error: { code: "unexpected" } } : { ok: true, data: value };
}

/** The chat API over HTTP. `client` is injectable for tests; the app uses the shared one (it already sends the token). */
export function createChatApi(client: Client<paths> = api): ChatApi {
  return {
    createSession: () => call(() => client.POST("/api/sessions"), (body) => ({ sessionId: body.session_id })),

    discardSession: (sessionId) =>
      call(
        () => client.DELETE("/api/sessions/{session_id}", { params: { path: { session_id: sessionId } } }),
        () => null,
      ),

    async uploadFile(sessionId, file) {
      // The same check the screen does: a 62 MB file never leaves the browser.
      const problem = checkFileLocally(file);
      if (problem) return { ok: false, error: problem };
      const form = new FormData();
      form.append("file", file, file.name);
      return call(
        () =>
          client.POST("/api/sessions/{session_id}/file", {
            params: { path: { session_id: sessionId } },
            // The schema types the file as a string; what goes out is the FormData below. The browser
            // sets Content-Type with the multipart boundary, so it must not be set here.
            body: { file: "" },
            bodySerializer: () => form,
          }),
        (body) => uploadFromBody(body) ?? undefined,
      );
    },

    chooseSheet: (sessionId, sheetName) =>
      call(
        () => client.POST("/api/sessions/{session_id}/sheet", { params: { path: { session_id: sessionId } }, body: { sheet_name: sheetName } }),
        (body) => (body.status === "ready" && body.profile ? profileFromBody(body.profile) : undefined),
      ),

    getProfile: (sessionId) =>
      call(() => client.GET("/api/sessions/{session_id}/profile", { params: { path: { session_id: sessionId } } }), profileFromBody),
  };
}

/**
 * Discards the conversation when the page is closing. `keepalive` lets the request finish after the page is gone;
 * the answer is not awaited and a failure is not shown. If it never arrives, the conversation stays in the
 * server's memory until the server restarts: the back end has no expiry for idle sessions yet.
 */
export function discardSessionOnLeave(sessionId: string, token?: string): void {
  // On logout the stored login is already gone when the screen unmounts, so the caller can hand the token it had.
  const bearer = token ?? getStoredAuth()?.token;
  try {
    void fetch(`${API_URL}/api/sessions/${encodeURIComponent(sessionId)}`, {
      method: "DELETE",
      keepalive: true,
      headers: bearer ? { Authorization: `Bearer ${bearer}` } : {},
    }).catch(() => {});
  } catch {
    // Nothing to do here: the person is leaving, and no error may be shown.
  }
}
