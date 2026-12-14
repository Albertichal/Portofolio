import HomeClient from "./HomeClient";
import { getCertificates, getProjects } from "./lib/content";

// ISR: halaman dirender ulang paling sering sekali per 60 detik, jadi proyek /
// sertifikat baru dari dashboard Supabase muncul dalam ±1 menit tanpa deploy.
export const revalidate = 60;

export default async function Page() {
  const [projects, certificates] = await Promise.all([getProjects(), getCertificates()]);
  return <HomeClient projects={projects} certificates={certificates} />;
}
