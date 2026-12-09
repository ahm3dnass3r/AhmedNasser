import { NextResponse } from "next/server";
export function middleware(req) {
  const url = req.nextUrl.clone();
  url.pathname = "/ar";
  return NextResponse.redirect(url);
}
export const config = { matcher: ["/"] };
