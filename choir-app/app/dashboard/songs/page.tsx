import { createClient } from "@/lib/supabase/server";
import { StaffDivider, StaffMark } from "@/components/StaffDivider";
import type { Song } from "@/lib/types";

export default async function SongsPage() {
  const supabase = createClient();
  const { data: songs } = await supabase
    .from("songs")
    .select("*")
    .order("title", { ascending: true })
    .returns<Song[]>();

  return (
    <div>
      <h1 className="text-3xl mb-1">Bibliothèque de chants</h1>
      <p className="text-ink-light/70 mb-6">
        Paroles, enregistrements et exercices, chant par chant.
      </p>
      <StaffDivider className="mb-8" />

      {!songs || songs.length === 0 ? (
        <p className="text-ink-light/70">Aucun chant pour le moment.</p>
      ) : (
        <div className="space-y-4">
          {songs.map((s) => (
            <details
              key={s.id}
              className="border border-ink/10 rounded-sm p-4 group"
            >
              <summary className="cursor-pointer list-none flex items-center justify-between">
                <span className="text-lg">
                  <StaffMark />
                  {s.title}
                  {s.composer && (
                    <span className="text-sm text-ink-light/60 ml-2">
                      — {s.composer}
                    </span>
                  )}
                </span>
                <span className="text-ink-light/50 text-sm group-open:rotate-180 transition-transform">
                  ⌄
                </span>
              </summary>

              <div className="mt-4 space-y-3 text-sm">
                <div className="flex flex-wrap gap-3">
                  {s.audio_url && (
                    <a
                      href={s.audio_url}
                      target="_blank"
                      className="px-3 py-1.5 border border-gold text-gold-dark rounded-sm hover:bg-gold-light/20"
                    >
                      🎧 Écouter
                    </a>
                  )}
                  {s.video_url && (
                    <a
                      href={s.video_url}
                      target="_blank"
                      className="px-3 py-1.5 border border-gold text-gold-dark rounded-sm hover:bg-gold-light/20"
                    >
                      🎬 Voir la vidéo
                    </a>
                  )}
                  {s.exercise_url && (
                    <a
                      href={s.exercise_url}
                      target="_blank"
                      className="px-3 py-1.5 border border-sage text-sage rounded-sm hover:bg-sage-50"
                    >
                      📄 Fichier d'exercice
                    </a>
                  )}
                </div>

                {s.lyrics && (
                  <div>
                    <p className="text-ink-light/60 mb-1">Paroles :</p>
                    <pre className="whitespace-pre-wrap font-body bg-parchment-dark/40 rounded-sm p-3">
                      {s.lyrics}
                    </pre>
                  </div>
                )}

                {s.notes && (
                  <p className="text-ink-light/70 italic">{s.notes}</p>
                )}
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
