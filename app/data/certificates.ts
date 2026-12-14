/**
 * Data sertifikat untuk slide "Certificates".
 *
 * CARA MENAMBAH SERTIFIKAT
 * 1. Simpan gambarnya di public/assets/certificates/ (disarankan .webp,
 *    lebar ±1200px), mis. public/assets/certificates/aws-cloud.webp
 * 2. Tambahkan objek ke array CERTIFICATES:
 *    {
 *      id: "aws-cloud",                       // unik, huruf kecil
 *      title: "AWS Cloud Practitioner",       // bahasa Inggris
 *      issuer: "Amazon Web Services",
 *      date: "Mar 2026",
 *      image: "/assets/certificates/aws-cloud.webp",
 *      credentialUrl: "https://...",          // opsional
 *    }
 * Array kosong -> slide menampilkan "Certificates coming soon".
 */

export type Certificate = {
  id: string;
  title: string;
  issuer: string;
  date: string;
  image: string;
  credentialUrl?: string;
};

export const CERTIFICATES: Certificate[] = [];
