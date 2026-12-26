import createClient from "openapi-fetch";

import { getStoredAuth } from "@/lib/auth/storage";
import type { paths } from "./schema";

/** Address of the back end (the FastAPI server). */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

/**
 * Typed client for the API: paths, parameters and answers come from the types
 * generated out of the back end's OpenAPI contract (`npm run gen:types`).
 */
export const api = createClient<paths>({ baseUrl: API_URL });

// Every call carries the login token, when there is one.
api.use({
  onRequest({ request }) {
    const auth = getStoredAuth();
    if (auth) request.headers.set("Authorization", `Bearer ${auth.token}`);
    return request;
  },
});
