"use client";
import { useEffect, useState } from "react";
import { GROUPS, SOURCES, COUNTRIES } from "@/lib/config";
import { T } from "@/lib/i18n";

const Y = "#F9B50B";
const css = `
.ad{max-width:980px;margin:0 auto;padding:20px 16px 120px;font-size:16px}
.ad h1{font-size:26px;margin:0}.ad h2{font-size:20px;margin:24px 0 10px}
.ad input,.ad select,.ad textarea{width:100%;background:#151515;color:#fff;border:1px solid #333;padding:9px 12px;font:inherit;border-radius:6px}
.ad input:focus,.ad select:focus,.ad textarea:focus{outline:2px solid ${Y}}
.ad label{display:block;font-size:13px;color:#aaa;margin-bottom:4px}
.ad button{font:inherit;cursor:pointer;border:1px solid #444;background:#1a1a1a;color:#fff;padding:8px 16px;border-radius:6px}
.ad button:hover{border-color:${Y};color:${Y}}.ad .pri{background:${Y};color:#000;border-color:${Y};font-weight:700}.ad .pri:hover{background:#fff;color:#000}
.ad .danger:hover{border-color:#f55;color:#f55}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:end}.row>*{flex:1;min-width:150px}.row>.s{flex:0 0 auto;min-width:0}
.card{border:1px solid #2a2a2a;background:#111;padding:14px;border-radius:10px;margin-bottom:12px;display:grid;gap:12px}
.tabs{display:flex;gap:8px;margin:18px 0}.tabs button[data-on="1"]{background:${Y};color:#000;border-color:${Y};font-weight:700}
.prev{background:#000;border:1px dashed #444;border-radius:8px;display:grid;place-items:center;min-height:110px;padding:10px}
.prev img{max-height:90px;max-width:100%;object-fit:contain}.cv img{max-height:120px;border-radius:6px}
.bar{position:fixed;bottom:0;inset-inline:0;background:#0a0a0acc;backdrop-filter:blur(10px);border-top:1px solid #2a2a2a;padding:12px 16px;display:flex;gap:12px;align-items:center;justify-content:center}
.msg{color:${Y}}.hint{color:#888;font-size:13px}
`;
const uid = () => Math.random().toString(36).slice(2, 10);
const move = (a, i, d) => { const b = [...a], j = i + d; if (j < 0 || j >= b.length) return b; [b[i], b[j]] = [b[j], b[i]]; return b; };

