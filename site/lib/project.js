export const slugify = (s) => String(s || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
const base = (p) => slugify(p.slug) || slugify(p.titleEn) || p.id;
// الرابط المختصر للمشروع. لو اتكرر الاسم بيتضاف الـid تلقائي عشان ما يحصلش تعارض.
export function slugOf(p, all = []) {
  const b = base(p);
  return all.some((q) => q.id !== p.id && base(q) === b) ? `${b}-${p.id}` : b;
}
// بيطلّع رقم مشروع Behance من اللينك (مثال: behance.net/gallery/123456789/Name)
export const behanceId = (url) => (String(url || "").match(/behance\.net\/gallery\/(\d+)/) || [])[1] || null;
