const URL = "wss://pumpportal.fun/api/data";
const MIN_RETRY_MS = 2_000;
const MAX_RETRY_MS = 60_000;
/** Koin baru masuk tiap beberapa detik. Kalau sepi selama ini, sambungannya dianggap mati. */
const SILENCE_MS = 120_000;
const ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const MAX_TEXT = 60;

export type Launch = { address: string; name: string; ticker: string; source: string };

const text = (value: unknown) => (typeof value === "string" ? value.trim().slice(0, MAX_TEXT) : "");

function readLaunch(data: unknown): Launch | null {
  if (typeof data !== "string") return null;
  try {
    const event = JSON.parse(data) as Record<string, unknown>;
    if (event.txType !== "create" || typeof event.mint !== "string" || !ADDRESS.test(event.mint)) return null;
    const source = event.pool === "pump" ? "pump.fun" : text(event.pool);
    return { address: event.mint, name: text(event.name) || "Tanpa nama", ticker: text(event.symbol) || "?", source };
  } catch {
    return null;
  }
}

/** Siaran langsung koin yang baru rilis. Kalau terputus, menyambung lagi sendiri. */
export function openLaunchStream(onLaunch: (launch: Launch) => void, onStatus: (connected: boolean) => void) {
  let retryMs = MIN_RETRY_MS;

  const connect = () => {
    const socket = new WebSocket(URL);
    let silence: NodeJS.Timeout;
    const watchSilence = () => {
      clearTimeout(silence);
      silence = setTimeout(() => socket.close(), SILENCE_MS);
    };
    watchSilence();
    socket.onopen = () => {
      onStatus(true);
      socket.send(JSON.stringify({ method: "subscribeNewToken" }));
    };
    socket.onmessage = ({ data }) => {
      watchSilence();
      const launch = readLaunch(data);
      if (!launch) return;
      retryMs = MIN_RETRY_MS;
      onLaunch(launch);
    };
    socket.onclose = () => {
      clearTimeout(silence);
      onStatus(false);
      setTimeout(connect, retryMs);
      retryMs = Math.min(MAX_RETRY_MS, retryMs * 2);
    };
  };
  connect();
}
