import { notFound } from "next/navigation";
import Site from "@/components/Site";
import { getData, computeStats } from "@/lib/store";
import { CONTACT } from "@/lib/config";

export const revalidate = 60;
export function generateStaticParams() { return [{ lang: "ar" }, { lang: "en" }]; }

const BASE = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
const META = {
  ar: { title: "أحمد ناصر | مصمم جرافيك ومطوّر ويب في مصر" },
  en: { title: "Ahmed Nasser | Graphic Designer & Web Developer from Egypt" },
};

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const l = lang === "en" ? "en" : "ar", m = META[l];
  const data = await getData();
  const list = new Intl.ListFormat(l, { style: "long", type: "conjunction" })
    .format([...new Set(data.clients.map((c) => (l === "ar" ? c.countryAr || c.countryEn : c.countryEn || c.countryAr)).filter(Boolean))]);
  const description = l === "ar"
    ? `أحمد ناصر: مصمم جرافيك ومطوّر ويب من مصر. تصميم سوشيال ميديا، هوية بصرية، إعلانات بالذكاء الاصطناعي، وتصميم وتنفيذ مواقع لشركات في ${list}.`
    : `Ahmed Nasser is a graphic designer and front-end developer from Egypt: social media design, branding, AI commercial ads, and website design and development for companies in ${list}.`;
  return {
    metadataBase: new URL(BASE), title: m.title, description,
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION, other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined },
    alternates: { canonical: `/${l}`, languages: { ar: "/ar", en: "/en", "x-default": "/ar" } },
    openGraph: { title: m.title, description, url: `/${l}`, siteName: "Ahmed Nasser", locale: l === "ar" ? "ar_EG" : "en_US", type: "website", images: ["/me.webp"] },
    twitter: { card: "summary_large_image", title: m.title, description },
  };
}

export default async function Page({ params }) {
  const { lang } = await params;
  if (!["ar", "en"].includes(lang)) notFound();
  const data = await getData();
  const ld = { "@context": "https://schema.org", "@type": "Person", name: "Ahmed Nasser", alternateName: "أحمد ناصر", jobTitle: "Graphic Designer & Front-End Developer", nationality: "Egyptian", url: `${BASE}/${lang}`, image: `${BASE}/me.webp`, sameAs: CONTACT.social.map(([, u]) => u) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Site lang={lang} clients={data.clients} projects={data.projects} stats={computeStats(data)} />
    </>
  );
}
