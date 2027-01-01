export type ApiErrorKind = "not-configured" | "network" | "http" | "invalid-json";

export type QueryParams = Record<string, string | number | boolean | undefined>;
