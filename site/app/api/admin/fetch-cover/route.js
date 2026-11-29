import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { isAdmin } from "@/lib/auth";
// بيحاول يسحب غلاف المشروع (og:image) من لينك Behance. Behance ساعات بتحجب الطلبات الآلية، ولو حصل ده بنرجّع خطأ واضح.
export async function POST(req) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const { url } = await req.json().catch(() => ({}));
  try {
    const u = new URL(url);
    if (!/^https?:$/.test(u.protocol)) throw new Error("bad");
    const r = await fetch(u, { headers: { "user-agent": "Mozilla/5.0 (compatible; PortfolioBot/1.0)", accept: "text/html" }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) return NextResponse.json({ ok: false, error: `الموقع رفض الطلب (${r.status}). ارفع الغلاف يدوي.` });
    const html = await r.text();
    const meta = (p) => html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${p}["'][^>]+content=["']([^"']+)["']`, "i"))?.[1] || html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${p}["']`, "i"))?.[1];
    const img = meta("og:image"), title = meta("og:title");
    if (!img) return NextResponse.json({ ok: false, error: "ملقيتش غلاف في الصفحة. ارفعه يدوي." });
    const ir = await fetch(img, { signal: AbortSignal.timeout(8000) });
    const type = ir.headers.get("content-type") || "image/jpeg";
    if (!ir.ok || !type.startsWith("image/")) return NextResponse.json({ ok: false, error: "معرفتش أنزّل الصورة. ارفعها يدوي." });
    const blob = await put(`covers/${Date.now()}.${type.split("/")[1].split(";")[0].replace("jpeg", "jpg")}`, await ir.blob(), { access: "public", contentType: type });
    return NextResponse.json({ ok: true, url: blob.url, title: title || "" });
  } catch {
    return NextResponse.json({ ok: false, error: "اللينك مش صالح أو الموقع مش متاح. ارفع الغلاف يدوي." });
  }
}
