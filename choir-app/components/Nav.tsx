"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";

export function Nav({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const links = [
    { href: "/dashboard", label: "Accueil" },
    { href: "/dashboard/planning", label: "Planning" },
    { href: "/dashboard/songs", label: "Chants" },
    ...(profile.role === "admin"
      ? [
          { href: "/dashboard/admin/members", label: "Membres" },
          { href: "/dashboard/admin/songs", label: "Gérer les chants" },
          { href: "/dashboard/admin/planning", label: "Gérer le planning" },
        ]
      : []),
  ];

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="border-b border-ink/10 bg-parchment/95 backdrop-blur sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 md:px-8 py-4 flex flex-wrap items-center gap-x-6 gap-y-2 justify-between">
        <Link href="/dashboard" className="font-display text-lg shrink-0">
          Chorale EJP
        </Link>
        <nav className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={
                pathname === l.href
                  ? "text-gold-dark font-medium"
                  : "text-ink-light/80 hover:text-ink"
              }
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3 text-sm shrink-0">
          <span className="text-ink-light/70 font-mono text-xs">
            {profile.full_name || profile.email}
          </span>
          <button
            onClick={handleLogout}
            className="text-rose hover:text-rose-light"
          >
            Se déconnecter
          </button>
        </div>
      </div>
    </header>
  );
}
