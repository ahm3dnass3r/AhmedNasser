import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { saveData } from "@/lib/store";
const s = (v, n = 300) => String(v ?? "").slice(0, n);
export async function POST(req) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ ok: false }, { status: 400 });
  const data = {
    clients: (b.clients || []).slice(0, 100).map((c) => ({ id: s(c.id, 40), nameAr: s(c.nameAr), nameEn: s(c.nameEn), countryAr: s(c.countryAr), countryEn: s(c.countryEn), logo: s(c.logo, 600) })),
    projects: (b.projects || []).slice(0, 500).map((p) => ({ id: s(p.id, 40), titleAr: s(p.titleAr), titleEn: s(p.titleEn), cat: s(p.cat, 20), source: s(p.source, 20), url: s(p.url, 600), cover: s(p.cover, 600), slug: s(p.slug, 80), briefAr: s(p.briefAr, 1500), briefEn: s(p.briefEn, 1500), doneAr: s(p.doneAr, 1500), doneEn: s(p.doneEn, 1500), msg: s(p.msg, 800), msgName: s(p.msgName, 80), gallery: (Array.isArray(p.gallery) ? p.gallery : []).slice(0, 12).map((g) => ({ src: s(g.src, 600), alt: s(g.alt, 200), w: Number(g.w) || 0, h: Number(g.h) || 0 })).filter((g) => g.src) })),
    stats: { countries: s(b.stats?.countries, 20), clients: s(b.stats?.clients, 20), projects: s(b.stats?.projects, 20) },
  };
  await saveData(data);
  revalidateTag("site-data");
  revalidatePath("/ar"); revalidatePath("/en");
  revalidatePath("/[lang]/work/[slug]", "page"); revalidatePath("/sitemap.xml");
  return NextResponse.json({ ok: true });
}
