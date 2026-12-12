import Link from "next/link";
import { T } from "@/lib/i18n";
import { CONTACT } from "@/lib/config";
import { behanceId } from "@/lib/project";

export default function ProjectPage({ lang, slug, p }) {
  const t = (k) => T[lang][k] ?? k;
  const pick = (ar, en) => (lang === "ar" ? ar || en : en || ar);
  const other = lang === "ar" ? "en" : "ar";
  const name = pick(p.titleAr, p.titleEn), brief = pick(p.briefAr, p.briefEn), done = pick(p.doneAr, p.doneEn);
  const bid = p.source === "behance" ? behanceId(p.url) : null;
  return (
    <>
      <header><div className="wrap"><nav>
        <Link href={"/" + lang}><img src="/logo.png" alt="Ahmed Nasser - Graphic Designer logo" /></Link>
        <ul><li><Link href={`/${lang}#work`}>{t("pj_back")}</Link></li></ul>
        <Link className="lang" href={`/${other}/work/${slug}`} hrefLang={other}>{other === "en" ? "EN" : "عربي"}</Link>
        <Link className="btn main" href={`/${lang}#contact`}>{t("n_cta")}</Link>
      </nav></div></header>
      <main>
        <section className="sec pj"><div className="wrap">
          <div className="eyebrow">{t("f_" + p.cat)}</div>
          <h1 dir="auto">{name}</h1>
          {p.url && <div className="pj-act"><a className="btn main" href={p.url} target="_blank" rel="noopener noreferrer">{t("btn_" + p.source)} ↗</a></div>}
          {(brief || done) && <div className="pj-txt">
            {brief && <div><h2>{t("pj_brief")}</h2><p dir="auto">{brief}</p></div>}
            {done && <div><h2>{t("pj_done")}</h2><p dir="auto">{done}</p></div>}
          </div>}
          {(p.gallery || []).length > 0 ? (
            <div className="frame">
              <div className="frame-h">{t("pj_frame")}</div>
              <div className="frame-imgs">{p.gallery.map((g, i) => <img key={g.src} src={g.src} alt={g.alt || `${name} - ${i + 1}`} {...(g.w && g.h ? { width: g.w, height: g.h } : {})} loading={i < 2 ? "eager" : "lazy"} />)}</div>
            </div>
          ) : bid ? (
            <div className="frame">
              <div className="frame-h">{t("pj_frame")}</div>
              <iframe src={`https://www.behance.net/embed/project/${bid}?ilo0=1`} title={name} loading="lazy" allowFullScreen allow="clipboard-write" referrerPolicy="strict-origin-when-cross-origin" />
            </div>
          ) : p.cover ? (
            <div className="frame"><img src={p.cover} alt={name} /></div>
          ) : null}
          {p.msg && <div className="chat">
            <div className="chat-h"><span>{p.msgName || t("pj_client")}</span><small>{t("pj_msg")}</small></div>
            <div className="chat-b"><div className="bub" dir="auto">{p.msg}</div></div>
          </div>}
        </div></section>
        <section className="band" id="contact"><div className="wrap">
          <h2>{t("ct_h")}</h2><p>{t("ct_p")}</p>
          <div className="row"><a className="btn dark" href={CONTACT.whatsapp}>{t("b_wa2")}</a><a className="btn" href={"mailto:" + CONTACT.email}>{CONTACT.email}</a></div>
        </div></section>
      </main>
      <footer><div className="wrap">
        <div className="fg"><div><img src="/logo.png" alt="Ahmed Nasser" /></div>
          <div><h3>{t("ft_soc")}</h3>{CONTACT.social.map(([n, u]) => <a key={n} href={u} rel="noopener noreferrer">{n}</a>)}</div></div>
        <div className="cp">© {new Date().getFullYear()} Ahmed Nasser</div>
      </div></footer>
    </>
  );
}
