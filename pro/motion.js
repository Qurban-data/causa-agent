/* CAUSA — hərəkət qatı (motion layer)
   Mövcud tətbiq məntiqinə toxunmur: yalnız DOM-a dekorativ elementlər əlavə edir.
   ?still=1 — animasiyaları dondurur (sabit screenshot üçün). */
(function () {
  "use strict";
  const RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => Array.from(r.querySelectorAll(s));
  const lang = () => { const b = q("#langSel button.on"); return b ? b.dataset.l : "az"; };

  if (/[?&]still=1/.test(location.search)) document.body.classList.add("mx-still");

  /* 1. Arxa fon */
  const main = q("main");
  if (main && !q(".mx-bg", main) && !RM) {
    const bg = document.createElement("div");
    bg.className = "mx-bg"; bg.setAttribute("aria-hidden", "true");
    bg.innerHTML = '<div class="mx-grid"></div><i class="mx-orb o1"></i><i class="mx-orb o2"></i><i class="mx-orb o3"></i>';
    main.prepend(bg);
  }

  /* 2. Başlıqda CANLI nişanı + saat */
  const ttl = q(".ttl0");
  let live = null;
  if (ttl) {
    live = document.createElement("span");
    live.className = "mx-live"; live.setAttribute("aria-hidden", "true");
    live.innerHTML = '<i></i><span class="mx-lt"></span><b class="mx-clock"></b>';
    ttl.appendChild(live);
  }
  function tickLive() {
    if (!live) return;
    const d = new Date(), p = n => String(n).padStart(2, "0");
    const en = lang() === "en", lt = q(".mx-lt", live), html = (en ? "LIVE" : "CANLI") + '<span class="mx-sub"> · AI ' + (en ? "monitoring" : "monitorinq") + "</span>";
    if (lt.innerHTML !== html) lt.innerHTML = html;
    q(".mx-clock", live).textContent = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  }
  tickLive(); setInterval(tickLive, 1000);

  if (RM) return;

  /* 3. Dekorativ elementləri yenidən render-dən sonra da yerində saxla */
  function ensure(el, cls, setup) {
    if (!el || q(":scope > ." + cls, el)) return;
    const n = document.createElement("i"); n.className = cls; n.setAttribute("aria-hidden", "true");
    if (setup) setup(n);
    el.prepend(n);
  }
  function decorate() {
    qa(".exec .xt").forEach((c, i) => ensure(c, "mx-sheen", n => n.style.setProperty("--d", (i * 0.9) + "s")));
    const k = q("#kpicard, .kpicard");
    if (k) ensure(k, "mx-scan", n => {
      const svg = q(".kpi svg", k);
      if (svg) {
        const kr = k.getBoundingClientRect(), sr = svg.getBoundingClientRect(), sc = kr.width / k.offsetWidth || 1;
        n.style.setProperty("--mx-s0", ((sr.left - kr.left) / sc - 120) + "px");
        n.style.setProperty("--mx-s1", ((sr.right - kr.left) / sc - 120) + "px");
      }
    });
    qa("#heat .hc").forEach(c => {
      const m = getComputedStyle(c).backgroundColor.match(/\d+/g);
      const crit = m && +m[0] > 170 && +m[1] < 110 && +m[2] < 110;
      c.classList.toggle("mx-crit", !!crit);
    });
  }
  let raf = 0;
  const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; decorate(); }); };
  const stage = q("#stage") || document.body;
  new MutationObserver(muts => {
    if (muts.every(m => m.target.classList && (m.target.classList.contains("mx-clock") || m.target.classList.contains("mx-lt")))) return;
    schedule();
  }).observe(stage, { childList: true, subtree: true });
  window.addEventListener("resize", () => { const s = q(".mx-scan"); if (s) s.remove(); schedule(); });
  decorate();

  /* 4. Kursoru izləyən işıq (stage miqyaslansa da faizlə işləyir) */
  let hot = null;
  document.addEventListener("pointermove", e => {
    const card = e.target.closest && e.target.closest(".screen.on .card");
    if (card !== hot) hot = card;
    if (!card) return;
    ensure(card, "mx-glow");
    const g = q(":scope > .mx-glow", card), r = card.getBoundingClientRect();
    g.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
    g.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
  }, { passive: true });
})();
