/**
 * Data proyek bersama. Dipakai Slide 4 (kartu + panel) dan Slide 2 (angka
 * "Projects shipped" = PROJECTS.length, jadi tidak perlu diubah manual).
 *
 * CARA MENAMBAH PROYEK
 * 1. Tambahkan objek baru ke array PROJECTS di bawah. Teks yang tampil ke
 *    pengunjung WAJIB bahasa Inggris.
 * 2. `id` harus unik, huruf kecil tanpa spasi (mis. "piter-dashboard").
 * 3. Field opsional:
 *    - domain    : URL live. Kalau ada, panel menampilkan link ke situsnya.
 *    - repo      : URL repo GitHub.
 *    - demoVideo : URL video demo (YouTube, mp4, dll.), tampil sebagai link.
 *    - images    : path gambar di public/, mis. ["/assets/projects/x-1.webp"].
 *    - caseStudy : { problem, solution, result }. Proyek TANPA domain
 *                  menampilkan tombol "View case study" yang membuka panel ini.
 * 4. PENGINGAT SUPABASE: id baru harus ditambahkan juga ke whitelist di fungsi
 *    SQL `toggle_like` di Supabase. Kalau tidak, tombol like proyek itu gagal
 *    (UI otomatis rollback, tapi like tidak tersimpan).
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
