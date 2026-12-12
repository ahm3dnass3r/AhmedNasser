import { Tajawal } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
const tajawal = Tajawal({ subsets: ["arabic", "latin"], weight: ["400", "500", "700", "800"], display: "swap" });
export const metadata = { title: "لوحة التحكم", robots: { index: false, follow: false } };
export const viewport = { width: "device-width", initialScale: 1 };
export default function AdminRoot({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={tajawal.className} style={{ margin: 0, background: "#0a0a0a", color: "#fff" }}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
