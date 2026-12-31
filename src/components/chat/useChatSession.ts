"use client";

import { useCallback, useEffect, useReducer, useRef } from "react";

import {
  checkFileLocally,
  type ChatApi,
  type ChatError,
  type ChatResult,
  type SheetOption,
  type SourceProfile,
  type Understanding,
  type UsedItem,
} from "@/lib/api/chat";

/** A file that was read, with what the profile says about it. */
export type ChatSource = { fileName: string; profile: SourceProfile };

/** What "Tentar de novo" repeats. `null`: there is nothing to repeat (a file problem, or the conversation was lost). */
export type Retry = { kind: "upload"; file: File } | { kind: "sheet"; sheetName: string } | null;

/** What "Tentar de novo" repeats under a decision. Only that action, and nothing else. */
export type DecisionRetry =
  | { kind: "answer"; id: string; optionId: string }
  | { kind: "apply"; id: string; optionId: string }
  | { kind: "postpone"; id: string }
  | { kind: "undo"; id: string }
  | { kind: "recommendations" };

/**
 * What the screen knows about the understanding of the current source (slice 2). `data` is the last
 * `Understanding` the API answered and the screen draws nothing that is not in it; the rest is what the person
 * is doing right now: which decisions are open to change, whether a call is on its way, and what failed.
 */
export type UnderstandingView =
  | { status: "loading" }
  | { status: "failed"; error: ChatError }
  | {
      status: "ready";
      data: Understanding;
      /** What "Usar as recomendações e continuar" used, for the "Usei: …" line. `null` once something else is decided. */
      used: UsedItem[] | null;
      /** Ids of the decisions opened with "Mudar". Only in the front: the API does not know them. */
      reopened: string[];
      /** A call is on its way: nothing else can be decided until it answers (R101). */
      busy: boolean;
      error: ChatError | null;
      retry: DecisionRetry | null;
    };

/**
 * Everything the chat screen knows. `sessionId` is the conversation on the server (it exists from the
 * first file on); `source` is the file in use, kept while another one is being tried, because the server
 * keeps the old one when the new one fails.
 */
