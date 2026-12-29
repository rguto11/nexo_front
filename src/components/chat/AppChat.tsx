"use client";

import { useCallback } from "react";

import { createChatApi, discardSessionOnLeave } from "@/lib/api/chatClient";
import { useAuth } from "@/lib/auth/useAuth";
import { ChatScreen } from "./ChatScreen";

// One client for the whole app; it asks the stored login for the token on every call.
const chatApi = createChatApi();

/**
 * The chat of the real app: the screen wired to the server. It is a client component of its own because the
 * page is a server component, and a function (the one that discards the conversation) cannot be passed down from it.
 */
export function AppChat() {
  const token = useAuth()?.token;
  // On logout the stored login is gone before the screen unmounts, so the token of this render is handed over.
  const onLeave = useCallback((sessionId: string) => discardSessionOnLeave(sessionId, token), [token]);
  return <ChatScreen api={chatApi} onLeave={onLeave} />;
}
