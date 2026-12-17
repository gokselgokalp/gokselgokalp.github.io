(() => {
  const D = window.DATA;
  const IMG = s => `assets/img/${s}.webp`;
  const VID = s => `assets/video/${s}.mp4`;
  const POS = s => `assets/poster/${s}.webp`;
  const $ = (q, el = document) => el.querySelector(q);
  const h = (tag, attrs = {}, html = "") => { const e = document.createElement(tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.innerHTML = html; return e; };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- lightbox ---------- */
  const lb = $("#lb"); let set = [], cur = 0;
  function openLB(items, i) { set = items; cur = i; renderLB(); lb.classList.add("open"); lb.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; }
  function closeLB() { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; $(".lb-media", lb).innerHTML = ""; }
  function renderLB() {
    const it = set[cur], m = $(".lb-media", lb);
    m.innerHTML = it.v ? `<video src="${VID(it.v)}" poster="${POS(it.v)}" controls autoplay playsinline></video>` : `<img src="${IMG(it.s)}" alt="${it.c || ""}">`;
    $("figcaption", lb).textContent = `${it.c || it.t || ""}  ·  ${cur + 1} / ${set.length}`;
  }
  const step = d => { cur = (cur + d + set.length) % set.length; renderLB(); };
  $(".lb-close", lb).onclick = closeLB; $(".lb-prev", lb).onclick = () => step(-1); $(".lb-next", lb).onclick = () => step(1);
  lb.addEventListener("click", e => { if (e.target === lb || e.target.classList.contains("lb-fig")) closeLB(); });
  addEventListener("keydown", e => { if (!lb.classList.contains("open")) return; if (e.key === "Escape") closeLB(); if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
  let tx = 0; lb.addEventListener("touchstart", e => tx = e.touches[0].clientX, { passive: true });
  lb.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });

  const fig = (it, items, i, extra = "") => {
    const f = h("figure", { "data-cursor": "Büyüt", class: extra }, `<img src="${IMG(it.s)}" width="${it.w}" height="${it.h}" alt="${it.c || ""}" loading="lazy" decoding="async">${it.c ? `<span class="cap">${it.c}</span>` : ""}`);
    f.addEventListener("click", () => openLB(items, i));
    return f;
  };

  /* ---------- hero ring: cards around the logo, grow on hover ---------- */
  const ring = $("#ring");
  const ringItems = [
    { s: "cs-cephe", c: "Clinic Suadiye · tabela" }, { v: "gta-istanbul", c: "AI konsept · GTA İstanbul" }, { s: "aes-twopack", c: "Aesthemax · post" },
    { s: "gc-tabela", c: "Geek & Craft · mağaza" }, { s: "gt-logo", c: "Güneş Tekten · monogram" }, { v: "ai-reklam-dolgu-botoks", c: "AI reklam filmi" },
    { s: "vit-kokhucre", c: "Vitality · reklam" }, { s: "cs-kartvizit", c: "Clinic Suadiye · kartvizit" }, { s: "gc-reels-3", c: "Geek & Craft · reels kapağı" },
    { s: "est-gamze", c: "Esteverse · post" }, { v: "gt-intro", c: "Logo animasyonu" }, { s: "bc-rino", c: "Bahattin Çeliköz · post" },
    { s: "cs-ad-ustgoz", c: "Clinic Suadiye · reklam" }, { s: "gc-web-fan", c: "Geek & Craft · web" }, { s: "aes-karin-germe", c: "Aesthemax · post" },
    { v: "gta-gameplay", c: "AI konsept · Mission" }, { s: "robot-banner", c: "Robot Abi · kanal kimliği" }, { s: "aes-yilbasi", c: "Aesthemax · yılbaşı" },
    { s: "cs-resepsiyon", c: "Clinic Suadiye · resepsiyon" }, { s: "lysia-logo", c: "Lysia Clinic · logo" }, { s: "gc-ambalaj", c: "Geek & Craft · ambalaj" },
    { v: "yeni-2", c: "Reels · dövme süreci" }, { s: "bh-adidas", c: "Adidas · konsept" }, { v: "yd-alex", c: "Hasta hikâyesi · Alex" },
  ];
  const lbRing = ringItems.map(it => it.v ? { v: it.v, t: it.c } : { s: it.s, c: it.c });
  const cards = ringItems.map((it, i) => {
    const el = h("div", { class: "card", "data-cursor": it.v ? "İzle" : "Büyüt" },
      `<img src="${it.v ? POS(it.v) : IMG(it.s)}" alt="${it.c}" ${i > 12 ? 'loading="lazy"' : ""}>${it.v ? `<video muted loop playsinline preload="none" data-src="${VID(it.v)}"></video><span class="vb">▶</span>` : ""}<span class="lbl">${it.c}</span>`);
    const vid = $("video", el);
    el.addEventListener("mouseenter", () => {
      ring.classList.add("hovering"); el.classList.add("hot");
      if (vid) { if (!vid.src) vid.src = vid.dataset.src; vid.play().then(() => el.classList.add("playing")).catch(() => {}); }
    });
    el.addEventListener("mouseleave", () => { ring.classList.remove("hovering"); el.classList.remove("hot"); if (vid) { vid.pause(); el.classList.remove("playing"); } });
    el.addEventListener("click", () => openLB(lbRing, i));
    ring.appendChild(el);
    setTimeout(() => el.classList.add("on"), 200 + i * 55);
    return el;
  });
  let rot = 0, hoverRing = false, pmx = 0, pmy = 0, smx = 0, smy = 0;
  ring.addEventListener("mouseenter", () => hoverRing = true);
  ring.addEventListener("mouseleave", () => hoverRing = false);
  addEventListener("mousemove", e => { pmx = e.clientX / innerWidth - .5; pmy = e.clientY / innerHeight - .5; });
  function layoutRing() {
    const W = ring.clientWidth, H = ring.clientHeight, mob = W < 760;
    const n = cards.length;
    const rx = W * (mob ? .4 : .41), ry = H * (mob ? .4 : .37);
    const per = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2);
    const cw = Math.min(150, per / n * (mob ? .7 : .8));
    ring.style.setProperty("--cw", cw + "px");
    smx += (pmx - smx) * .05; smy += (pmy - smy) * .05;
    cards.forEach((el, i) => {
      const a = (i / n) * Math.PI * 2 + rot - Math.PI / 2;
      // slight wobble so it feels hand-placed like the reference
      const wob = Math.sin(i * 2.7) * cw * .12;
      const x = W / 2 + Math.cos(a) * (rx + wob) - smx * 30;
      const y = H / 2 + Math.sin(a) * (ry + wob * .6) - smy * 24;
      el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
    });
  }
  (function spin() {
    if (!reduce && !hoverRing) rot += .00045;
    layoutRing();
    requestAnimationFrame(spin);
  })();

  /* role word swap */
  const sw = $(".swap"); const words = sw.dataset.words.split(","); let wi = 0;
  if (!reduce) setInterval(() => { sw.classList.add("out"); setTimeout(() => { wi = (wi + 1) % words.length; sw.textContent = words[wi]; sw.classList.remove("out"); }, 350); }, 2400);

  /* marquee */
  const mq = ["Marka kimliği", "Sosyal medya", "Reels kurgusu", "AI reklam", "Logo", "Ambalaj", "Basılı tasarım", "Web arayüzü"];
  const row = mq.map((t, i) => `<span>${i % 2 ? `<i>${t}</i>` : t} ✶</span>`).join("");
  $(".marquee-track").innerHTML = row + row;

  /* ---------- cases ---------- */
  const casesEl = $("#cases");
  D.cases.forEach(c => {
    const items = [c.hero, ...c.items.filter(x => x.s !== c.hero.s)];
    const art = h("article", { class: "case", id: c.id, style: `--c:${c.accent}` });
    art.innerHTML = `
      <div class="case-top rv">
        <div><div class="case-no"><b></b>${c.no} — ${c.kind}</div><h3>${c.name}</h3><p class="case-kind">${c.kind.split(" · ")[0]}</p></div>
        <div><p class="case-lead">${c.lead}</p><div class="scope">${c.scope.map(s => `<span>${s}</span>`).join("")}</div></div>
      </div>`;
    const hero = h("div", { class: "case-hero rv", "data-cursor": "Büyüt" }, `<img src="${IMG(c.hero.s)}" alt="${c.name}" loading="lazy">`);
    hero.onclick = () => openLB(items, 0);
    art.appendChild(hero);
    const strip = h("div", { class: "strip" });
    if (c.video) {
      const v = h("figure", { class: "vid", "data-cursor": "İzle" }, `<video src="${VID(c.video)}" poster="${POS(c.video)}" muted loop playsinline preload="metadata"></video><span class="cap">Logo animasyonu</span>`);
      const ve = $("video", v);
      v.addEventListener("mouseenter", () => ve.play().catch(() => {}));
      v.addEventListener("mouseleave", () => ve.pause());
      v.onclick = () => { if (!strip.moved) openLB([{ v: c.video, t: c.name + " · logo animasyonu" }], 0); };
      strip.appendChild(v);
      if (!fine) ve.autoplay = true, ve.play().catch(() => {});
    }
    items.slice(1).forEach((it, i) => { const f = fig(it, items, i + 1); f.addEventListener("click", e => { if (strip.moved) e.stopImmediatePropagation(); }, true); strip.appendChild(f); });
    art.appendChild(strip);
    art.appendChild(h("div", { class: "strip-hint mono" }, `<span>${items.length} görsel${c.video ? " + 1 video" : ""}</span><span>Sürükle →</span>`));
    casesEl.appendChild(art);
    dragScroll(strip);
  });

  function dragScroll(el) {
    let down = false, x0 = 0, s0 = 0;
    el.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; el.moved = false; x0 = e.clientX; s0 = el.scrollLeft; });
    addEventListener("pointermove", e => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 5) { el.moved = true; el.classList.add("drag"); } el.scrollLeft = s0 - dx; });
    addEventListener("pointerup", () => { if (!down) return; down = false; el.classList.remove("drag"); setTimeout(() => el.moved = false, 0); });
    el.addEventListener("dragstart", e => e.preventDefault());
  }

  /* ---------- social ---------- */
  const tabs = $("#socialTabs"), grid = $("#socialGrid"), note = $("#socialNote");
  const all = { id: "all", name: "Tümü", note: "Tüm markalardan seçmeler", items: D.social.flatMap(s => s.items.map(x => ({ ...x, c: x.c || s.name }))) };
  // interleave brands for "all" so it reads like a curated wall
  const per = D.social.map(s => s.items.map(x => ({ ...x, c: x.c || s.name })));
  all.items = []; for (let i = 0; per.some(p => p[i]); i++) per.forEach(p => p[i] && all.items.push(p[i]));
  const groups = [all, ...D.social.map(s => ({ ...s, items: s.items.map(x => ({ ...x, c: x.c || s.name })) }))];
  groups.forEach((g, i) => {
    const b = h("button", { class: "tab", role: "tab", "aria-selected": i === 0 }, `${g.name}<sup>${g.items.length}</sup>`);
    b.onclick = () => showSocial(g, b);
    tabs.appendChild(b);
  });
  function showSocial(g, btn) {
    [...tabs.children].forEach(t => t.setAttribute("aria-selected", t === btn));
    note.textContent = g.note; grid.innerHTML = "";
    g.items.forEach((it, i) => { const f = fig(it, g.items, i); grid.appendChild(f); io.observe(f); f.style.transitionDelay = (i % 8) * 50 + "ms"; });
  }

  /* ---------- reels ---------- */
  const reels = $("#reels");
  const vItems = D.videos.map(v => ({ v: v.s, t: v.t }));
  D.videos.forEach((v, i) => {
    const r = h("div", { class: "reel rv" + (v.sens ? "" : " revealed"), "data-cursor": "İzle" });
    r.innerHTML = `<div class="phone"><img src="${POS(v.s)}" alt="" loading="lazy"><video muted loop playsinline preload="none" data-src="${VID(v.s)}"></video><span class="tag">${v.k.split(" · ")[0]}</span><span class="play">▶</span>${v.sens ? `<div class="veil"><b>Ameliyathane görüntüsü</b><small>Görmek için dokun</small></div>` : ""}</div><h4>${v.t}</h4><p>${v.k}</p>`;
    const vid = $("video", r);
    const load = () => { if (!vid.src) vid.src = vid.dataset.src; };
    r.addEventListener("mouseenter", () => { if (!r.classList.contains("revealed")) return; load(); vid.play().then(() => r.classList.add("playing")).catch(() => {}); });
    r.addEventListener("mouseleave", () => { vid.pause(); r.classList.remove("playing"); });
    r.addEventListener("click", () => {
      if (!r.classList.contains("revealed")) { r.classList.add("revealed"); if (fine) { load(); vid.play().then(() => r.classList.add("playing")).catch(() => {}); } return; }
      vid.pause(); openLB(vItems, i);
    });
    reels.appendChild(r);
  });

  /* ---------- logos ---------- */
  const logos = $("#logos");
  D.logos.forEach((it, i) => logos.appendChild(fig(it, D.logos, i, (it.w / it.h > 1.6 ? "wide" : "") + " rv")));

  /* ---------- archive ---------- */
  const arc = $("#archive");
  D.archive.forEach((it, i) => arc.appendChild(fig(it, D.archive, i, "rv")));

  /* ---------- about ---------- */
  const skills = [["Photoshop", 5], ["Illustrator", 4], ["CapCut", 4], ["Premiere Pro", 3], ["InDesign", 2], ["AI üretim araçları", 3]];
  $("#skills").innerHTML = skills.map(([n, l]) => `<div class="skill"><span>${n}</span><i>${[1, 2, 3, 4, 5].map(k => `<b class="${k <= l ? "on" : ""}"></b>`).join("")}</i></div>`).join("");
  const tl = [
    ["2025 — 2026", "Sosyal Medya Editörü & Tasarımcı", "Prof. Dr. Bahattin Çeliköz · Op. Dr. Güneş Tekten · Aesthemax · Pixl Clinic"],
    ["2022 — 2024", "Sosyal Medya Editörü", "Meryem Yatçılık: strateji, içerik, tasarım ve yönetim"],
    ["2018 — bugün", "Dövme Sanatçısı & Tasarımcı", "Tattooine Studio"],
    ["2017 — 2018", "Senior Designer", "Apc Copy Center"],
    ["2017", "Stajyer Grafik Tasarımcı", "TBWA\\İstanbul"],
    ["2019 — 2022", "Grafik Tasarım Lisansı", "İstanbul Gelişim Üniversitesi · %75 başarı bursu"],
  ];
  $("#timeline").innerHTML = tl.map(([a, b, c]) => `<li class="rv"><span class="when">${a}</span><span class="role">${b}</span><span class="where">${c}</span></li>`).join("");

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".rv").forEach(el => io.observe(el));
  showSocial(groups[0], tabs.children[0]);

  /* ---------- cursor ---------- */
  if (fine && !reduce) {
    const cur = $(".cursor"); let x = innerWidth / 2, y = innerHeight / 2, ax = x, ay = y;
    addEventListener("mousemove", e => { x = e.clientX; y = e.clientY; });
    (function loop() { ax += (x - ax) * .22; ay += (y - ay) * .22; cur.style.transform = `translate(${ax}px,${ay}px)`; requestAnimationFrame(loop); })();
    document.addEventListener("mouseover", e => { const t = e.target.closest("[data-cursor]"); cur.classList.toggle("big", !!t); if (t) cur.dataset.label = t.dataset.cursor; });
  }
})();
