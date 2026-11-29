const BASE = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
export default function sitemap() {
  return ["ar", "en"].map((l) => ({ url: `${BASE}/${l}`, lastModified: new Date(), alternates: { languages: { ar: `${BASE}/ar`, en: `${BASE}/en` } } }));
}
