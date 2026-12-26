"use client";

import { useSyncExternalStore } from "react";

import { getStoredAuth, subscribeAuth, type StoredAuth } from "./storage";

/** The stored login, or null when nobody is logged in (and always null on the server). */
export function useAuth(): StoredAuth | null {
  return useSyncExternalStore(subscribeAuth, getStoredAuth, () => null);
}
