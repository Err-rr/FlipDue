/** Telegram updates are a few KB; anything far bigger isn't from Telegram. */
export const MAX_BODY_BYTES = 64 * 1024;

/** Read a JSON body, refusing oversized or malformed ones (returns null). */
export async function readJsonLimited<T>(request: Request, maxBytes = MAX_BODY_BYTES): Promise<T | null> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > maxBytes) return null;
  const text = await request.text();
  if (new TextEncoder().encode(text).length > maxBytes) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}
