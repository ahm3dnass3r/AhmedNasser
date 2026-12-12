import { getData } from "@/lib/store";
import { slugOf } from "@/lib/project";
export const revalidate = 60;
const BASE = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
export default async function sitemap() {
  const d = await getData();
  const home = ["ar", "en"].map((l) => ({ url: `${BASE}/${l}`, lastModified: new Date(), alternates: { languages: { ar: `${BASE}/ar`, en: `${BASE}/en` } } }));
  // صفحات المشاريع اللي ليها وصف بس (الصفحات الفاضية مش بتتأرشف)
  const work = d.projects.filter((p) => p.briefAr || p.briefEn).flatMap((p) => {
    const s = slugOf(p, d.projects);
    return ["ar", "en"].map((l) => ({ url: `${BASE}/${l}/work/${s}`, lastModified: new Date(), alternates: { languages: { ar: `${BASE}/ar/work/${s}`, en: `${BASE}/en/work/${s}` } } }));
  });
  return [...home, ...work];
}
