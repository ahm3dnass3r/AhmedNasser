import { Tajawal } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "../../globals.css";

const tajawal = Tajawal({ subsets: ["arabic", "latin"], weight: ["400", "500", "700", "800", "900"], variable: "--font-tajawal", display: "swap" });

export const metadata = { icons: { icon: "/AN.ico" } };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#000000" };

export default async function RootLayout({ children, params }) {
  const { lang } = await params;
  const l = lang === "en" ? "en" : "ar";
  return (
    <html lang={l} dir={l === "ar" ? "rtl" : "ltr"} className={tajawal.variable}>
      <body>
        <noscript><style>{".rv,.cls>*,.srv>*,.proc>*{opacity:1!important;transform:none!important}"}</style></noscript>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
