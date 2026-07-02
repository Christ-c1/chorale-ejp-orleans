import Link from "next/link";
import { StaffDivider } from "@/components/StaffDivider";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      <div className="flex-1 flex flex-col justify-center px-6 py-16 md:px-16 max-w-3xl">
        <p className="font-mono text-xs tracking-widest uppercase text-gold-dark mb-4">
          Chorale · EJP Orléans
        </p>
        <h1 className="text-4xl md:text-6xl font-semibold leading-[1.05] mb-6">
          Un seul carnet,
          <br />
          <span className="italic text-ink-light">pour toute la chorale.</span>
        </h1>
        <p className="text-lg text-ink-light/80 max-w-xl mb-10">
          Le planning officiel, les disponibilités de chacun, les absences et
          la bibliothèque de chants — au même endroit, à jour, pour tout le
          monde.
        </p>
        <div className="flex flex-wrap gap-4">
          <Link
            href="/login"
            className="px-6 py-3 bg-ink text-parchment rounded-sm font-medium hover:bg-ink-light transition-colors"
          >
            Se connecter
          </Link>
          <Link
            href="/signup"
            className="px-6 py-3 border border-ink/30 rounded-sm font-medium hover:border-ink transition-colors"
          >
            Créer un compte
          </Link>
        </div>
      </div>

      <StaffDivider className="w-full" />

      <div className="grid sm:grid-cols-3 gap-px bg-ink/10">
        {[
          {
            title: "Planning",
            body: "Répétitions et cultes officiels, disponibilités et absences en un coup d'œil.",
          },
          {
            title: "Chants",
            body: "Paroles, enregistrements et fichiers d'exercices centralisés par chant.",
          },
          {
            title: "Membres",
            body: "Un annuaire par pupitre, géré simplement par les responsables.",
          },
        ].map((f) => (
          <div key={f.title} className="bg-parchment p-8">
            <h3 className="text-xl mb-2">{f.title}</h3>
            <p className="text-sm text-ink-light/80">{f.body}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
