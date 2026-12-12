"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { T } from "@/lib/i18n";
import { GROUPS, CONTACT } from "@/lib/config";
import { slugOf } from "@/lib/project";

const IC = [
  <svg key="1" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.2 6.8h.01" /></svg>,
  <svg key="2" viewBox="0 0 24 24"><path d="M12 3l6 7-6 11-6-11z" /><path d="M12 13v8" /><circle cx="12" cy="10" r="1.6" /></svg>,
  <svg key="3" viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4" /><path d="M12 8l1.8 2.2L16 12l-2.2 1.8L12 16l-1.8-2.2L8 12l2.2-1.8z" /></svg>,
  <svg key="4" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M10 13l-2 2 2 2M14 13l2 2-2 2" /></svg>,
];
const TOOLS = ["Photoshop", "Illustrator", "Figma", "HTML", "CSS", "JavaScript", "Bootstrap"];
const COLORS = ["#F9B50B", "#fff", "#d9d9d9"];

function Count({ value }) {
  const m = String(value).match(/^(\d+)(.*)$/);
  const [txt, setTxt] = useState(String(value));
  const ref = useRef(null);
  useEffect(() => {
    if (!m) { setTxt(String(value)); return; }
    const n = +m[1], x = m[2];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const f = (t) => { const p = Math.min(1, (t - t0) / 1400), k = 1 - Math.pow(1 - p, 3); setTxt(Math.round(n * k) + x); if (p < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }, { threshold: 0.4 });
    ref.current && io.observe(ref.current);
    return () => io.disconnect();
  }, [value]);
  return <b ref={ref}>{txt}</b>;
}

