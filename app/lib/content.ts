import "server-only";
import { PROJECTS, type Project } from "../data/projects";
import { CERTIFICATES, type Certificate } from "../data/certificates";

/**
 * Ambil proyek & sertifikat dari Supabase di SERVER (dipanggil app/page.tsx).
 * Halaman memakai `revalidate = 60`, jadi data baru dari dashboard Supabase
 * muncul dalam ±1 menit tanpa deploy, dan tetap ter-render untuk SEO.
 * Env kosong / error / timeout -> pakai data statis di app/data/*.ts.
 */

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const REVALIDATE = 60;

async function select<T>(table: string, columns: string): Promise<T[] | null> {
  if (!URL || !KEY) return null;
  try {
    const res = await fetch(
      `${URL}/rest/v1/${table}?select=${columns}&is_published=eq.true&order=sort_order.asc,created_at.asc`,
      {
        headers: { apikey: KEY, Authorization: `Bearer ${KEY}` },
        next: { revalidate: REVALIDATE },
        signal: AbortSignal.timeout(5000),
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as T[];
    return Array.isArray(rows) ? rows : null;
  } catch {
    return null;
  }
}

type ProjectRow = {
  id: string;
  name: string;
  stack: string[] | null;
  domain: string | null;
  repo: string | null;
  demo_video: string | null;
  images: string[] | null;
  readme: string | null;
  case_problem: string | null;
  case_solution: string | null;
  case_result: string | null;
};

type CertificateRow = {
  id: string;
  title: string;
  issuer: string;
  issued_on: string | null;
  image_url: string;
  credential_url: string | null;
};

const opt = (v: string | null | undefined) => (v && v.trim() ? v.trim() : undefined);

export async function getProjects(): Promise<Project[]> {
  const rows = await select<ProjectRow>(
    "projects",
    "id,name,stack,domain,repo,demo_video,images,readme,case_problem,case_solution,case_result"
  );
  // tabel kosong juga dianggap gagal, supaya Slide 4 tidak pernah kosong
  if (!rows || rows.length === 0) return PROJECTS;
  return rows.map((r) => {
    const hasCase = r.case_problem || r.case_solution || r.case_result;
    return {
      id: r.id,
      name: r.name,
      stack: r.stack ?? [],
      readme: r.readme ?? "",
      domain: opt(r.domain),
      repo: opt(r.repo),
      demoVideo: opt(r.demo_video),
      images: r.images?.length ? r.images : undefined,
      caseStudy: hasCase
        ? { problem: r.case_problem ?? "", solution: r.case_solution ?? "", result: r.case_result ?? "" }
        : undefined,
    };
  });
}

export async function getCertificates(): Promise<Certificate[]> {
  const rows = await select<CertificateRow>(
    "certificates",
    "id,title,issuer,issued_on,image_url,credential_url"
  );
  if (!rows) return CERTIFICATES;
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    issuer: r.issuer,
    issuedOn: opt(r.issued_on),
    image: r.image_url,
    credentialUrl: opt(r.credential_url),
  }));
}
