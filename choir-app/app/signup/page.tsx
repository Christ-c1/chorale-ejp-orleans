"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { StaffDivider } from "@/components/StaffDivider";
import type { VoicePart } from "@/lib/types";

const VOICE_PARTS: { value: VoicePart; label: string }[] = [
  { value: "soprano", label: "Soprano" },
  { value: "alto", label: "Alto" },
  { value: "tenor", label: "Ténor" },
  { value: "basse", label: "Basse" },
  { value: "autre", label: "Autre / je ne sais pas encore" },
];

export default function SignupPage() {
  const supabase = createClient();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [voicePart, setVoicePart] = useState<VoicePart>("autre");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });

    if (error) {
      setLoading(false);
      setError(error.message);
      return;
    }

    // Complète le profil (pupitre) créé automatiquement par le trigger SQL
    if (data.user) {
      await supabase
        .from("profiles")
        .update({ voice_part: voicePart, full_name: fullName })
        .eq("id", data.user.id);
    }

    setLoading(false);
    setDone(true);
  }

  if (done) {
    return (
      <main className="min-h-screen flex flex-col justify-center items-center px-6 text-center">
        <h1 className="text-3xl mb-4">Compte créé 🎶</h1>
        <p className="max-w-sm text-ink-light/80 mb-6">
          Vérifie ta boîte mail pour confirmer ton adresse, puis connecte-toi.
        </p>
        <Link href="/login" className="underline text-gold-dark">
          Aller à la connexion
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col justify-center items-center px-6 py-12">
      <div className="w-full max-w-sm">
        <p className="font-mono text-xs tracking-widest uppercase text-gold-dark mb-2 text-center">
          Chorale EJP Orléans
        </p>
        <h1 className="text-3xl text-center mb-6">Créer un compte</h1>
        <StaffDivider className="mb-8" />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-1" htmlFor="fullName">
              Nom complet
            </label>
            <input
              id="fullName"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full border border-ink/20 bg-white/60 rounded-sm px-3 py-2 focus:border-gold outline-none"
            />
          </div>
          <div>
            <label className="block text-sm mb-1" htmlFor="email">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-ink/20 bg-white/60 rounded-sm px-3 py-2 focus:border-gold outline-none"
            />
          </div>
          <div>
            <label className="block text-sm mb-1" htmlFor="password">
              Mot de passe
            </label>
            <input
              id="password"
              type="password"
              minLength={6}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-ink/20 bg-white/60 rounded-sm px-3 py-2 focus:border-gold outline-none"
            />
          </div>
          <div>
            <label className="block text-sm mb-1" htmlFor="voicePart">
              Pupitre
            </label>
            <select
              id="voicePart"
              value={voicePart}
              onChange={(e) => setVoicePart(e.target.value as VoicePart)}
              className="w-full border border-ink/20 bg-white/60 rounded-sm px-3 py-2 focus:border-gold outline-none"
            >
              {VOICE_PARTS.map((v) => (
                <option key={v.value} value={v.value}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p className="text-sm text-rose bg-rose-50 px-3 py-2 rounded-sm">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-ink text-parchment py-2.5 rounded-sm font-medium hover:bg-ink-light transition-colors disabled:opacity-60"
          >
            {loading ? "Création…" : "Créer mon compte"}
          </button>
        </form>

        <p className="text-sm text-center mt-6 text-ink-light/80">
          Déjà inscrit ?{" "}
          <Link href="/login" className="text-gold-dark underline">
            Connecte-toi
          </Link>
        </p>
      </div>
    </main>
  );
}