export default function Site({ lang, clients, projects, stats }) {
  const t = (k) => T[lang][k] ?? k;
  const [tab, setTab] = useState("g");
  const [sub, setSub] = useState("all");
  const pick = (ar, en) => (lang === "ar" ? ar || en : en || ar);
  const listOf = (g) => projects.filter((p) => GROUPS[g].includes(p.cat) && (g !== tab || sub === "all" || p.cat === sub));
  const other = lang === "ar" ? "en" : "ar";
  const cl = new Intl.ListFormat(lang, { style: "long", type: "conjunction" })
    .format([...new Set(clients.map((c) => pick(c.countryAr, c.countryEn)).filter(Boolean))]);

  useEffect(() => {
    document.documentElement.classList.add("js");
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15 });
    document.querySelectorAll(".rv").forEach((e) => io.observe(e));
    const links = [...document.querySelectorAll("nav ul a")];
    const sp = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-45% 0px -50% 0px" });
    ["about", "services", "work", "clients", "faq"].forEach((id) => { const el = document.getElementById(id); el && sp.observe(el); });
    const bar = document.getElementById("bar"), hero = document.querySelector(".hero");
    const onScroll = () => { const h = document.documentElement; bar.style.width = (scrollY / (h.scrollHeight - innerHeight)) * 100 + "%"; };
    const onMove = (e) => {
      const s = e.target.closest && e.target.closest(".spot");
      if (s) {
        const r = s.getBoundingClientRect();
        s.style.setProperty("--mx", e.clientX - r.left + "px"); s.style.setProperty("--my", e.clientY - r.top + "px");
        if (s.classList.contains("cl") && e.pointerType === "mouse") {
          const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          s.style.transform = `perspective(700px) rotateX(${-y * 12}deg) rotateY(${x * 12}deg) translateY(-6px)`;
        }
      }
      const r = hero.getBoundingClientRect();
      if (e.clientY >= r.top && e.clientY <= r.bottom) { hero.style.setProperty("--px", (e.clientX / innerWidth - 0.5).toFixed(3)); hero.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3)); }
    };
    const onOut = (e) => { const c = e.target.closest && e.target.closest(".cl"); if (c && !c.contains(e.relatedTarget)) c.style.transform = ""; };
    const onDown = (e) => {
      const el = e.target.closest(".btn,.seg button,.chips button,.lang,.card"); if (!el) return;
      const r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, x = document.createElement("span");
      x.className = "rip"; x.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      el.appendChild(x); setTimeout(() => x.remove(), 700);
    };
    addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointermove", onMove); document.addEventListener("pointerout", onOut); document.addEventListener("pointerdown", onDown);
    return () => { io.disconnect(); sp.disconnect(); removeEventListener("scroll", onScroll); document.removeEventListener("pointermove", onMove); document.removeEventListener("pointerout", onOut); document.removeEventListener("pointerdown", onDown); };
  }, []);

  const stat = [["countries", "st1"], ["clients", "st2"], ["projects", "st4"]];
  return (
    <>
      <div className="bar" id="bar" />
      <header><div className="wrap"><nav>
        <img src="/logo.png" alt="Ahmed Nasser - Graphic Designer logo" onClick={() => scrollTo({ top: 0 })} />
        <ul>{[["about", "n_about"], ["services", "n_srv"], ["work", "n_work"], ["clients", "n_cl"], ["faq", "n_faq"]].map(([id, k]) => <li key={id}><a href={"#" + id}>{t(k)}</a></li>)}</ul>
        <Link className="lang" href={"/" + other} hrefLang={other} scroll={false}>{other === "en" ? "EN" : "عربي"}</Link>
        <a className="btn main" href="#contact">{t("n_cta")}</a>
      </nav></div></header>
      <main>
        <section className="hero"><div className="big" aria-hidden="true">AHMED NASSER</div>
          <div className="wrap hg">
            <div className="txt">
              <div className="pill">{[...new Set(clients.map((c) => pick(c.countryAr, c.countryEn)).filter(Boolean))].map((c) => <span key={c}>{c}</span>)}</div>
              <h1><span>{t("h1a")}</span><span className="y">{t("h1b")}</span></h1>
              <p>{t("hsub")}</p>
              <div className="row"><a className="btn main" href="#work">{t("b_work")}</a><a className="btn" href={CONTACT.whatsapp}>{t("b_wa")}</a></div>
            </div>
            <div className="me"><img src="/me.webp" alt="أحمد ناصر | Ahmed Nasser" /><span className="chip a">Branding</span><span className="chip b">UI / UX</span><span className="chip c">Front-End</span></div>
          </div></section>

        <section className="wrap stats rv">{stat.map(([k, l]) => <div key={k}><Count value={stats[k]} /><span>{t(l)}</span></div>)}<div><Count value="2" /><span>{t("st3")}</span></div></section>

        

        <section className="sec" id="about"><div className="wrap about">
          <div className="rv"><div className="eyebrow">01 / {t("n_about")}</div><h2>{t("ab_h")}</h2><p>{t("ab_p1")}</p><p>{t("ab_p2")}</p><div className="tools">{TOOLS.map((x) => <span key={x}>{x}</span>)}</div></div>
          <ul className="creds rv">{["cr1", "cr2", "cr3", "cr4"].map((k) => <li className="spot" key={k}>{t(k)}</li>)}</ul>
        </div></section>

        <section className="sec" id="services"><div className="wrap">
          <div className="eyebrow rv">02 / {t("n_srv")}</div><h2 className="rv">{t("sv_h")}</h2><p className="lead rv">{t("sv_p")}</p>
          <div className="srv rv">{[1, 2, 3, 4].map((i) => <div className="spot" style={{ "--i": i - 1 }} key={i}><span className="ic">{IC[i - 1]}</span><h3>{t("s" + i)}</h3><p>{t("s" + i + "p")}</p></div>)}</div>
        </div></section>

       

        <section className="sec" id="work"><div className="wrap">
          <div className="eyebrow rv">03 / {t("n_work")}</div><h2 className="rv">{t("wk_h")}</h2><p className="lead rv">{t("wk_p")}</p>
          <div className="seg" data-i={tab === "g" ? 0 : 1} role="tablist"><span className="th" />
            {[["g", "t_g", <svg key="g" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><circle cx="8.5" cy="10" r="1.2" /><circle cx="12" cy="7.5" r="1.2" /><circle cx="15.5" cy="10" r="1.2" /><path d="M12 21c-2 0-2-2-1-3s0-2-2-2" /></svg>],
              ["w", "t_w", <svg key="w" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M10 13l-2 2 2 2M14 13l2 2-2 2" /></svg>]].map(([k, l, ic]) => (
              <button key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setSub("all"); }}>{ic}<span>{t(l)}</span></button>))}
          </div>
          <div className="chips">{["all", ...GROUPS[tab]].map((x) => <button key={tab + x} aria-pressed={x === sub} onClick={() => setSub(x)}>{t("f_" + x)}</button>)}</div>
          {["g", "w"].map((g) => (
            <div className="grid" key={g} hidden={g !== tab}>{listOf(g).map((p, i) => {
              const name = pick(p.titleAr, p.titleEn), hasPage = p.url || p.briefAr || p.briefEn;
              const inner = (<>
                <div className="cw"><div className="cover" style={{ background: COLORS[i % 3] }}>{p.cover ? <img src={p.cover} alt={name} loading="lazy" /> : <span aria-hidden="true">{(name || "?")[0]}</span>}</div><span className="go" aria-hidden="true">↗</span></div>
                <div className="t"><h3 dir="auto">{name}</h3><small><span>{t("f_" + p.cat)}</span><span className="src">{t("src_" + p.source)}</span></small></div>
              </>);
              return hasPage
                ? <Link key={g + sub + p.id} className="card spot" style={{ "--i": i }} href={`/${lang}/work/${slugOf(p, projects)}`}>{inner}</Link>
                : <a key={g + sub + p.id} className="card spot" style={{ "--i": i }} href="#" onClick={(e) => e.preventDefault()}>{inner}</a>;
            })}</div>
          ))}
        </div></section>


        <section className="sec" id="clients"><div className="wrap">
          <div className="eyebrow rv">04 / {t("n_cl")}</div><h2 className="rv">{t("cl_h")}</h2><p className="lead rv">{t("cl_p")}</p>
          <div className="cls rv">{clients.map((c, i) => (
            <div className="cl spot" style={{ "--i": i }} key={c.id}>
              <div className="lg"><img src={c.logo} alt={pick(c.nameAr, c.nameEn)} loading="lazy" /></div>
              <div><b dir="auto">{pick(c.nameAr, c.nameEn)}</b><small>{pick(c.countryAr, c.countryEn)}</small></div>
            </div>))}</div>
        </div></section>
        
         <section className="sec" id="process"><div className="wrap">
          <div className="eyebrow rv">05 / {t("n_pr")}</div><h2 className="rv">{t("pr_h")}</h2><p className="lead rv">{t("pr_p")}</p>
          <div className="proc rv">{[1, 2, 3, 4].map((i) => <div className="spot" style={{ "--i": i - 1 }} key={i}><span className="node">{i}</span><h3>{t("p" + i)}</h3><p>{t("p" + i + "p")}</p></div>)}</div>
        </div></section>

        
        <section className="sec" id="faq"><div className="wrap">
          <div className="eyebrow rv">06 / {t("n_faq")}</div><h2 className="rv">{t("fq_h")}</h2>
          <div className="faq rv">{[1, 2, 3, 4].map((i) => <details key={i}><summary>{t("q" + i)}</summary><p>{t("a" + i).replace("{c}", cl)}</p></details>)}</div>
        </div></section>

        <section className="band" id="contact"><div className="wrap">
          <h2>{t("ct_h")}</h2><p>{t("ct_p")}</p>
          <div className="row"><a className="btn dark" href={CONTACT.whatsapp}>{t("b_wa2")}</a><a className="btn" href={"mailto:" + CONTACT.email}>{CONTACT.email}</a></div>
        </div></section>
      </main>
      <footer><div className="wrap"><div className="fg">
        <div><img src="/logo.png" alt="Ahmed Nasser" /><div style={{ color: "var(--mute)", maxWidth: "24em" }}>{t("ft")}</div></div>
        <div><h3>{t("ft_nav")}</h3>{[["about", "n_about"], ["services", "n_srv"], ["work", "n_work"], ["clients", "n_cl"]].map(([id, k]) => <a key={id} href={"#" + id}>{t(k)}</a>)}</div>
        <div><h3>{t("ft_soc")}</h3>{CONTACT.social.map(([n, u]) => <a key={n} href={u} rel="noopener noreferrer">{n}</a>)}</div>
      </div><div className="cp">© {new Date().getFullYear()} Ahmed Nasser</div></div></footer>
    </>
  );
}
