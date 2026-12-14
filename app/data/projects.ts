/**
 * Data proyek CADANGAN (fallback).
 *
 * Sumber utama sekarang tabel `projects` di Supabase (lihat docs/CONTENT.md):
 * tambah/sembunyikan/urutkan proyek lewat dashboard Supabase, tanpa deploy.
 * Array di bawah dipakai kalau env Supabase kosong, query gagal, atau tabel
 * kosong, jadi Slide 4 tidak pernah kosong. Samakan isinya dengan seed di
 * supabase/migrations/ kalau mengubah proyek yang ada di sini.
 *
 * Field (teks yang tampil WAJIB bahasa Inggris):
 *   - id        : unik, huruf kecil tanpa spasi (mis. "piter-dashboard").
 *                 Like divalidasi terhadap tabel projects, tidak perlu whitelist SQL lagi.
 *   - domain    : URL live. Tanpa domain -> tombol "View case study".
 *   - repo, demoVideo, images : opsional.
 *   - caseStudy : { problem, solution, result } (kolom case_* di Supabase).
 */

export type CaseStudy = {
  problem: string;
  solution: string;
  result: string;
};

export type Project = {
  id: string;
  name: string;
  stack: string[];
  readme: string;
  domain?: string;
  repo?: string;
  demoVideo?: string;
  images?: string[];
  caseStudy?: CaseStudy;
};

export const PROJECTS: Project[] = [
  {
    id: "albertichal",
    name: "AlbertIchal Portfolio",
    stack: ["Next.js", "TypeScript", "WebGL"],
    domain: "https://albertichal.my.id",
    readme:
      "My Spider-Man themed personal portfolio. A scroll-driven single page with a WebGL dissolve effect in the hero, a climbing transition between slides, and an interactive career timeline.",
  },
  {
    id: "altrack",
    name: "AlTrack",
    stack: ["Laravel", "MySQL"],
    domain: "https://www.altrack.my.id/",
    readme:
      "A web app for logging gym workouts: progress, schedules, and training history. Built with a Laravel + MySQL backend.",
  },
];
