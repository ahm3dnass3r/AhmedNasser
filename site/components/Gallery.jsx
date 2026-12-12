"use client";
import { useRef, useState } from "react";

// عارض صور المشروع: الصورة الكبيرة + قايمة أسماء جنبها. الضغط على أي اسم بيعرض صورته.
// كل الصور موجودة في الـHTML (مش مخفية بـdisplay:none) عشان جوجل يشوفها.
export default function Gallery({ images, name, title, rtl, prev, next, fallback }) {
  const [a, setA] = useState(0);
  const n = images.length, tx = useRef(null), dir = rtl ? -1 : 1;
  const go = (d) => setA((x) => (x + d + n) % n);
  const cap = (g) => g.name || g.alt || "";
  const alt = (g, i) => cap(g) || `${name} - ${i + 1}`;
  const first = images[0], ratio = first.w && first.h ? `${first.w} / ${first.h}` : "4 / 3";
  const onKey = (e) => { if (e.key === "ArrowRight") go(dir); else if (e.key === "ArrowLeft") go(-dir); };
  const onEnd = (e) => {
    if (tx.current == null) return;
    const dx = e.changedTouches[0].clientX - tx.current; tx.current = null;
    if (Math.abs(dx) < 40) return;
    go(rtl ? (dx > 0 ? 1 : -1) : (dx < 0 ? 1 : -1));
  };
  return (
    <div className="pj-gal">
      <div className="frame">
        <div className="frame-h">{title}</div>
        <div className="gv" style={{ aspectRatio: ratio }} tabIndex={0} onKeyDown={onKey} onTouchStart={(e) => { tx.current = e.touches[0].clientX; }} onTouchEnd={onEnd}>
          {images.map((g, i) => <img key={g.src} className={i === a ? "on" : ""} src={g.src} alt={alt(g, i)} {...(g.w && g.h ? { width: g.w, height: g.h } : {})} loading={i === 0 ? "eager" : "lazy"} />)}
        </div>
        <div className="gbar">
          <button onClick={() => go(-1)} aria-label={prev}>{rtl ? "→" : "←"}</button>
          <div className="gprog"><i style={{ width: ((a + 1) / n) * 100 + "%" }} /></div>
          <span className="gct">{a + 1} / {n}</span>
          <button onClick={() => go(1)} aria-label={next}>{rtl ? "←" : "→"}</button>
        </div>
      </div>
      <div className="gcaps">{images.map((g, i) => <button key={g.src} className={i === a ? "on" : ""} onClick={() => setA(i)} aria-current={i === a}><b>{String(i + 1).padStart(2, "0")}</b>{cap(g) || `${fallback} ${i + 1}`}</button>)}</div>
    </div>
  );
}
