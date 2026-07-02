"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { StaffDivider } from "@/components/StaffDivider";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (error) {
      setError(
        error.message === "Invalid login credentials"
          ? "Adresse e-mail ou mot de passe incorrect."
          : error.message
      );
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="min-h-screen flex flex-col justify-center items-center px-6">
      <div className="w-full max-w-sm">
        <p className="font-mono text-xs tracking-widest uppercase text-gold-dark mb-2 text-center">
          Chorale EJP Orléans
        </p>
        <h1 className="text-3xl text-center mb-6">Se connecter</h1>
        <StaffDivider className="mb-8" />

        <form onSubmit={handleSubmit} className="space-y-4">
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
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-ink/20 bg-white/60 rounded-sm px-3 py-2 focus:border-gold outline-none"
            />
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
            {loading ? "Connexion…" : "Se connecter"}
          </button>
        </form>

        <p className="text-sm text-center mt-6 text-ink-light/80">
          Pas encore de compte ?{" "}
          <Link href="/signup" className="text-gold-dark underline">
            Inscris-toi
          </Link>
        </p>
      </div>
    </main>
  );
}
