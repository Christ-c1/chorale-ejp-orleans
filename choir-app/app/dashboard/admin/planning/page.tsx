"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { StaffDivider } from "@/components/StaffDivider";
import type { ChoirEvent, EventType, Song } from "@/lib/types";

const EMPTY = {
  title: "",
  event_date: "",
  event_time: "",
  location: "",
  type: "repetition" as EventType,
  notes: "",
};

const TYPE_LABEL: Record<EventType, string> = {
  repetition: "Répétition",
  culte: "Culte",
  concert: "Concert",
  autre: "Autre",
};

export default function AdminPlanningPage() {
  const supabase = createClient();
  const [events, setEvents] = useState<ChoirEvent[]>([]);
  const [songs, setSongs] = useState<Song[]>([]);
  const [songsByEvent, setSongsByEvent] = useState<Record<string, string[]>>(
    {}
  );
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [selectedSongs, setSelectedSongs] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const { data: ev } = await supabase
      .from("events")
      .select("*")
      .order("event_date", { ascending: true })
      .returns<ChoirEvent[]>();
    const { data: sg } = await supabase
      .from("songs")
      .select("*")
      .order("title")
      .returns<Song[]>();
    const { data: es } = await supabase
      .from("event_songs")
      .select("event_id, song_id");

    const map: Record<string, string[]> = {};
    (es ?? []).forEach((row: any) => {
      map[row.event_id] = [...(map[row.event_id] ?? []), row.song_id];
    });

    setEvents(ev ?? []);
    setSongs(sg ?? []);
    setSongsByEvent(map);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  function startEdit(ev: ChoirEvent) {
    setEditingId(ev.id);
    setForm({
      title: ev.title,
      event_date: ev.event_date,
      event_time: ev.event_time ?? "",
      location: ev.location ?? "",
      type: ev.type,
      notes: ev.notes ?? "",
    });
    setSelectedSongs(songsByEvent[ev.id] ?? []);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY);
    setSelectedSongs([]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.event_date) return;
    setSaving(true);

    const payload = {
      ...form,
      event_time: form.event_time || null,
      location: form.location || null,
      notes: form.notes || null,
    };

    let eventId = editingId;

    if (editingId) {
      await supabase.from("events").update(payload).eq("id", editingId);
      await supabase.from("event_songs").delete().eq("event_id", editingId);
    } else {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { data: inserted } = await supabase
        .from("events")
        .insert({ ...payload, created_by: user?.id ?? null })
        .select()
        .single();
      eventId = inserted?.id ?? null;
    }

    if (eventId && selectedSongs.length > 0) {
      await supabase
        .from("event_songs")
        .insert(selectedSongs.map((song_id) => ({ event_id: eventId, song_id })));
    }

    setSaving(false);
    resetForm();
    load();
  }

  async function remove(id: string) {
    if (!confirm("Supprimer cet événement du planning ?")) return;
    await supabase.from("events").delete().eq("id", id);
    load();
  }

  function toggleSong(id: string) {
    setSelectedSongs((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  return (
    <div>
      <h1 className="text-3xl mb-1">Gérer le planning</h1>
      <p className="text-ink-light/70 mb-6">
        Publie les répétitions, cultes et concerts officiels.
      </p>
      <StaffDivider className="mb-6" />

      <form
        onSubmit={handleSubmit}
        className="border border-ink/10 rounded-sm p-5 mb-8 space-y-3"
      >
        <p className="font-medium">
          {editingId ? "Modifier l'événement" : "Ajouter un événement"}
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            placeholder="Titre *"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="border border-ink/20 bg-white/60 rounded-sm px-3 py-2 text-sm focus:border-gold outline-none"
          />
          <select
            value={form.type}
            onChange={(e) =>
              setForm({ ...form, type: e.target.value as EventType })
            }
            className="border border-ink/20 bg-white/60 rounded-sm px-3 py-2 text-sm focus:border-gold outline-none"
          >
            {Object.entries(TYPE_LABEL).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          <input
            type="date"
            required
            value={form.event_date}
            onChange={(e) => setForm({ ...form, event_date: e.target.value })}
            className="border border-ink/20 bg-white/60 rounded-sm px-3 py-2 text-sm focus:border-gold outline-none"
          />
          <input
            type="time"
            value={form.event_time}
            onChange={(e) => setForm({ ...form, event_time: e.target.value })}
            className="border border-ink/20 bg-white/60 rounded-sm px-3 py-2 text-sm focus:border-gold outline-none"
          />
          <input
            placeholder="Lieu"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="border border-ink/20 bg-white/60 rounded-sm px-3 py-2 text-sm focus:border-gold outline-none sm:col-span-2"
          />
        </div>
        <textarea
          placeholder="Notes (facultatif)"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          rows={2}
          className="w-full border border-ink/20 bg-white/60 rounded-sm px-3 py-2 text-sm focus:border-gold outline-none"
        />

        {songs.length > 0 && (
          <div>
            <p className="text-sm text-ink-light/70 mb-2">
              Chants prévus pour cet événement :
            </p>
            <div className="flex flex-wrap gap-2">
              {songs.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => toggleSong(s.id)}
                  className={
                    "px-3 py-1 rounded-full text-xs border " +
                    (selectedSongs.includes(s.id)
                      ? "bg-gold text-white border-gold"
                      : "border-ink/20 text-ink-light/70 hover:border-gold")
                  }
                >
                  {s.title}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-ink text-parchment rounded-sm text-sm hover:bg-ink-light disabled:opacity-60"
          >
            {editingId ? "Enregistrer" : "Publier"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 border border-ink/20 rounded-sm text-sm"
            >
              Annuler
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="text-ink-light/70">Chargement…</p>
      ) : (
        <div className="space-y-2">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="flex items-center justify-between border border-ink/10 rounded-sm px-4 py-2.5"
            >
              <div>
                <p className="font-mono text-xs text-gold-dark uppercase">
                  {TYPE_LABEL[ev.type]} ·{" "}
                  {new Date(ev.event_date).toLocaleDateString("fr-FR")}
                </p>
                <p>{ev.title}</p>
              </div>
              <div className="flex gap-3 text-sm">
                <button
                  onClick={() => startEdit(ev)}
                  className="text-gold-dark hover:underline"
                >
                  Modifier
                </button>
                <button
                  onClick={() => remove(ev.id)}
                  className="text-rose hover:underline"
                >
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
