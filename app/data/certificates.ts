/**
 * Data sertifikat CADANGAN (fallback).
 *
 * Sumber utama sekarang tabel `certificates` di Supabase (lihat docs/CONTENT.md):
 * tambah/sembunyikan/urutkan sertifikat lewat dashboard Supabase, tanpa deploy.
 * Array di bawah hanya dipakai kalau env Supabase kosong atau query gagal.
 *
 * Bentuk satu item (teks yang tampil WAJIB bahasa Inggris):
 *   {
 *     id: "aws-cloud",                                   // unik, huruf kecil
 *     title: "AWS Cloud Practitioner",
 *     issuer: "Amazon Web Services",
 *     issuedOn: "2026-03-01",                            // opsional, YYYY-MM-DD
 *     image: "/assets/certificates/aws-cloud.webp",      // atau URL publik Supabase Storage
 *     credentialUrl: "https://...",                      // opsional
 *   }
 * Array kosong -> slide menampilkan "Certificates coming soon".
 */

export type Certificate = {
  id: string;
  title: string;
  issuer: string;
  issuedOn?: string;
  image: string;
  credentialUrl?: string;
};

export const CERTIFICATES: Certificate[] = [];
