"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { StaffDivider } from "@/components/StaffDivider";
import type { Song } from "@/lib/types";

const EMPTY: Omit<Song, "id" | "created_by" | "created_at"> = {
  title: "",
  composer: "",
  audio_url: "",
  video_url: "",
  lyrics: "",
  exercise_url: "",
  notes: "",
};

export default function AdminSongsPage() {
  const supabase = createClient();
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("songs")
      .select("*")
      .order("title", { ascending: true })
      .returns<Song[]>();
    setSongs(data ?? []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  function startEdit(song: Song) {
    setEditingId(song.id);
    setForm({
      title: song.title,
      composer: song.composer ?? "",
      audio_url: song.audio_url ?? "",
      video_url: song.video_url ?? "",
      lyrics: song.lyrics ?? "",
      exercise_url: song.exercise_url ?? "",
      notes: song.notes ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);

    if (editingId) {
      await supabase.from("songs").update(form).eq("id", editingId);
    } else {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      await supabase
        .from("songs")
        .insert({ ...form, created_by: user?.id ?? null });
    }

    setSaving(false);
    resetForm();
    load();
  }

  async function remove(id: string) {
    if (!confirm("Supprimer ce chant ?")) return;
    await supabase.from("songs").delete().eq("id", id);
    load();
  }

  return (
    <div>
      <h1 className="text-3xl mb-1">Gérer les chants</h1>
      <p className="text-ink-light/70 mb-6">
        Ajoute les liens, paroles et exercices pour chaque chant du
        répertoire.
      </p>
      <StaffDivider className="mb-6" />

      <form
        onSubmit={handleSubmit}
        className="border border-ink/10 rounded-sm p-5 mb-8 space-y-3"
      >
        <p className="font-medium">
          {editingId ? "Modifier le chant" : "Ajouter un chant"}
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            placeholder="Titre *"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="border border-ink/20 bg-white/60 rounded-sm px-3 py-2 text-sm focus:border-gold outline-none"
          />
          <input
            placeholder="Compositeur / auteur"
            value={form.composer ?? ""}
            onChange={(e) => setForm({ ...form, composer: e.target.value })}
            className="border border-ink/20 bg-white/60 rounded-sm px-3 py-2 text-sm focus:border-gold outline-none"
          />
          <input
            placeholder="Lien audio (mp3, drive, etc.)"
            value={form.audio_url ?? ""}
            onChange={(e) => setForm({ ...form, audio_url: e.target.value })}
            className="border border-ink/20 bg-white/60 rounded-sm px-3 py-2 text-sm focus:border-gold outline-none"
          />
          <input
            placeholder="Lien vidéo (YouTube, etc.)"
            value={form.video_url ?? ""}
            onChange={(e) => setForm({ ...form, video_url: e.target.value })}
            className="border border-ink/20 bg-white/60 rounded-sm px-3 py-2 text-sm focus:border-gold outline-none"
          />
          <input
            placeholder="Lien fichier d'exercice (pupitre, PDF...)"
            value={form.exercise_url ?? ""}
            onChange={(e) =>
              setForm({ ...form, exercise_url: e.target.value })
            }
            className="border border-ink/20 bg-white/60 rounded-sm px-3 py-2 text-sm focus:border-gold outline-none sm:col-span-2"
          />
        </div>
        <textarea
          placeholder="Paroles"
          value={form.lyrics ?? ""}
          onChange={(e) => setForm({ ...form, lyrics: e.target.value })}
          rows={5}
          className="w-full border border-ink/20 bg-white/60 rounded-sm px-3 py-2 text-sm focus:border-gold outline-none"
        />
        <input
          placeholder="Notes (facultatif)"
          value={form.notes ?? ""}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          className="w-full border border-ink/20 bg-white/60 rounded-sm px-3 py-2 text-sm focus:border-gold outline-none"
        />
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-ink text-parchment rounded-sm text-sm hover:bg-ink-light disabled:opacity-60"
          >
            {editingId ? "Enregistrer" : "Ajouter"}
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
          {songs.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between border border-ink/10 rounded-sm px-4 py-2.5"
            >
              <div>
                <p>{s.title}</p>
                {s.composer && (
                  <p className="text-xs text-ink-light/60">{s.composer}</p>
                )}
              </div>
              <div className="flex gap-3 text-sm">
                <button
                  onClick={() => startEdit(s)}
                  className="text-gold-dark hover:underline"
                >
                  Modifier
                </button>
                <button
                  onClick={() => remove(s.id)}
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
