import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { isAdmin } from "@/lib/auth";
export async function POST(req) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const form = await req.formData();
  const file = form.get("file"), folder = String(form.get("folder") || "uploads").replace(/[^a-z]/gi, "");
  if (!file || !file.type?.startsWith("image/") || file.size > 6 * 1024 * 1024) return NextResponse.json({ ok: false, error: "صورة فقط وأقل من 6MB" }, { status: 400 });
  const ext = (file.type.split("/")[1] || "png").replace("jpeg", "jpg").replace(/[^a-z0-9]/gi, "");
  const blob = await put(`${folder}/${Date.now()}.${ext}`, file, { access: "public", contentType: file.type });
  return NextResponse.json({ ok: true, url: blob.url });
}