// تحويل اللوجو لنسخة بيضا موحّدة (بيشيل الخلفية تلقائياً) أو بيرجّع الأصل
async function convertLogo(file, mode) {
  if (mode === "original") return file;
  const bmp = await createImageBitmap(file);
  const sc = Math.min(1, 700 / Math.max(bmp.width, bmp.height)), w = Math.round(bmp.width * sc), h = Math.round(bmp.height * sc);
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(bmp, 0, 0, w, h);
  const img = x.getImageData(0, 0, w, h), d = img.data;
  const px = (i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2], d[i * 4 + 3]];
  const corners = [0, w - 1, (h - 1) * w, h * w - 1].map(px);
  const transparent = corners.every((p) => p[3] < 30);
  let nearWhite = 0;
  for (let i = 0; i < w * h; i++) { const o = i * 4; if (d[o + 3] > 200 && d[o] > 240 && d[o + 1] > 240 && d[o + 2] > 240) nearWhite++; }
  const useAlpha = transparent && nearWhite / (w * h) < 0.2;
  const bg = transparent ? [255, 255, 255] : corners[0].slice(0, 3);
  const A = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    if (useAlpha) { A[i] = d[o + 3]; continue; }
    const af = d[o + 3] / 255;
    const r = d[o] * af + 255 * (1 - af), g = d[o + 1] * af + 255 * (1 - af), b = d[o + 2] * af + 255 * (1 - af);
    const L = 0.299 * Math.abs(r - bg[0]) + 0.587 * Math.abs(g - bg[1]) + 0.114 * Math.abs(b - bg[2]);
    A[i] = L < 10 ? 0 : Math.min(255, L * 2.2);
  }
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) if (A[yy * w + xx] > 20) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
  if (x1 <= x0 || y1 <= y0) throw new Error("مقدرتش أفصل الشعار عن الخلفية. جرّب خيار الألوان الأصلية.");
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1, out = x.createImageData(cw, ch);
  for (let yy = 0; yy < ch; yy++) for (let xx = 0; xx < cw; xx++) { const o = (yy * cw + xx) * 4; out.data[o] = out.data[o + 1] = out.data[o + 2] = 255; out.data[o + 3] = A[(yy + y0) * w + (xx + x0)]; }
  const c2 = document.createElement("canvas"); c2.width = cw; c2.height = ch; c2.getContext("2d").putImageData(out, 0, 0);
  const s2 = Math.min(1, 520 / Math.max(cw, ch)), c3 = document.createElement("canvas"); c3.width = Math.round(cw * s2); c3.height = Math.round(ch * s2);
  c3.getContext("2d").drawImage(c2, 0, 0, c3.width, c3.height);
  return await new Promise((r) => c3.toBlob((b) => r(new File([b], "logo.png", { type: "image/png" })), "image/png"));
}
// بيصغّر الصورة (عرض أقصى 1600) ويحوّلها WebP عشان الرفع يبقى سريع والموقع خفيف
async function compressImage(file) {
  const bmp = await createImageBitmap(file);
  const sc = Math.min(1, 1600 / bmp.width, 4000 / bmp.height), w = Math.round(bmp.width * sc), h = Math.round(bmp.height * sc);
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  c.getContext("2d").drawImage(bmp, 0, 0, w, h);
  const blob = await new Promise((r) => c.toBlob(r, "image/webp", 0.82));
  return { file: new File([blob], "img.webp", { type: "image/webp" }), w, h };
}
async function upload(file, folder) {
  const f = new FormData(); f.append("file", file); f.append("folder", folder);
  const r = await fetch("/api/admin/upload", { method: "POST", body: f }); const j = await r.json();
  if (!j.ok) throw new Error(j.error || "فشل الرفع"); return j.url;
}

