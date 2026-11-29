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
    projects: (b.projects || []).slice(0, 500).map((p) => ({ id: s(p.id, 40), titleAr: s(p.titleAr), titleEn: s(p.titleEn), cat: s(p.cat, 20), source: s(p.source, 20), url: s(p.url, 600), cover: s(p.cover, 600) })),
    stats: { countries: s(b.stats?.countries, 20), clients: s(b.stats?.clients, 20), projects: s(b.stats?.projects, 20) },
  };
  await saveData(data);
  revalidateTag("site-data");
  revalidatePath("/ar"); revalidatePath("/en");
  return NextResponse.json({ ok: true });
}
