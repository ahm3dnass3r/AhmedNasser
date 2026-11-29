import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
// مفتاح التوقيع مشتق من كلمة السر نفسها، فمفيش قيمة افتراضية ضعيفة
const sign = () => createHmac("sha256", (process.env.ADMIN_SECRET || "") + "|" + (process.env.ADMIN_PASSWORD || "")).update("admin").digest("hex");
export function passwordOk(p) {
  const a = Buffer.from(String(p || "")), b = Buffer.from(process.env.ADMIN_PASSWORD || "");
  return b.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}
export const makeToken = sign;
export async function isAdmin() {
  if (!process.env.ADMIN_PASSWORD) return false;
  const t = (await cookies()).get("adm")?.value || "";
  const s = sign();
  return t.length === s.length && timingSafeEqual(Buffer.from(t), Buffer.from(s));
}
