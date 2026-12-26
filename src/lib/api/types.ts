import type { components } from "./schema";

/** The two roles the back end knows. It decides the role; the front end only reads it. */
export type Role = components["schemas"]["MeResponse"]["role"];

/** The body of every error the API raises on purpose (`message` is already in Portuguese). */
export type ApiError = components["schemas"]["ApiError"];

/** Where each role lands after login. */
export function homeFor(role: Role): "/app" | "/admin" {
  return role === "admin" ? "/admin" : "/app";
}
