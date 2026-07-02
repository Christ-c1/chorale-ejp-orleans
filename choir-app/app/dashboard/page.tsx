import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { StaffDivider } from "@/components/StaffDivider";
import type { ChoirEvent } from "@/lib/types";

const TYPE_LABEL: Record<string, string> = {
  repetition: "Répétition",
  culte: "Culte",
  concert: "Concert",
  autre: "Événement",
};

export default async function DashboardHome() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const today = new Date().toISOString().slice(0, 10);

  const { data: upcoming } = await supabase
    .from("events")
    .select("*")
    .gte("event_date", today)
    .order("event_date", { ascending: true })
    .limit(3)
    .returns<ChoirEvent[]>();

  let myStatuses: Record<string, string> = {};
  if (upcoming && upcoming.length > 0 && user) {
    const { data: avail } = await supabase
      .from("availabilities")
      .select("event_id, status")
      .eq("user_id", user.id)
      .in(
        "event_id",
        upcoming.map((e) => e.id)
      );
    myStatuses = Object.fromEntries(
      (avail ?? []).map((a) => [a.event_id, a.status])
    );
  }

  return (
    <div>
      <h1 className="text-3xl mb-1">Bienvenue</h1>
      <p className="text-ink-light/70 mb-6">
        Voici les prochains rendez-vous de la chorale.
      </p>
      <StaffDivider className="mb-8" />

      {!upcoming || upcoming.length === 0 ? (
        <p className="text-ink-light/70">
          Aucun événement à venir pour le moment.
        </p>
      ) : (
        <div className="space-y-3">
          {upcoming.map((ev) => {
            const status = myStatuses[ev.id];
            return (
              <div
                key={ev.id}
                className="border border-ink/10 rounded-sm p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="font-mono text-xs text-gold-dark uppercase tracking-wide">
                    {TYPE_LABEL[ev.type]} ·{" "}
                    {new Date(ev.event_date).toLocaleDateString("fr-FR", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    })}
                    {ev.event_time ? ` · ${ev.event_time.slice(0, 5)}` : ""}
                  </p>
                  <p className="text-lg">{ev.title}</p>
                  {ev.location && (
                    <p className="text-sm text-ink-light/70">{ev.location}</p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {status ? (
                    <span
                      className={
                        "text-xs px-2 py-1 rounded-sm " +
                        (status === "disponible"
                          ? "bg-sage-50 text-sage"
                          : status === "indisponible"
                          ? "bg-rose-50 text-rose"
                          : "bg-ink/5 text-ink-light/70")
                      }
                    >
                      {status === "disponible"
                        ? "Tu es disponible"
                        : status === "indisponible"
                        ? "Tu es indisponible"
                        : "Réponse incertaine"}
                    </span>
                  ) : (
                    <span className="text-xs px-2 py-1 rounded-sm bg-gold-light/30 text-gold-dark">
                      Réponse attendue
                    </span>
                  )}
                  <Link
                    href="/dashboard/planning"
                    className="text-sm underline text-ink-light/80"
                  >
                    Répondre
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
