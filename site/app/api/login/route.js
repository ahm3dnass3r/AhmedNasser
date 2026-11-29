import { NextResponse } from "next/server";
import { passwordOk, makeToken } from "@/lib/auth";
export async function POST(req) {
  const { password } = await req.json().catch(() => ({}));
  if (!passwordOk(password)) return NextResponse.json({ ok: false }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set("adm", makeToken(), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 14 });
  return res;
}
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete("adm");
  return res;
}
