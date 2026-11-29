import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getData } from "@/lib/store";
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({ ok: true, data: await getData(true) });
}
