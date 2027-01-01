import { site } from "@/lib/site";

export default function HomePage() {
  return (
    <section className="max-w-2xl space-y-3">
      <h1 className="text-2xl font-semibold sm:text-3xl">{site.name}</h1>
      <p className="text-foreground/70">{site.description}</p>
      <p className="text-foreground/70">Fondasi web sudah siap. Fitur analisis belum dibuat.</p>
    </section>
  );
}
