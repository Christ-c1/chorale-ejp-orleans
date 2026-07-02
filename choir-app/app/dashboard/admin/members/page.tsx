"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { StaffDivider } from "@/components/StaffDivider";
import type { Profile, Role, VoicePart } from "@/lib/types";

const VOICE_PARTS: VoicePart[] = ["soprano", "alto", "tenor", "basse", "autre"];

export default function AdminMembersPage() {
  const supabase = createClient();
  const [members, setMembers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .order("full_name", { ascending: true })
      .returns<Profile[]>();
    setMembers(data ?? []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateMember(id: string, patch: Partial<Profile>) {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...patch } : m))
    );
    await supabase.from("profiles").update(patch).eq("id", id);
  }

  async function removeMember(id: string) {
    if (!confirm("Retirer ce membre de la chorale ? Cette action est définitive."))
      return;
    await supabase.from("profiles").delete().eq("id", id);
    load();
  }

  const filtered = members.filter((m) =>
    m.full_name.toLowerCase().includes(filter.toLowerCase())
  );

  if (loading) return <p className="text-ink-light/70">Chargement…</p>;

  return (
    <div>
      <h1 className="text-3xl mb-1">Membres</h1>
      <p className="text-ink-light/70 mb-6">
        {members.length} membre{members.length > 1 ? "s" : ""} inscrit
        {members.length > 1 ? "s" : ""}.
      </p>
      <StaffDivider className="mb-6" />

      <input
        placeholder="Rechercher un membre…"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="w-full max-w-sm mb-6 border border-ink/20 bg-white/60 rounded-sm px-3 py-2 focus:border-gold outline-none text-sm"
      />

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-left text-ink-light/60 border-b border-ink/10">
              <th className="py-2 pr-4">Nom</th>
              <th className="py-2 pr-4">E-mail</th>
              <th className="py-2 pr-4">Pupitre</th>
              <th className="py-2 pr-4">Rôle</th>
              <th className="py-2 pr-4"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((m) => (
              <tr key={m.id} className="border-b border-ink/5">
                <td className="py-2 pr-4">{m.full_name || "—"}</td>
                <td className="py-2 pr-4 text-ink-light/70">{m.email}</td>
                <td className="py-2 pr-4">
                  <select
                    value={m.voice_part}
                    onChange={(e) =>
                      updateMember(m.id, {
                        voice_part: e.target.value as VoicePart,
                      })
                    }
                    className="border border-ink/20 rounded-sm px-2 py-1 bg-white/60"
                  >
                    {VOICE_PARTS.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-2 pr-4">
                  <select
                    value={m.role}
                    onChange={(e) =>
                      updateMember(m.id, { role: e.target.value as Role })
                    }
                    className="border border-ink/20 rounded-sm px-2 py-1 bg-white/60"
                  >
                    <option value="member">membre</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="py-2 pr-4">
                  <button
                    onClick={() => removeMember(m.id)}
                    className="text-rose hover:underline text-xs"
                  >
                    Retirer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
