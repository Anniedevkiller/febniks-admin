import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Safely parse JSON from a fetch Response without throwing "Unexpected end of JSON input"
 * if the server returns an empty body or non-JSON error page.
 */
export async function parseResponseJson<T = Record<string, unknown>>(
  res: Response
): Promise<T & { error?: string }> {
  const text = await res.text();
  if (!text || !text.trim()) {
    if (!res.ok) {
      throw new Error(`Request failed with status ${res.status} (empty server response)`);
    }
    return {} as T & { error?: string };
  }

  try {
    return JSON.parse(text) as T & { error?: string };
  } catch {
    throw new Error(
      `Server returned invalid response (HTTP ${res.status}). Check server environment variables and logs.`
    );
  }
}