export type ChatState = {
  sessionId: string | null;
  source: ChatSource | null;
  /** Of `source`. `null` (or missing) until the profile is there; a new profile starts it over. */
  understanding?: UnderstandingView | null;
} & (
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
  | { type: "understanding_loading" }
  | { type: "understanding_loaded"; data: Understanding }
  | { type: "understanding_failed"; error: ChatError }
  | { type: "decision_started" }
  | { type: "decision_done"; data: Understanding; ids: string[]; used: UsedItem[] | null }
  | { type: "decision_failed"; error: ChatError; retry: DecisionRetry }
  | { type: "reopen"; ids: string[] }
  | { type: "reset" };

/** Changes the understanding only when it is ready (a late answer to a thrown-away request does nothing). */
function onReady(state: ChatState, change: (view: Extract<UnderstandingView, { status: "ready" }>) => UnderstandingView): ChatState {
  return state.understanding?.status === "ready" ? { ...state, understanding: change(state.understanding) } : state;
}

/** The transitions of the conversation. Pure: no calls, no time. */
export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  const base = { sessionId: state.sessionId, source: state.source, understanding: state.understanding };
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
      // Backing out of the replacement keeps the source, and what was decided about it.
      return state.status === "replacing" ? { sessionId: state.sessionId, status: "ready", source: state.source, understanding: state.understanding } : state;
    case "failed": {
      // The server forgot the conversation (it restarted): nothing there is ours anymore.
      const lost = action.error.code === "session_not_found";
      return {
        sessionId: lost ? null : state.sessionId,
        source: lost ? null : state.source,
        understanding: lost ? null : state.understanding,
        status: "error",
        error: action.error,
        fileName: action.fileName,
        retry: lost ? null : action.retry,
      };
    }
    case "understanding_loading":
      return { ...state, understanding: { status: "loading" } };
    case "understanding_loaded":
      return { ...state, understanding: { status: "ready", data: action.data, used: null, reopened: [], busy: false, error: null, retry: null } };
    case "understanding_failed":
      return { ...state, understanding: { status: "failed", error: action.error } };
    case "decision_started":
      return onReady(state, (view) => ({ ...view, busy: true, error: null, retry: null }));
    case "decision_done":
      return onReady(state, (view) => ({
        status: "ready",
        data: action.data,
        used: action.used,
        reopened: view.reopened.filter((id) => !action.ids.includes(id)),
        busy: false,
        error: null,
        retry: null,
      }));
    case "decision_failed":
      return onReady(state, (view) => ({ ...view, busy: false, error: action.error, retry: action.retry }));
    case "reopen":
      return onReady(state, (view) => ({ ...view, reopened: [...new Set([...view.reopened, ...action.ids])] }));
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
 * - Once the profile is there, the understanding is asked for by itself, once per file (R96), and the decisions
 *   it brings are taken one call at a time (R101). Every number and text comes from the last answer of the API.
 */
export function useChatSession(api: ChatApi, initial: ChatState = INITIAL_CHAT_STATE) {
  const [state, dispatch] = useReducer(chatReducer, initial);
  // Bumped by `reset`: an answer that arrives after it belongs to a conversation that no longer exists.
  const generation = useRef(0);
  // The source the understanding was last asked for, so a re-render (or a second effect run) never asks twice.
  const asked = useRef<ChatSource | null>(null);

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

  const understand = useCallback(
    async (sessionId: string) => {
      const mine = generation.current;
      dispatch({ type: "understanding_loading" });
      const result = await api.understand(sessionId);
      if (mine !== generation.current) return;
      if (result.ok) dispatch({ type: "understanding_loaded", data: result.data });
      else if (result.error.code === "session_not_found") dispatch({ type: "failed", error: result.error, fileName: null, retry: null });
      else dispatch({ type: "understanding_failed", error: result.error });
    },
    [api],
  );

  // The profile is there and nothing was asked for it yet: ask, once.
  useEffect(() => {
    if (state.status !== "ready" || state.understanding != null || state.sessionId === null) return;
    if (asked.current === state.source) return;
    asked.current = state.source;
    void understand(state.sessionId);
  }, [state.status, state.understanding, state.sessionId, state.source, understand]);

  /** "Tentar de novo" when the understanding itself did not load. */
  const retryUnderstanding = useCallback(() => {
    if (state.sessionId && state.understanding?.status === "failed") void understand(state.sessionId);
  }, [state.sessionId, state.understanding, understand]);

  /** One decision, one call. The answer replaces the whole understanding (R101, R106). */
  const decide = useCallback(
    async (action: DecisionRetry) => {
      const view = state.understanding;
      // Also after a replacement that failed: the server kept the old file, so what was decided about it still stands.
      const open = state.status === "ready" || (state.status === "error" && state.source !== null);
      if (!open || !state.sessionId || view?.status !== "ready" || view.busy) return;
      const mine = generation.current;
      const sessionId = state.sessionId;
      dispatch({ type: "decision_started" });

      let result: ChatResult<{ data: Understanding; ids: string[]; used: UsedItem[] | null }>;
      const only = (id: string) => (r: ChatResult<Understanding>): typeof result =>
        r.ok ? { ok: true, data: { data: r.data, ids: [id], used: null } } : r;
      switch (action.kind) {
        case "answer":
          result = only(action.id)(await api.answerClarification(sessionId, action.id, action.optionId));
          break;
        case "apply":
          result = only(action.id)(await api.applyTreatment(sessionId, action.id, action.optionId));
          break;
        case "postpone":
          result = only(action.id)(await api.postponeTreatment(sessionId, action.id));
          break;
        case "undo":
          result = only(action.id)(await api.undoTreatment(sessionId, action.id));
          break;
        case "recommendations": {
          const used = await api.applyRecommendations(sessionId);
          result = used.ok
            ? { ok: true, data: { data: used.data.understanding, ids: used.data.used.map((item) => item.id), used: used.data.used } }
            : used;
          break;
        }
      }
      if (mine !== generation.current) return;
      if (result.ok) dispatch({ type: "decision_done", ...result.data });
      else if (result.error.code === "session_not_found") dispatch({ type: "failed", error: result.error, fileName: null, retry: null });
      else dispatch({ type: "decision_failed", error: result.error, retry: action });
    },
    [api, state],
  );

  const answerClarification = useCallback((id: string, optionId: string) => void decide({ kind: "answer", id, optionId }), [decide]);
  const applyTreatment = useCallback((id: string, optionId: string) => void decide({ kind: "apply", id, optionId }), [decide]);
  const postponeTreatment = useCallback((id: string) => void decide({ kind: "postpone", id }), [decide]);
  const undoTreatment = useCallback((id: string) => void decide({ kind: "undo", id }), [decide]);
  const applyRecommendations = useCallback(() => void decide({ kind: "recommendations" }), [decide]);
  /** "Tentar de novo" under a decision: repeats only the action that failed. */
  const retryDecision = useCallback(() => {
    const view = state.understanding;
    if (view?.status === "ready" && view.retry) void decide(view.retry);
  }, [state.understanding, decide]);
  /** "Mudar": opens decisions already taken, each with its current choice marked. Local: no call. */
  const reopen = useCallback((ids: string[]) => dispatch({ type: "reopen", ids }), []);

  return {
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
  };
}
