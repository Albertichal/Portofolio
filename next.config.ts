import { existsSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// Tombol "Download CV" hanya tampil kalau public/assets/cv-einstein.pdf ada.
// Dicek saat build lalu ditanam sebagai env publik, jadi begitu file CV
// di-commit dan Vercel build ulang, tombolnya muncul sendiri.
const hasCv = existsSync(path.join(process.cwd(), "public", "assets", "cv-einstein.pdf"));

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_HAS_CV: hasCv ? "1" : "",
  },
};

export default nextConfig;
