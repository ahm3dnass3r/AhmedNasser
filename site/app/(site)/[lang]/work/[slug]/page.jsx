import { notFound } from "next/navigation";
import ProjectPage from "@/components/ProjectPage";
import { getData } from "@/lib/store";
import { slugOf } from "@/lib/project";
import { T } from "@/lib/i18n";

export const revalidate = 60;
export const dynamicParams = true;

const BASE = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

async function find(slug) {
  const data = await getData();
  return data.projects.find((x) => slugOf(x, data.projects) === slug) || null;
}
const text = (l, ar, en) => (l === "ar" ? ar || en : en || ar) || "";

export async function generateStaticParams() {
  const d = await getData();
  return d.projects.flatMap((p) => ["ar", "en"].map((lang) => ({ lang, slug: slugOf(p, d.projects) })));
}

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  const l = lang === "en" ? "en" : "ar";
  const p = await find(slug);
  if (!p) return {};
  const name = text(l, p.titleAr, p.titleEn), brief = text(l, p.briefAr, p.briefEn).replace(/\s+/g, " ").trim();
  const cat = T[l]["f_" + p.cat] || "";
  const title = `${name} | ${cat} | ${l === "ar" ? "أحمد ناصر" : "Ahmed Nasser"}`;
  const description = brief ? brief.slice(0, 155) : `${name} - ${cat}`;
  return {
    metadataBase: new URL(BASE), title, description,
    robots: brief ? undefined : { index: false, follow: true },
    alternates: { canonical: `/${l}/work/${slug}`, languages: { ar: `/ar/work/${slug}`, en: `/en/work/${slug}`, "x-default": `/ar/work/${slug}` } },
    openGraph: { title, description, url: `/${l}/work/${slug}`, siteName: "Ahmed Nasser", locale: l === "ar" ? "ar_EG" : "en_US", type: "article", images: [p.cover || "/me.webp"] },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function Page({ params }) {
  const { lang, slug } = await params;
  if (!["ar", "en"].includes(lang)) notFound();
  const p = await find(slug);
  if (!p) notFound();
  const name = text(lang, p.titleAr, p.titleEn), brief = text(lang, p.briefAr, p.briefEn);
  const ld = { "@context": "https://schema.org", "@type": "CreativeWork", name, description: brief || undefined, url: `${BASE}/${lang}/work/${slug}`, image: [p.cover, ...(p.gallery || []).map((g) => g.src)].filter(Boolean), inLanguage: lang, genre: T[lang]["f_" + p.cat], creator: { "@type": "Person", name: "Ahmed Nasser", url: `${BASE}/${lang}` } };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <ProjectPage lang={lang} slug={slug} p={p} />
    </>
  );
}
