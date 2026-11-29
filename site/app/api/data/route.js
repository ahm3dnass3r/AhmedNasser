import { NextResponse } from "next/server";
import { getData, computeStats } from "@/lib/store";
export const revalidate = 60;
export async function GET() {
  const d = await getData();
  return NextResponse.json({ ...d, computed: computeStats(d) });
}
