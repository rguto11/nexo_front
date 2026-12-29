import type { Role } from "@/lib/api/types";

/**
 * The login token of the development phase, kept for the life of the tab.
 *
 * `sessionStorage` (not `localStorage`) so that closing the tab ends the access.
 * It is a stand-in: the real login (F1) replaces it with an httpOnly cookie.
 */
export type StoredAuth = { token: string; role: Role };

const STORAGE_KEY = "nexo.auth";

const listeners = new Set<() => void>();

// `useSyncExternalStore` needs the same object back while nothing changed,
// otherwise React loops. The parsed value is cached by the raw string.
let cachedRaw: string | null = null;
let cachedAuth: StoredAuth | null = null;

function parse(raw: string | null): StoredAuth | null {
  if (raw === null) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const { token, role } = value as Record<string, unknown>;
    if (typeof token !== "string" || (role !== "user" && role !== "admin")) return null;
    return { token, role };
  } catch {
    return null;
  }
}

function readRaw(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getStoredAuth(): StoredAuth | null {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedAuth = parse(raw);
  }
  return cachedAuth;
}

export function setStoredAuth(auth: StoredAuth): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  } catch {
    // Storage blocked: the user simply has to log in again on the next page.
  }
  listeners.forEach((listener) => listener());
}

export function clearStoredAuth(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeAuth(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const EXPIRED_KEY = "nexo.expired";

/** The server said the token is no longer valid: the login screen explains it once, then forgets. */
export function markSignedOut(): void {
  try {
    sessionStorage.setItem(EXPIRED_KEY, "1");
  } catch {
    // Without storage the person just sees the normal login.
  }
}

/**
 * The server refused the token (401): remember why, then drop the login. The gate then sends the person
 * to /login, which says "Por segurança, você saiu". The one place that does it, for every screen.
 */
export function expireLogin(): void {
  markSignedOut();
  clearStoredAuth();
}

/** True from `markSignedOut` until `clearSignedOut`. */
export function peekSignedOut(): boolean {
  try {
    return sessionStorage.getItem(EXPIRED_KEY) === "1";
  } catch {
    return false;
  }
}

/** The login screen already said it: forget the mark. */
export function clearSignedOut(): void {
  try {
    sessionStorage.removeItem(EXPIRED_KEY);
  } catch {
    // Nothing to clear.
  }
  listeners.forEach((listener) => listener());
}