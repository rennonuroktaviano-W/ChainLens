import "server-only";

/** `status` kosong kalau servernya tidak membalas sama sekali. */
export type JsonResult = { ok: true; data: unknown } | { ok: false; status: number | null; data: unknown };

const RETRY_DELAY_MS = 600;

async function request(url: string, init: RequestInit, timeoutMs: number): Promise<JsonResult> {
  try {
    const response = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
    const data: unknown = await response.json().catch(() => null);
    return response.ok ? { ok: true, data } : { ok: false, status: response.status, data };
  } catch {
    return { ok: false, status: null, data: null };
  }
}

/** Mengambil JSON dari layanan luar. Dicoba sekali lagi kalau layanannya sedang sibuk atau error. */
export async function fetchJson(url: string, init: RequestInit = {}, timeoutMs = 12_000): Promise<JsonResult> {
  const first = await request(url, init, timeoutMs);
  if (first.ok || first.status === null || (first.status !== 429 && first.status < 500)) return first;
  await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
  return request(url, init, timeoutMs);
}
