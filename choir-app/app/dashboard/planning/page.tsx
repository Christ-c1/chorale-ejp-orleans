"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { StaffDivider, StaffMark } from "@/components/StaffDivider";
import type {
  Availability,
  AvailabilityStatus,
  ChoirEvent,
  Profile,
  Song,
} from "@/lib/types";

const TYPE_LABEL: Record<string, string> = {
  repetition: "Répétition",
  culte: "Culte",
  concert: "Concert",
  autre: "Événement",
};

interface EventWithExtras extends ChoirEvent {
  songs: Song[];
  allAvailabilities: (Availability & { profile: Pick<Profile, "full_name" | "voice_part"> })[];
  mine?: Availability;
}

export default function PlanningPage() {
  const supabase = createClient();
  const [userId, setUserId] = useState<string | null>(null);
  const [events, setEvents] = useState<EventWithExtras[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUserId(user?.id ?? null);

    const today = new Date().toISOString().slice(0, 10);
    const { data: rawEvents } = await supabase
      .from("events")
      .select("*")
      .gte("event_date", today)
      .order("event_date", { ascending: true })
      .returns<ChoirEvent[]>();

    if (!rawEvents || rawEvents.length === 0) {
      setEvents([]);
      setLoading(false);
      return;
    }

    const eventIds = rawEvents.map((e) => e.id);

    const { data: eventSongs } = await supabase
      .from("event_songs")
      .select("event_id, songs(*)")
      .in("event_id", eventIds);

    const { data: allAvail } = await supabase
      .from("availabilities")
      .select("*, profile:profiles(full_name, voice_part)")
      .in("event_id", eventIds);

    const merged: EventWithExtras[] = rawEvents.map((ev) => {
      const songs =
        (eventSongs ?? [])
          .filter((es: any) => es.event_id === ev.id)
          .map((es: any) => es.songs)
          .filter(Boolean) ?? [];
      const allAvailabilities = (allAvail ?? []).filter(
        (a: any) => a.event_id === ev.id
      ) as any;
      const mine = allAvailabilities.find((a: any) => a.user_id === user?.id);
      return { ...ev, songs, allAvailabilities, mine };
    });

    setEvents(merged);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(
    eventId: string,
    status: AvailabilityStatus,
    reason: string
  ) {
    if (!userId) return;
    setSavingId(eventId);
    await supabase.from("availabilities").upsert(
      {
        event_id: eventId,
        user_id: userId,
        status,
        reason: reason || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "event_id,user_id" }
    );
    await load();
    setSavingId(null);
  }

  if (loading) {
    return <p className="text-ink-light/70">Chargement du planning…</p>;
  }

  return (
    <div>
      <h1 className="text-3xl mb-1">Planning</h1>
      <p className="text-ink-light/70 mb-6">
        Indique ta disponibilité pour chaque répétition ou culte.
      </p>
      <StaffDivider className="mb-8" />

      {events.length === 0 ? (
        <p className="text-ink-light/70">Aucun événement à venir.</p>
      ) : (
        <div className="space-y-6">
          {events.map((ev) => (
            <EventCard
              key={ev.id}
              event={ev}
              saving={savingId === ev.id}
              onSet={(status, reason) => setStatus(ev.id, status, reason)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function EventCard({
  event,
  saving,
  onSet,
}: {
  event: EventWithExtras;
  saving: boolean;
  onSet: (status: AvailabilityStatus, reason: string) => void;
}) {
  const [reason, setReason] = useState(event.mine?.reason ?? "");
  const [showList, setShowList] = useState(false);

  const counts = {
    disponible: event.allAvailabilities.filter(
      (a) => a.status === "disponible"
    ).length,
    indisponible: event.allAvailabilities.filter(
      (a) => a.status === "indisponible"
    ).length,
  };

  return (
    <div className="border border-ink/10 rounded-sm p-5">
      <div className="flex flex-wrap justify-between gap-3 mb-3">
        <div>
          <p className="font-mono text-xs text-gold-dark uppercase tracking-wide">
            {TYPE_LABEL[event.type]} ·{" "}
            {new Date(event.event_date).toLocaleDateString("fr-FR", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
            {event.event_time ? ` · ${event.event_time.slice(0, 5)}` : ""}
          </p>
          <p className="text-xl">{event.title}</p>
          {event.location && (
            <p className="text-sm text-ink-light/70">{event.location}</p>
          )}
        </div>
        <button
          onClick={() => setShowList((s) => !s)}
          className="text-xs text-ink-light/70 underline self-start"
        >
          {counts.disponible} dispo · {counts.indisponible} absent(e)
        </button>
      </div>

      {event.songs.length > 0 && (
        <div className="mb-4">
          <p className="text-sm text-ink-light/70 mb-1">Chants prévus :</p>
          <ul className="text-sm space-y-1">
            {event.songs.map((s) => (
              <li key={s.id}>
                <StaffMark />
                {s.title}
              </li>
            ))}
          </ul>
        </div>
      )}

      {showList && (
        <div className="mb-4 bg-parchment-dark/40 rounded-sm p-3 text-sm space-y-1">
          {event.allAvailabilities.length === 0 ? (
            <p className="text-ink-light/60">Personne n'a encore répondu.</p>
          ) : (
            event.allAvailabilities.map((a) => (
              <p key={a.id}>
                {a.profile?.full_name} —{" "}
                <span
                  className={
                    a.status === "disponible"
                      ? "text-sage"
                      : a.status === "indisponible"
                      ? "text-rose"
                      : "text-ink-light/70"
                  }
                >
                  {a.status}
                </span>
                {a.reason ? ` (${a.reason})` : ""}
              </p>
            ))
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          disabled={saving}
          onClick={() => onSet("disponible", reason)}
          className={
            "px-3 py-1.5 rounded-sm text-sm border " +
            (event.mine?.status === "disponible"
              ? "bg-sage text-white border-sage"
              : "border-sage text-sage hover:bg-sage-50")
          }
        >
          Disponible
        </button>
        <button
          disabled={saving}
          onClick={() => onSet("indisponible", reason)}
          className={
            "px-3 py-1.5 rounded-sm text-sm border " +
            (event.mine?.status === "indisponible"
              ? "bg-rose text-white border-rose"
              : "border-rose text-rose hover:bg-rose-50")
          }
        >
          Absent(e)
        </button>
        <button
          disabled={saving}
          onClick={() => onSet("incertain", reason)}
          className={
            "px-3 py-1.5 rounded-sm text-sm border " +
            (event.mine?.status === "incertain"
              ? "bg-ink text-parchment border-ink"
              : "border-ink/30 text-ink-light/80 hover:bg-ink/5")
          }
        >
          Incertain
        </button>
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Motif (facultatif)"
          className="flex-1 min-w-[140px] border border-ink/20 bg-white/60 rounded-sm px-2 py-1.5 text-sm focus:border-gold outline-none"
        />
      </div>
    </div>
  );
}
