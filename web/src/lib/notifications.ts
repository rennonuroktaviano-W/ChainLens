import { describeEvent, type BoardEvent } from "./board-events";

const STORAGE_KEY = "chainlens:notifikasi";
const CHANGED = "chainlens:notifikasi-berubah";

/** `sound` berarti nyala, tapi browsernya tidak mengizinkan notifikasi jadi cuma bunyi. */
export type NotificationMode = "off" | "on" | "sound";

const canNotify = () => "Notification" in window && Notification.permission === "granted";

function isEnabled() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export const notificationMode = (): NotificationMode => (isEnabled() ? (canNotify() ? "on" : "sound") : "off");

export function onNotificationModeChange(listener: () => void) {
  window.addEventListener(CHANGED, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(CHANGED, listener);
    window.removeEventListener("storage", listener);
  };
}

function setEnabled(enabled: boolean) {
  try {
    if (enabled) localStorage.setItem(STORAGE_KEY, "1");
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Penyimpanan browser diblokir, jadi pilihannya tidak bisa diingat.
  }
  window.dispatchEvent(new Event(CHANGED));
}

/** Nada dalam hertz. Naik untuk kabar baik, turun untuk stop loss. */
const TONES: Record<BoardEvent["kind"], readonly number[]> = { new: [660, 880], target: [660, 880, 1175], stop: [440, 294], drained: [440, 294, 196] };
const NOTE_S = 0.16;
const VOLUME = 0.2;

let audio: AudioContext | null = null;

/** Browser baru mengizinkan bunyi setelah halamannya diklik atau ditekan. Panggil dari kejadian itu. */
export function unlockSound() {
  audio ??= new AudioContext();
  return audio.resume().catch(() => undefined);
}

function playTone(kind: BoardEvent["kind"]) {
  // Kalau belum diizinkan jangan dijadwalkan, karena nanti bunyinya keluar telat sekaligus.
  if (audio?.state !== "running") return;
  for (const [i, frequency] of TONES[kind].entries()) {
    const start = audio.currentTime + i * NOTE_S;
    const note = audio.createOscillator();
    const gain = audio.createGain();
    note.frequency.value = frequency;
    gain.gain.setValueAtTime(VOLUME, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + NOTE_S * 1.8);
    note.connect(gain).connect(audio.destination);
    note.start(start);
    note.stop(start + NOTE_S * 2);
  }
}

/** Dipanggil dari klik tombol, karena izin notifikasi dan bunyi cuma bisa diminta saat itu. */
export async function enableNotifications() {
  const unlocked = unlockSound();
  if ("Notification" in window && Notification.permission === "default") await Notification.requestPermission();
  await unlocked;
  setEnabled(true);
  playTone("new");
}

export const disableNotifications = () => setEnabled(false);

/** Membunyikan nada dan memunculkan notifikasi. `open` dijalankan kalau notifikasinya diklik. */
export function announce(event: BoardEvent, open: (address: string) => void) {
  if (!isEnabled()) return;
  playTone(event.kind);
  if (!canNotify()) return;
  const { address, signaledAt, icon } = event.signal;
  const { title, body } = describeEvent(event);
  try {
    const notification = new Notification(title, { body, icon: icon ?? undefined, tag: `${address}:${signaledAt}:${title}`, silent: audio?.state === "running" });
    notification.onclick = () => {
      window.focus();
      open(address);
      notification.close();
    };
  } catch {
    // Chrome di Android menolak notifikasi langsung dari halaman, jadi di sana cuma bunyi.
  }
}
