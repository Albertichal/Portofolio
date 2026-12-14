"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useState, useCallback, useMemo, useRef } from "react";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// Client hanya dibuat kalau env lengkap. Kalau kosong (mis. clone baru tanpa .env.local),
// supabase = null, useStats() mengembalikan null dan useLikes() ready=false,
// jadi angka views/like disembunyikan dan halaman tetap jalan.
const supabase: SupabaseClient | null =
  SUPABASE_URL && SUPABASE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false }, // tidak pakai auth sama sekali
      })
    : null;

// likes/mine = proyek (nama lama dipertahankan); certificate_* = sertifikat.
// Kolom certificate_* baru ada setelah migrasi supabase/migrations/ dijalankan.
export type Stats = {
  views: number;
  likes: Record<string, number>;
  mine: string[];
  certificate_likes?: Record<string, number>;
  certificate_mine?: string[];
};

export type LikeType = "project" | "certificate";

type ToggleRow = { liked: boolean; total: number | string };

// RPC baru toggle_item_like (proyek + sertifikat). Kalau migrasi belum dijalankan
// (fungsi belum ada), like proyek jatuh ke RPC lama toggle_like.
async function rpcToggle(client: SupabaseClient, type: LikeType, id: string): Promise<ToggleRow> {
  const visitor = getVisitorId();
  let { data, error } = await client.rpc("toggle_item_like", { p_type: type, p_id: id, p_visitor: visitor });
  if (error && type === "project" && error.code === "PGRST202") {
    ({ data, error } = await client.rpc("toggle_like", { p_project: id, p_visitor: visitor }));
  }
  if (error) throw error;
  const row = (Array.isArray(data) ? data[0] : data) as ToggleRow | undefined;
  if (!row) throw new Error("empty toggle result");
  return row;
}

function getVisitorId(): string {
  try {
    let id = localStorage.getItem("visitor_id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("visitor_id", id);
    }
    return id;
  } catch {
    const w = window as unknown as { __vid?: string };
    return (w.__vid ??= crypto.randomUUID());
  }
}

// Satu fetch dibagi untuk Hero dan Slide4
let shared: Promise<Stats | null> | null = null;
function loadStats(): Promise<Stats | null> {
  if (!supabase) return Promise.resolve(null);
  const client = supabase;
  if (!shared) {
    const id = getVisitorId();
    shared = (async () => {
      try {
        await client.rpc("register_view", { p_visitor: id });
        const { data, error } = await client.rpc("get_stats", { p_visitor: id });
        return error ? null : (data as Stats);
      } catch {
        return null;
      }
    })();
  }
  return shared;
}

export function useStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => {
    loadStats().then(setStats);
  }, []);
  return stats; // null = belum siap/gagal -> UI sembunyikan angka
}

export function useLikes(type: LikeType = "project") {
  const stats = useStats();
  const baseCounts = type === "project" ? stats?.likes : stats?.certificate_likes;
  const baseMine = type === "project" ? stats?.mine : stats?.certificate_mine;
  // Nilai awal diambil langsung dari stats (tanpa setState di dalam effect).
  // Setelah user klik like, perubahan lokal disimpan di override masing-masing.
  const [countsOverride, setCounts] = useState<Record<string, number> | null>(null);
  const [mineOverride, setMine] = useState<string[] | null>(null);
  const counts = useMemo(() => countsOverride ?? baseCounts ?? {}, [countsOverride, baseCounts]);
  const mine = useMemo(() => mineOverride ?? baseMine ?? [], [mineOverride, baseMine]);
  // sertifikat baru "siap" kalau get_stats sudah versi baru (migrasi sudah dijalankan)
  const ready = stats !== null && baseCounts !== undefined;
  const pending = useRef<Set<string>>(new Set());

  const toggle = useCallback(
    async (itemId: string) => {
      if (!supabase || !ready || pending.current.has(itemId)) return; // cegah klik ganda
      pending.current.add(itemId);

      const prevMine = mine;
      const prevCounts = counts;
      const wasLiked = mine.includes(itemId);

      // optimistic
      setMine(wasLiked ? mine.filter((x) => x !== itemId) : [...mine, itemId]);
      setCounts({ ...counts, [itemId]: Math.max(0, (counts[itemId] ?? 0) + (wasLiked ? -1 : 1)) });

      try {
        const row = await rpcToggle(supabase, type, itemId);
        setMine((m) => {
          const cur = m ?? [];
          return row.liked ? (cur.includes(itemId) ? cur : [...cur, itemId]) : cur.filter((x) => x !== itemId);
        });
        setCounts((c) => ({ ...(c ?? {}), [itemId]: Number(row.total) }));
      } catch {
        setMine(prevMine); // rollback
        setCounts(prevCounts);
      } finally {
        pending.current.delete(itemId);
      }
    },
    [ready, mine, counts, type]
  );

  return { ready, counts, mine, toggle };
}