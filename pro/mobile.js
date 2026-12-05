/* CAUSA — telefon düzümü üçün köməkçi (iOS + Android)
   Tətbiq məntiqinə toxunmur: Menyu düyməsi, başlıqda loqo, zavod seçicisini menyuya köçürür. */
(function () {
  "use strict";
  const q = (s, r = document) => r.querySelector(s);
  const MQ = matchMedia("(max-width: 900px), (max-height: 500px) and (max-width: 1000px)");
  const lang = () => { const b = q("#langSel button.on"); return b ? b.dataset.l : "az"; };
  const side = q("aside.side"), aux = q(".side .aux"), nav = q("#nav"), ttl = q(".ttl0");
  if (!side || !aux || !nav) return;

  // 1) Menyu düyməsi (tab panelinin sağında)
  const more = document.createElement("button");
  more.className = "mb-more"; more.type = "button"; more.setAttribute("aria-expanded", "false");
  more.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg><span class="mb-ml"></span>';
  const scrim = document.createElement("div"); scrim.className = "mb-scrim";
  const setOpen = on => { document.body.classList.toggle("mb-open", on); more.setAttribute("aria-expanded", String(on)); };
  more.onclick = () => setOpen(!document.body.classList.contains("mb-open"));
  scrim.onclick = () => setOpen(false);
  aux.addEventListener("click", e => { if (e.target.closest(".ib")) setOpen(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") setOpen(false); });

  // 2) Başlıqda kiçik loqo
  const mark = q(".side .cmark");
  let hMark = null;
  if (mark && ttl) { hMark = mark.cloneNode(true); hMark.classList.add("mb-mark"); hMark.removeAttribute("aria-label"); hMark.setAttribute("aria-hidden", "true"); }

  // 3) Zavod seçicisi: telefonda menyuya köçür (eyni element — hadisələr itmir)
  const pk = q("header .pk"), pkHome = pk && pk.parentNode, pkNext = pk && pk.nextSibling;
  const pkWrap = document.createElement("div"); pkWrap.className = "mb-pk";

  // tab paneli üçün qısa adlar (AZ / EN)
  const SHORT = { 0: ["Dashboard", "Dashboard"], 4: ["3D Twin", "3D Twin"], 1: ["AI Analiz", "AI Analysis"], 2: ["Nəticə", "Findings"], 3: ["ROI", "ROI"], 5: ["Avadanlıq", "Equipment"], 6: ["CEO", "CEO"], 7: ["Data axını", "Data flow"] };
  function label() {
    const en = lang() === "en";
    q(".mb-ml", more).textContent = en ? "Menu" : "Menyu";
    nav.querySelectorAll("button[data-s]").forEach(b => {
      let s = b.querySelector(".mb-short");
      if (!s) { s = document.createElement("em"); s.className = "mb-short"; b.appendChild(s); }
      const v = SHORT[b.dataset.s]; s.textContent = v ? v[en ? 1 : 0] : "";
    });
  }
  function apply() {
    const m = MQ.matches;
    if (m) {
      if (!more.isConnected) side.appendChild(more);
      if (!scrim.isConnected) document.body.appendChild(scrim);
      if (hMark && !hMark.isConnected) ttl.prepend(hMark);
      if (pk && pk.parentNode !== pkWrap) { pkWrap.appendChild(pk); aux.prepend(pkWrap); }
      document.documentElement.classList.add("mb");
    } else {
      setOpen(false); more.remove(); scrim.remove(); if (hMark) hMark.remove();
      if (pk && pk.parentNode === pkWrap) { pkHome.insertBefore(pk, pkNext); pkWrap.remove(); }
      document.documentElement.classList.remove("mb");
    }
    label();
  }
  (MQ.addEventListener ? MQ.addEventListener("change", apply) : MQ.addListener(apply));
  apply();
  const ls = q("#langSel"); if (ls) ls.addEventListener("click", () => setTimeout(label, 0));

  // 4) Ekran dəyişəndə səhifənin yuxarısına qayıt
  new MutationObserver(() => { if (MQ.matches) window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" }); })
    .observe(nav, { attributes: true, attributeFilter: ["class"], subtree: true });
})();
