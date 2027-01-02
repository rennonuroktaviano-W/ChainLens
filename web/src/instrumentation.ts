const MEASURE_MS = 5 * 60_000;

/** Menjalankan radar koin baru dan pengukur hasil sinyal selama server hidup. */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.NEXT_PHASE !== "phase-production-build") {
    const { startRadar } = await import("@/services/radar/radar");
    const { measureOutcomes } = await import("@/services/signal-log/measure-outcomes");
    startRadar();
    const measure = async () => {
      await measureOutcomes(Date.now()).catch((error) => console.error("Hasil sinyal gagal diukur:", error));
      setTimeout(measure, MEASURE_MS);
    };
    void measure();
  }
}
