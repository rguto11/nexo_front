"use client";

import { useCallback, useReducer, useRef } from "react";

import { checkFileLocally, type ChatApi, type ChatError, type SheetOption, type SourceProfile } from "@/lib/api/chat";

/** A file that was read, with what the profile says about it. */
export type ChatSource = { fileName: string; profile: SourceProfile };

/** What "Tentar de novo" repeats. `null`: there is nothing to repeat (a file problem, or the conversation was lost). */
export type Retry = { kind: "upload"; file: File } | { kind: "sheet"; sheetName: string } | null;

/**
 * Everything the chat screen knows. `sessionId` is the conversation on the server (it exists from the
 * first file on); `source` is the file in use, kept while another one is being tried, because the server
 * keeps the old one when the new one fails.
 */
export type ChatState = { sessionId: string | null; source: ChatSource | null } & (
  | { status: "idle" }
  | { status: "uploading"; fileName: string }
  | { status: "needs_sheet"; fileName: string; sheets: SheetOption[] }
  | { status: "ready"; source: ChatSource }
  | { status: "replacing"; source: ChatSource; incoming: File }
  | { status: "error"; error: ChatError; fileName: string | null; retry: Retry }
);

export const INITIAL_CHAT_STATE: ChatState = { sessionId: null, source: null, status: "idle" };

export type ChatAction =
  | { type: "session"; sessionId: string }
  | { type: "uploading"; fileName: string }
  | { type: "needs_sheet"; fileName: string; sheets: SheetOption[] }
  | { type: "ready"; source: ChatSource }
  | { type: "ask_replace"; incoming: File }
  | { type: "cancel_replace" }
  | { type: "failed"; error: ChatError; fileName: string | null; retry: Retry }
  | { type: "reset" };

/** The transitions of the conversation. Pure: no calls, no time. */
export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  const base = { sessionId: state.sessionId, source: state.source };
  switch (action.type) {
    case "session":
      return { ...state, sessionId: action.sessionId };
    case "uploading":
      return { ...base, status: "uploading", fileName: action.fileName };
    case "needs_sheet":
      return { ...base, status: "needs_sheet", fileName: action.fileName, sheets: action.sheets };
    case "ready":
      return { sessionId: state.sessionId, status: "ready", source: action.source };
    case "ask_replace":
      // Only a conversation that already has a file asks; the others just read the new one.
      return state.source ? { ...base, source: state.source, status: "replacing", incoming: action.incoming } : state;
    case "cancel_replace":
      return state.status === "replacing" ? { sessionId: state.sessionId, status: "ready", source: state.source } : state;
    case "failed": {
      // The server forgot the conversation (it restarted): nothing there is ours anymore.
      const lost = action.error.code === "session_not_found";
      return {
        sessionId: lost ? null : state.sessionId,
        source: lost ? null : state.source,
        status: "error",
        error: action.error,
        fileName: action.fileName,
        retry: lost ? null : action.retry,
      };
    }
    case "reset":
      return INITIAL_CHAT_STATE;
  }
}

/**
 * The conversation of the first slice: send a file, pick the sheet when there are several, see the profile.
 * Talks to the server only through `api`, so stories can hand in a fake one.
 *
 * - A second file while one is being read is ignored (R58).
 * - A file dropped on a conversation that already has one asks first (`replacing`).
 * - A file over 50 MB or not CSV/XLSX fails before anything is sent, and does not even open a conversation
 *   or ask to replace the source.
 */
export function useChatSession(api: ChatApi, initial: ChatState = INITIAL_CHAT_STATE) {
  const [state, dispatch] = useReducer(chatReducer, initial);
  // Bumped by `reset`: an answer that arrives after it belongs to a conversation that no longer exists.
  const generation = useRef(0);

  const upload = useCallback(
    async (file: File, knownSessionId: string | null) => {
      const mine = generation.current;
      const retry: Retry = { kind: "upload", file };
      dispatch({ type: "uploading", fileName: file.name });

      let sessionId = knownSessionId;
      if (sessionId === null) {
        const created = await api.createSession();
        if (mine !== generation.current) return;
        if (!created.ok) {
          dispatch({ type: "failed", error: created.error, fileName: file.name, retry });
          return;
        }
        sessionId = created.data.sessionId;
        dispatch({ type: "session", sessionId });
      }

      const sent = await api.uploadFile(sessionId, file);
      if (mine !== generation.current) return;
      if (!sent.ok) {
        dispatch({ type: "failed", error: sent.error, fileName: file.name, retry });
      } else if (sent.data.status === "ready") {
        dispatch({ type: "ready", source: { fileName: file.name, profile: sent.data.profile } });
      } else {
        dispatch({ type: "needs_sheet", fileName: file.name, sheets: sent.data.sheets });
      }
    },
    [api],
  );

  const pickSheet = useCallback(
    async (sessionId: string, fileName: string, sheetName: string) => {
      const mine = generation.current;
      dispatch({ type: "uploading", fileName });
      const chosen = await api.chooseSheet(sessionId, sheetName);
      if (mine !== generation.current) return;
      if (chosen.ok) dispatch({ type: "ready", source: { fileName, profile: chosen.data } });
      else dispatch({ type: "failed", error: chosen.error, fileName, retry: { kind: "sheet", sheetName } });
    },
    [api],
  );

  /** A file arrived (dropped, chosen or attached). */
  const sendFile = useCallback(
    (file: File) => {
      if (state.status === "uploading") return;
      // Checked as soon as it arrives, so a 62 MB file does not even ask "Trocar a fonte?".
      const problem = checkFileLocally(file);
      if (problem) {
        dispatch({ type: "failed", error: problem, fileName: file.name, retry: null });
        return;
      }
      if (state.status === "ready" || state.status === "replacing") {
        dispatch({ type: "ask_replace", incoming: file });
        return;
      }
      void upload(file, state.sessionId);
    },
    [state, upload],
  );

  const confirmReplace = useCallback(() => {
    if (state.status === "replacing") void upload(state.incoming, state.sessionId);
  }, [state, upload]);

  const cancelReplace = useCallback(() => dispatch({ type: "cancel_replace" }), []);

  const chooseSheet = useCallback(
    (sheetName: string) => {
      if (state.status === "needs_sheet" && state.sessionId) void pickSheet(state.sessionId, state.fileName, sheetName);
    },
    [state, pickSheet],
  );

  /** "Tentar de novo": repeats what failed, when it makes sense to. */
  const retry = useCallback(() => {
    if (state.status !== "error" || state.retry === null) return;
    if (state.retry.kind === "upload") void upload(state.retry.file, state.sessionId);
    else if (state.sessionId && state.fileName) void pickSheet(state.sessionId, state.fileName, state.retry.sheetName);
  }, [state, upload, pickSheet]);

  /** "Nova conversa": discards the conversation on the server (a failure there is not shown) and starts over. */
  const reset = useCallback(() => {
    generation.current += 1;
    if (state.sessionId) void api.discardSession(state.sessionId);
    dispatch({ type: "reset" });
  }, [api, state.sessionId]);

  return { state, sendFile, confirmReplace, cancelReplace, chooseSheet, retry, reset };
}
