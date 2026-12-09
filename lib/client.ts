import type { Key } from "./copy";
import { en } from "./copy";
export class ApiError extends Error {
  constructor(readonly key: Key) {
    super(key);
  }
}
export async function api<T>(path: string, data?: unknown): Promise<T> {
  if (!navigator.onLine) throw new ApiError("offline");
  try {
    const res = await fetch("/api/" + path, {
      method: data === undefined ? "GET" : "POST",
      cache: "no-store",
      credentials: "same-origin",
      headers: data === undefined ? {} : { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(20000),
    });
    const payload = await res.json();
    if (!res.ok)
      throw new ApiError(
        Object.hasOwn(en, payload.error) ? payload.error : "unavailable",
      );
    return payload;
  } catch (e) {
    throw e instanceof ApiError ? e : new ApiError("unavailable");
  }
}
export function errorKey(e: unknown): Key {
  return e instanceof ApiError ? e.key : "unavailable";
}
