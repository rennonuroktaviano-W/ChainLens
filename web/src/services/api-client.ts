import { env } from "@/lib/env";
import type { ApiErrorKind, QueryParams } from "@/types/api";
import { buildUrl } from "@/utils/build-url";

export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Mengambil JSON dari API ChainLens.
 * Hasilnya `unknown`, jadi pemanggil wajib memvalidasi bentuk datanya.
 */
export async function getJson(
  path: string,
  options: { query?: QueryParams; signal?: AbortSignal } = {},
): Promise<unknown> {
  if (!env.apiBaseUrl) {
    throw new ApiError("not-configured", "NEXT_PUBLIC_API_BASE_URL belum diisi.");
  }

  const url = buildUrl(env.apiBaseUrl, path, options.query);
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: options.signal,
    });
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new ApiError("network", "Tidak bisa terhubung ke API.");
  }

  if (!response.ok) {
    throw new ApiError("http", `API membalas status ${response.status}.`, response.status);
  }

  try {
    return await response.json();
  } catch {
    throw new ApiError("invalid-json", "Balasan API bukan JSON yang valid.");
  }
}
