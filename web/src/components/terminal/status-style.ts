import type { CheckStatus } from "@/types/coin";

export const STATUS_TEXT: Record<CheckStatus, string> = { ok: "text-ok", warn: "text-warn", bad: "text-bad", unknown: "text-muted" };
export const STATUS_FILL: Record<CheckStatus, string> = { ok: "bg-ok", warn: "bg-warn", bad: "bg-bad", unknown: "bg-edge" };
