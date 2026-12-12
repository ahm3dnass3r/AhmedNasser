// التصنيفات: غيّرها من هنا لو عاوز تضيف قسم جديد (وضيف ترجمته في i18n.js تحت f_<key>)
export const GROUPS = { g: ["social", "ai", "brand"], w: ["ui", "full"] };
export const SOURCES = ["behance", "live", "figma", "ext", "private"];
export const COUNTRIES = [
  { ar: "مصر", en: "Egypt" }, { ar: "السعودية", en: "Saudi Arabia" }, { ar: "قطر", en: "Qatar" },
  { ar: "الإمارات", en: "UAE" }, { ar: "الكويت", en: "Kuwait" }, { ar: "البحرين", en: "Bahrain" },
  { ar: "عُمان", en: "Oman" }, { ar: "الأردن", en: "Jordan" }, { ar: "ليبيا", en: "Libya" }, { ar: "أمريكا", en: "USA" },
];
export const CONTACT = {
  whatsapp: "https://wa.me/201021146635",
  email: "ahm3dnass3r96@gmail.com",
  social: [
    ["Behance", "https://www.behance.net/ahm3dnass3r"], ["Instagram", "https://www.instagram.com/ahmednass3rr/"],
    ["LinkedIn", "https://www.linkedin.com/in/ahm3dnass3r/"], ["GitHub", "https://github.com/ahm3dnass3r"],
    ["Facebook", "https://www.facebook.com/AhmedNass3rr"],
  ],
};
export const SEED = {
  clients: [
    { id: "c1", nameAr: "Innovatech", nameEn: "Innovatech", countryAr: "قطر", countryEn: "Qatar", logo: "/clients/innova.png" },
    { id: "c2", nameAr: "مصنع الكوكب اللطيف", nameEn: "Cute Planet Factory", countryAr: "السعودية", countryEn: "Saudi Arabia", logo: "/clients/cute.png" },
    { id: "c3", nameAr: "Speed Pro", nameEn: "Speed Pro", countryAr: "السعودية", countryEn: "Saudi Arabia", logo: "/clients/speed.png" },
    { id: "c4", nameAr: "تميز الفرسان", nameEn: "Tamayoz Al-Forsan", countryAr: "السعودية", countryEn: "Saudi Arabia", logo: "/clients/tamayoz.png" },
    { id: "c5", nameAr: "رؤية للتطوير العقاري", nameEn: "Roaya Real Estate", countryAr: "مصر", countryEn: "Egypt", logo: "/clients/roaya.png" },
  ],
  projects: [
    { id: "p1", titleAr: "Sercodev III", titleEn: "Sercodev III", cat: "social", source: "behance", url: "https://www.behance.net/ahm3dnass3r", cover: "" },
    { id: "p2", titleAr: "Blue Agency", titleEn: "Blue Agency", cat: "social", source: "behance", url: "https://www.behance.net/ahm3dnass3r", cover: "" },
    { id: "p3", titleAr: "Code Division", titleEn: "Code Division", cat: "brand", source: "behance", url: "https://www.behance.net/ahm3dnass3r", cover: "" },
    { id: "p4", titleAr: "Sercodev", titleEn: "Sercodev", cat: "full", source: "live", url: "", cover: "" },
    { id: "p5", titleAr: "Rdnav", titleEn: "Rdnav", cat: "full", source: "live", url: "", cover: "" },
  ],
  // اترك الحقل فاضي = العدّ التلقائي. اكتب رقم أو نص (مثلاً 50+) لو عاوز تحدده بنفسك.
  stats: { countries: "", clients: "", projects: "" },
};