export default function Admin() {
  const [authed, setAuthed] = useState(null), [pw, setPw] = useState(""), [data, setData] = useState(null);
  const [tab, setTab] = useState("clients"), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const [modes, setModes] = useState({});

  useEffect(() => { fetch("/api/admin/me").then(async (r) => { if (r.ok) { setData((await r.json()).data); setAuthed(true); } else setAuthed(false); }); }, []);
  const login = async () => {
    const r = await fetch("/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: pw }) });
    if (!r.ok) return setMsg("كلمة السر غلط");
    const me = await fetch("/api/admin/me"); setData((await me.json()).data); setAuthed(true); setMsg("");
  };
  const save = async () => {
    setBusy(true); setMsg("");
    const r = await fetch("/api/admin/save", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
    setBusy(false); setMsg(r.ok ? "اتحفظ ✔ والموقع هيتحدّث خلال دقيقة" : "فشل الحفظ");
  };
  const set = (key, i, patch) => setData((d) => ({ ...d, [key]: d[key].map((x, j) => (j === i ? { ...x, ...patch } : x)) }));
  const del = (key, i) => confirm("متأكد من الحذف؟") && setData((d) => ({ ...d, [key]: d[key].filter((_, j) => j !== i) }));
  const mv = (key, i, dir) => setData((d) => ({ ...d, [key]: move(d[key], i, dir) }));
  const pickLogo = async (i, file) => {
    if (!file) return; setMsg("بجهّز الشعار...");
    try { const f = await convertLogo(file, modes[data.clients[i].id] || "white"); set("clients", i, { logo: await upload(f, "logos") }); setMsg("الشعار اتحدّث، متنساش تحفظ"); } catch (e) { setMsg(e.message); }
  };
  const pickCover = async (i, file) => { if (!file) return; setMsg("برفع الغلاف..."); try { set("projects", i, { cover: await upload(file, "covers") }); setMsg("الغلاف اتحدّث، متنساش تحفظ"); } catch (e) { setMsg(e.message); } };
  const addGallery = async (i, files) => {
    if (!files || !files.length) return; setMsg("برفع الصور... استنى لحد ما تخلص");
    try {
      const add = [];
      for (const f of [...files]) { const { file, w, h } = await compressImage(f); add.push({ src: await upload(file, "gallery"), alt: "", w, h }); }
      setData((d) => ({ ...d, projects: d.projects.map((x, j) => (j === i ? { ...x, gallery: [...(x.gallery || []), ...add].slice(0, 12) } : x)) }));
      setMsg("الصور اتضافت، متنساش تحفظ");
    } catch (e) { setMsg(e.message); }
  };
  const setGal = (i, j, patch) => set("projects", i, { gallery: data.projects[i].gallery.map((g, k) => (k === j ? { ...g, ...patch } : g)) });
  const mvGal = (i, j, d) => set("projects", i, { gallery: move(data.projects[i].gallery, j, d) });
  const delGal = (i, j) => set("projects", i, { gallery: data.projects[i].gallery.filter((_, k) => k !== j) });
  const fetchCover = async (i) => {
    setMsg("بحاول أسحب الغلاف...");
    const r = await fetch("/api/admin/fetch-cover", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: data.projects[i].url }) }); const j = await r.json();
    if (j.ok) { set("projects", i, { cover: j.url, ...(data.projects[i].titleEn ? {} : { titleEn: j.title, titleAr: j.title }) }); setMsg("الغلاف اتسحب، متنساش تحفظ"); } else setMsg(j.error);
  };

  if (authed === null) return <div className="ad"><style>{css}</style>...</div>;
  if (!authed) return (
    <div className="ad" style={{ maxWidth: 380, paddingTop: 80 }}><style>{css}</style>
      <h1>لوحة التحكم</h1><h2>كلمة السر</h2>
      <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && login()} autoFocus />
      <p className="msg">{msg}</p><button className="pri" onClick={login}>دخول</button>
    </div>);

  const auto = { countries: new Set(data.clients.map((c) => c.countryEn.trim().toLowerCase()).filter(Boolean)).size, clients: data.clients.length, projects: data.projects.length };
  const Btns = ({ k, i, n }) => (<div className="row" style={{ justifyContent: "flex-end" }}><button className="s" onClick={() => mv(k, i, -1)} disabled={i === 0}>↑</button><button className="s" onClick={() => mv(k, i, 1)} disabled={i === n - 1}>↓</button><button className="s danger" onClick={() => del(k, i)}>حذف</button></div>);

  return (
    <div className="ad"><style>{css}</style>
      <div className="row" style={{ alignItems: "center" }}><h1>لوحة التحكم</h1><div className="s"><a href="/ar" target="_blank" style={{ color: Y }}>فتح الموقع ↗</a></div>
        <div className="s"><button onClick={async () => { await fetch("/api/login", { method: "DELETE" }); setAuthed(false); }}>خروج</button></div></div>
      <div className="tabs">{[["clients", "العملاء"], ["projects", "المشاريع"], ["stats", "الأرقام"]].map(([k, l]) => <button key={k} data-on={tab === k ? 1 : 0} onClick={() => setTab(k)}>{l}</button>)}</div>

      {tab === "clients" && <>
        {data.clients.map((c, i) => (
          <div className="card" key={c.id}>
            <div className="row">
              <div><label>الاسم بالعربي</label><input value={c.nameAr} onChange={(e) => set("clients", i, { nameAr: e.target.value })} /></div>
              <div><label>الاسم بالإنجليزي</label><input value={c.nameEn} onChange={(e) => set("clients", i, { nameEn: e.target.value })} /></div>
            </div>
            <div className="row">
              <div><label>اختار دولة (أو اكتب بنفسك)</label>
                <select value="" onChange={(e) => { const k = COUNTRIES[+e.target.value]; if (k) set("clients", i, { countryAr: k.ar, countryEn: k.en }); }}><option value="">— اختار —</option>{COUNTRIES.map((k, j) => <option key={j} value={j}>{k.ar} / {k.en}</option>)}</select></div>
              <div><label>الدولة بالعربي</label><input value={c.countryAr} onChange={(e) => set("clients", i, { countryAr: e.target.value })} /></div>
              <div><label>الدولة بالإنجليزي</label><input value={c.countryEn} onChange={(e) => set("clients", i, { countryEn: e.target.value })} /></div>
            </div>
            <div className="row">
              <div className="prev">{c.logo ? <img src={c.logo} alt="" /> : <span className="hint">مفيش شعار</span>}</div>
              <div><label>الشعار (PNG / JPG / أي خلفية)</label><input type="file" accept="image/*" onChange={(e) => pickLogo(i, e.target.files[0])} />
                <label style={{ marginTop: 8 }}>المعالجة</label>
                <select value={modes[c.id] || "white"} onChange={(e) => setModes({ ...modes, [c.id]: e.target.value })}><option value="white">أبيض موحّد (يشيل الخلفية) — الأنسب</option><option value="original">ألوانه الأصلية (من غير تعديل)</option></select>
                <p className="hint">اختار المعالجة قبل ما ترفع الملف.</p></div>
            </div>
            <Btns k="clients" i={i} n={data.clients.length} />
          </div>))}
        <button className="pri" onClick={() => setData((d) => ({ ...d, clients: [...d.clients, { id: uid(), nameAr: "", nameEn: "", countryAr: "", countryEn: "", logo: "" }] }))}>+ إضافة عميل</button>
      </>}

      {tab === "projects" && <>
        {data.projects.map((p, i) => (
          <div className="card" key={p.id}>
            <div className="row">
              <div><label>العنوان بالعربي</label><input value={p.titleAr} onChange={(e) => set("projects", i, { titleAr: e.target.value })} /></div>
              <div><label>العنوان بالإنجليزي</label><input value={p.titleEn} onChange={(e) => set("projects", i, { titleEn: e.target.value })} /></div>
            </div>
            <div className="row">
              <div><label>القسم</label><select value={p.cat} onChange={(e) => set("projects", i, { cat: e.target.value })}>
                <optgroup label={T.ar.t_g}>{GROUPS.g.map((k) => <option key={k} value={k}>{T.ar["f_" + k]}</option>)}</optgroup>
                <optgroup label={T.ar.t_w}>{GROUPS.w.map((k) => <option key={k} value={k}>{T.ar["f_" + k]}</option>)}</optgroup></select></div>
              <div><label>المصدر</label><select value={p.source} onChange={(e) => set("projects", i, { source: e.target.value })}>{SOURCES.map((k) => <option key={k} value={k}>{T.ar["src_" + k]}</option>)}</select></div>
            </div>
            <div className="row"><div><label>اللينك (Behance أو الموقع الحي)</label><input dir="ltr" value={p.url} onChange={(e) => set("projects", i, { url: e.target.value })} placeholder="https://" /></div>
              {p.source === "behance" && <div className="s"><button onClick={() => fetchCover(i)}>اسحب الغلاف من اللينك</button></div>}</div>
            <div className="row"><div><label>الرابط المختصر بالإنجليزي (اختياري، حروف إنجليزي وشرطات. لو فاضي بيتاخد من العنوان الإنجليزي)</label><input dir="ltr" value={p.slug || ""} onChange={(e) => set("projects", i, { slug: e.target.value })} placeholder="sercodev-iii" /></div></div>
            <p className="hint">صفحة المشروع بتظهر في جوجل لما تكتب وصف (بالعربي أو الإنجليزي) في الخانات اللي تحت. من غير وصف الصفحة بتتفتح بس مش بتتأرشف.</p>
            <div className="row">
              <div><label>العميل كان طالب إيه؟ (عربي)</label><textarea rows={4} value={p.briefAr || ""} onChange={(e) => set("projects", i, { briefAr: e.target.value })} /></div>
              <div><label>العميل كان طالب إيه؟ (إنجليزي)</label><textarea dir="ltr" rows={4} value={p.briefEn || ""} onChange={(e) => set("projects", i, { briefEn: e.target.value })} /></div>
            </div>
            <div className="row">
              <div><label>إيه اللي عملناه؟ (عربي)</label><textarea rows={4} value={p.doneAr || ""} onChange={(e) => set("projects", i, { doneAr: e.target.value })} /></div>
              <div><label>إيه اللي عملناه؟ (إنجليزي)</label><textarea dir="ltr" rows={4} value={p.doneEn || ""} onChange={(e) => set("projects", i, { doneEn: e.target.value })} /></div>
            </div>
            <div className="row">
              <div><label>رسالة العميل (بنفس لغتها الأصلية)</label><textarea rows={3} value={p.msg || ""} onChange={(e) => set("projects", i, { msg: e.target.value })} /></div>
              <div><label>اسم صاحب الرسالة (واسم شركته لو حابب)</label><input value={p.msgName || ""} onChange={(e) => set("projects", i, { msgName: e.target.value })} /></div>
            </div>
            <div className="row"><div className="prev cv">{p.cover ? <img src={p.cover} alt="" /> : <span className="hint">من غير غلاف</span>}</div>
              <div><label>رفع غلاف يدوي</label><input type="file" accept="image/*" onChange={(e) => pickCover(i, e.target.files[0])} />{p.cover && <button style={{ marginTop: 8 }} onClick={() => set("projects", i, { cover: "" })}>شيل الغلاف</button>}</div></div>
            <div><label>معرض صور المشروع (لحد 12 صورة، بتتصغّر لوحدها). اكتب وصف قصير لكل صورة، ده اللي بيساعد جوجل يفهمها.</label>
              <input type="file" accept="image/*" multiple onChange={(e) => { addGallery(i, e.target.files); e.target.value = ""; }} />
              {(p.gallery || []).map((g, j) => (
                <div className="row" key={g.src} style={{ marginTop: 10 }}>
                  <div className="prev cv" style={{ flex: "0 0 140px" }}><img src={g.src} alt="" /></div>
                  <div><input value={g.alt || ""} onChange={(e) => setGal(i, j, { alt: e.target.value })} placeholder="وصف الصورة (مثال: هوية بصرية لمطعم، بوستر منيو)" /></div>
                  <div className="s row"><button className="s" onClick={() => mvGal(i, j, -1)} disabled={j === 0}>↑</button><button className="s" onClick={() => mvGal(i, j, 1)} disabled={j === (p.gallery || []).length - 1}>↓</button><button className="s danger" onClick={() => delGal(i, j)}>حذف</button></div>
                </div>))}
            </div>
            <Btns k="projects" i={i} n={data.projects.length} />
          </div>))}
        <button className="pri" onClick={() => setData((d) => ({ ...d, projects: [...d.projects, { id: uid(), titleAr: "", titleEn: "", cat: "social", source: "behance", url: "", cover: "" }] }))}>+ إضافة مشروع</button>
      </>}

      {tab === "stats" && <div className="card">
        <p className="hint">سيب الخانة فاضية = العدّ تلقائي. اكتب رقم أو نص (مثلاً 50+) لو عاوز تحدده بنفسك.</p>
        {[["countries", "عدد الدول"], ["clients", "عدد العملاء"], ["projects", "عدد المشاريع"]].map(([k, l]) => (
          <div key={k}><label>{l} (تلقائي دلوقتي: {auto[k]})</label><input value={data.stats[k]} placeholder={String(auto[k])} onChange={(e) => setData((d) => ({ ...d, stats: { ...d.stats, [k]: e.target.value } }))} /></div>))}
      </div>}

      <div className="bar"><button className="pri" disabled={busy} onClick={save}>{busy ? "بحفظ..." : "حفظ ونشر"}</button><span className="msg">{msg}</span></div>
    </div>);
}
