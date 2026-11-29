import { notFound } from "next/navigation";
import Site from "@/components/Site";
import { getData, computeStats } from "@/lib/store";

export const revalidate = 60;
export function generateStaticParams() { return [{ lang: "ar" }, { lang: "en" }]; }

const BASE = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
const META = {
  ar: { title: "أحمد ناصر | مصمم جرافيك ومطوّر ويب في مصر", description: "أحمد ناصر: مصمم جرافيك ومطوّر ويب من مصر. تصميم سوشيال ميديا، هوية بصرية، إعلانات بالذكاء الاصطناعي، وتصميم وتنفيذ مواقع لشركات في مصر والسعودية وقطر." },
  en: { title: "Ahmed Nasser | Graphic Designer & Web Developer from Egypt", description: "Ahmed Nasser is a graphic designer and front-end developer from Egypt: social media design, branding, AI commercial ads, and website design and development for companies in Egypt, Saudi Arabia and Qatar." },
};

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const l = lang === "en" ? "en" : "ar", m = META[l];
  return {
    metadataBase: new URL(BASE), title: m.title, description: m.description,
    alternates: { canonical: `/${l}`, languages: { ar: "/ar", en: "/en", "x-default": "/ar" } },
    openGraph: { title: m.title, description: m.description, url: `/${l}`, siteName: "Ahmed Nasser", locale: l === "ar" ? "ar_EG" : "en_US", type: "website", images: ["/me.webp"] },
    twitter: { card: "summary_large_image", title: m.title, description: m.description },
  };
}

export default async function Page({ params }) {
  const { lang } = await params;
  if (!["ar", "en"].includes(lang)) notFound();
  const data = await getData();
  const ld = { "@context": "https://schema.org", "@type": "Person", name: "Ahmed Nasser", alternateName: "أحمد ناصر", jobTitle: "Graphic Designer & Front-End Developer", nationality: "Egyptian", url: `${BASE}/${lang}`, image: `${BASE}/me.webp`, sameAs: ["https://www.behance.net/ahm3dnass3r", "https://github.com/ahm3dnass3r", "https://www.linkedin.com/in/ahm3dnass3r/"] };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Site lang={lang} clients={data.clients} projects={data.projects} stats={computeStats(data)} />
    </>
  );
}
