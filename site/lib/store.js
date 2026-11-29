import { put, list } from "@vercel/blob";
import { SEED } from "./config";
const KEY = "data/site.json";

function normalize(d) {
  return {
    clients: Array.isArray(d?.clients) ? d.clients : SEED.clients,
    projects: Array.isArray(d?.projects) ? d.projects : SEED.projects,
    stats: { ...SEED.stats, ...(d?.stats || {}) },
  };
}
export async function getData(fresh = false) {
  try {
    const { blobs } = await list({ prefix: KEY, limit: 1 });
    if (!blobs.length) return normalize(SEED);
    const url = blobs[0].url + (fresh ? `?t=${Date.now()}` : "");
    const r = await fetch(url, fresh ? { cache: "no-store" } : { next: { revalidate: 60, tags: ["site-data"] } });
    return normalize(await r.json());
  } catch {
    return normalize(SEED);
  }
}
export async function saveData(d) {
  await put(KEY, JSON.stringify(normalize(d)), {
    access: "public", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 60,
  });
}
// الأرقام: لو حطيت رقم يدوي بيتعرض، غير كده بيتحسب تلقائي من الداتا
export function computeStats(d) {
  const countries = new Set(d.clients.map((c) => (c.countryEn || "").trim().toLowerCase()).filter(Boolean)).size;
  const o = d.stats || {};
  const pick = (v, auto) => (String(v ?? "").trim() ? String(v).trim() : String(auto));
  return { countries: pick(o.countries, countries), clients: pick(o.clients, d.clients.length), projects: pick(o.projects, d.projects.length) };
}
