import { NextResponse } from "next/server";
export function middleware(req) {
  const al = (req.headers.get("accept-language") || "").toLowerCase();
  const url = req.nextUrl.clone();
  url.pathname = al.startsWith("en") ? "/en" : "/ar";
  return NextResponse.redirect(url);
}
export const config = { matcher: ["/"] };
