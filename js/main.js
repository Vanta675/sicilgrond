/* SICIL GROND - costruisce le sezioni dai testi di config.js e gestisce le animazioni allo scroll. */
(function () {
  const S = window.SITO;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const telHref = "tel:" + S.azienda.telefonoLink;
  const isMobile = matchMedia("(max-width: 900px)").matches;
  const params = new URLSearchParams(location.search);

  /* ---------- Logo ---------- */
  const logoHTML = (sub) => `<span class="logo"><span class="l1">SICIL</span><span class="l2">GROND</span>${sub ? `<span class="sub">${esc(S.azienda.sottotitolo)}</span>` : ""}</span>`;
  $$("[data-logo]").forEach((el) => (el.innerHTML = logoHTML(el.dataset.logo === "big")));

  /* ---------- Barra in alto ---------- */
  $("#navLinks").innerHTML = S.menu.map((m) => `<a href="${m.link}">${esc(m.testo)}</a>`).join("");
  $("#navCta").href = telHref;
  $(".nav-cta-t").textContent = S.s1.chiama;

  /* ---------- Sezione 1: testi delle fasi ---------- */
  const thumbs = ["", "assets/foto/tetto-guaina.jpg", "assets/foto/tegole-bancali.jpg", "assets/foto/grondaie-alto.jpg", ""];
  $("#s1Copy").innerHTML = S.s1.fasi.map((f, i) => `
    <div class="fase" data-i="${i}">
      <div class="eyebrow el">${String(i + 1).padStart(2, "0")} &nbsp;${esc(f.etichetta)}</div>
      <h1 class="el">${esc(f.riga1)}<span class="script">${esc(f.riga2)}</span></h1>
      ${f.sotto ? `<p class="sotto el">${esc(f.sotto)}</p>` : ""}
      ${f.chip ? `<div class="chip el"><i style="background-image:url('${thumbs[i] || ""}')"></i><span>${esc(f.chip)}</span></div>` : ""}
    </div>`).join("");
  $("#s1Scorri").textContent = S.s1.scorri;
  $("#s1Prima").textContent = S.s1.prima;
  $("#s1Dopo").textContent = S.s1.dopo;
  $("#s1Chiama").textContent = S.s1.chiama;
  $("#s1Call").href = telHref;
  const photo = $("#s1Photo");
  $("img", photo).src = S.s1.fotoFinale;
  $("figcaption", photo).textContent = S.s1.didascaliaFinale;
  const fasi = $$(".fase");
  $("#s1Copy").classList.add("noanim");
  requestAnimationFrame(() => requestAnimationFrame(() => $("#s1Copy").classList.remove("noanim")));
  // la fase si centra verticalmente sul testo (desktop)
  const stage = $(".s1-stage");

  /* ---------- Sezione 2 ---------- */
  $(".s2-l1").textContent = S.s2.riga1;
  $(".s2-l2").textContent = S.s2.riga2;
  $(".s2-list").innerHTML = S.s2.servizi.map((s) => `<li>${esc(s)}</li>`).join("");
  const rain = $(".rain");
  const drops = isMobile ? 26 : 60;
  for (let i = 0; i < drops; i++) {
    const d = document.createElement("span");
    d.style.left = (Math.random() * 100).toFixed(2) + "%";
    d.style.animationDuration = (0.7 + Math.random() * 0.7).toFixed(2) + "s";
    d.style.animationDelay = (-Math.random() * 2).toFixed(2) + "s";
    d.style.opacity = (0.3 + Math.random() * 0.6).toFixed(2);
    rain.appendChild(d);
  }

  /* ---------- Sezione 3: servizi ---------- */
  const ICONE = {
    rame: `<svg viewBox="0 0 92 62" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path class="draw" d="M14 30 L46 8 L78 30"/><path class="draw" d="M20 26 V56 H72 V26"/><rect x="40" y="40" width="12" height="16"/><rect x="26" y="34" width="9" height="8"/><rect x="57" y="34" width="9" height="8"/><path class="acc-o draw" stroke-width="2" d="M10 31 H82 M80 31 V56 M80 56 h4"/></svg>`,
    preverniciato: `<svg viewBox="0 0 92 62" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path class="draw" d="M8 14 L40 32 V40"/><path class="draw" d="M14 12 L46 30"/><path class="acc-o draw" stroke-width="2" d="M36 36 H74 Q74 54 55 54 Q36 54 36 36 Z"/><path class="acc-o" stroke-width="1.2" d="M40 40 H70 Q70 50 55 50 Q40 50 40 40"/><path class="draw" d="M74 36 l6 -4"/></svg>`,
    lineavita: `<svg viewBox="0 0 92 62" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path class="draw" d="M6 56 L46 22 L86 56"/><path class="draw" d="M24 41 V30 M46 22 V10 M68 41 V30"/><path class="acc-o draw" stroke-width="2" d="M24 30 Q35 22 46 10 Q57 22 68 30"/><circle cx="58" cy="30" r="2.4"/><path d="M58 33 V41 M58 36 l-4 3 M58 41 l-3 6 M58 41 l3 6"/><path class="acc-o" stroke-width="1" stroke-dasharray="2 2" d="M58 35 L56 17"/></svg>`,
    tetto: `<svg viewBox="0 0 92 62" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path class="draw" d="M6 50 L46 12 L86 50"/><path class="acc-o draw" stroke-width="1.6" d="M16 41 Q19 38 22 41 Q25 38 28 41 Q31 38 34 41 M58 41 Q61 38 64 41 Q67 38 70 41 Q73 38 76 41 M26 32 Q29 29 32 32 Q35 29 38 32 M54 32 Q57 29 60 32 Q63 29 66 32 M36 23 Q39 20 42 23 M50 23 Q53 20 56 23"/><path class="draw" d="M16 50 V58 H76 V50"/></svg>`
  };
  const BLUEPRINT = `<div class="liquid"><i></i><i></i><i></i><i></i></div><svg class="blueprint" viewBox="0 0 600 700" preserveAspectRatio="xMidYMid slice" fill="none" stroke="rgba(233,230,242,.55)" stroke-width="1.4">
    <defs><pattern id="g" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" stroke="rgba(233,230,242,.07)"/></pattern></defs>
    <rect width="600" height="700" fill="url(#g)" stroke="none"/>
    <path d="M40 520 L300 300 L560 520" stroke-width="2"/><path d="M80 520 V640 H520 V520"/>
    <path d="M140 435 V385 M300 300 V240 M460 435 V385" stroke-width="3" stroke="#E9E6F2"/>
    <path d="M140 385 Q220 330 300 240 Q380 330 460 385" stroke="#E4572C" stroke-width="3"/>
    <circle cx="390" cy="336" r="10"/><path d="M390 346 V380 M390 358 l-16 12 M390 380 l-12 26 M390 380 l12 26"/>
    <path d="M390 352 L385 300" stroke="#E4572C" stroke-dasharray="5 5"/>
    <path d="M120 470 h40 M300 210 v-20" stroke="rgba(233,230,242,.35)"/><text x="300" y="180" fill="rgba(233,230,242,.6)" stroke="none" font-family="Fira Sans Condensed" font-size="16" text-anchor="middle" letter-spacing="3">ANCORAGGIO DI COLMO</text>
    <text x="140" y="465" fill="rgba(233,230,242,.6)" stroke="none" font-family="Fira Sans Condensed" font-size="14" text-anchor="middle" letter-spacing="2">PALETTO</text></svg>`;
  const voci = S.s3.voci;
  $("#s3 .h2a").textContent = S.s3.titolo1;
  $("#s3 .h2b").textContent = S.s3.titolo2;
  $("#s3Cta").textContent = S.s3.invito;
  $("#s3Cta").href = telHref;
  const media = (v) => v.foto ? `<img src="${v.foto}" alt="${esc(v.didascalia)}" loading="lazy" decoding="async">` : BLUEPRINT;
  $("#acc").innerHTML = voci.map((v, i) => `
    <li${i === 0 ? ' class="open"' : ""}>
      <button aria-expanded="${i === 0}"><span class="ico">${ICONE[v.icona] || ""}</span><span class="nm">${esc(v.nome)}</span><span class="pm"></span></button>
      <div class="body"><div>${isMobile ? `<div class="mob" style="position:relative">${media(v)}</div>` : ""}<p>${esc(v.testo)}</p></div></div>
    </li>`).join("");
  if (!isMobile) {
    $("#s3Media").innerHTML = voci.map((v, i) => `<div class="pane${i === 0 ? " on" : ""}">${media(v)}<span class="cap">${esc(v.didascalia)}</span></div>`).join("");
  }
  const items = $$("#acc li"), panes = $$("#s3Media .pane");
  items.forEach((li, i) => $("button", li).addEventListener("click", () => {
    const wasOpen = li.classList.contains("open");
    if (wasOpen && isMobile) { li.classList.remove("open"); $("button", li).setAttribute("aria-expanded", "false"); return; }
    if (wasOpen) return;
    items.forEach((o) => { o.classList.toggle("open", o === li); $("button", o).setAttribute("aria-expanded", o === li); });
    panes.forEach((p, j) => { p.classList.remove("off"); if (p.classList.contains("on") && j !== i) p.classList.add("off"); p.classList.toggle("on", j === i); });
    setTimeout(() => panes.forEach((p) => p.classList.remove("off")), 1000);
  }));

  /* ---------- Sezione 4 ---------- */
  $("#s4 .h2a").textContent = S.s4.titolo1;
  $("#s4 .h2b").textContent = S.s4.titolo2;
  $("#s4Steps").innerHTML = S.s4.passi.map((p, i) => `<li><span class="n">${i + 1}</span><h3>${esc(p.nome)}</h3><p>${esc(p.testo)}</p></li>`).join("");
  const steps = $$("#s4Steps li");

  /* ---------- Sezione 5 ---------- */
  $("#s5 .h2a").textContent = S.s5.titolo1;
  $("#s5 .h2b").textContent = S.s5.titolo2;
  $("#s5Rail").innerHTML = S.s5.foto.map((f, i) => `<figure class="s5-card"><div class="im"><img src="${f.src}" alt="${esc(f.testo)}" loading="eager" decoding="async"></div><p><b>${i + 1}</b>${esc(f.testo)}</p></figure>`).join("");
  const rail = $("#s5Rail"), s5 = $("#s5"), s5bar = $("#s5Bar");

  /* ---------- Sezione 6 + footer ---------- */
  $("#s6 .h2a").textContent = S.s6.titolo1;
  $("#s6 .h2b").textContent = S.s6.titolo2;
  $("#s6Testo").textContent = S.s6.testo;
  const ph = $("#s6Phone"); ph.href = telHref; ph.innerHTML = `<span class="ph">☎</span>${esc(S.azienda.telefono)}`;
  const SOC = {
    facebook: ["Facebook", `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z"/></svg>`],
    instagram: ["Instagram", `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>`],
    tiktok: ["TikTok", `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 3c.4 2.4 1.9 4 4.5 4.2v3.4c-1.7 0-3.2-.5-4.5-1.4V16a6 6 0 1 1-6-6v3.5a2.5 2.5 0 1 0 2.5 2.5V3z"/></svg>`]
  };
  $("#s6Social").innerHTML = Object.entries(SOC).map(([k, [n, svg]]) => S.azienda.social[k]
    ? `<a href="${esc(S.azienda.social[k])}" target="_blank" rel="noopener">${svg}${n}</a>` : `<span>${svg}${n}</span>`).join("");
  const van = $(".s6-van"); $("img", van).src = S.s6.furgone; $("figcaption", van).textContent = S.s6.didascaliaFurgone;
  $("#footName").textContent = `© ${new Date().getFullYear()} ${S.azienda.nome} ${S.azienda.sottotitolo}`;
  $("#footPrivacy").textContent = S.footer.privacy;
  $("#footTermini").textContent = S.footer.termini;
  $("#footCookie").textContent = S.footer.cookie;

  /* ---------- Finestra "Chiedi un preventivo": chiamata o WhatsApp ---------- */
  const P = S.preventivo, modal = $("#prev");
  $("#prev .h2a").textContent = P.titolo1;
  $("#prev .h2b").textContent = P.titolo2;
  $("#prevTesto").textContent = P.testo;
  $("#prevNum").textContent = S.azienda.telefono; $("#prevNum").href = telHref;
  $("#prevCall").href = telHref; $("#prevCall b").textContent = P.chiama;
  $("#prevWa").href = "https://wa.me/" + S.azienda.whatsapp + "?text=" + encodeURIComponent(S.azienda.messaggioWhatsapp);
  $("#prevWa b").textContent = P.whatsapp;
  $("#prevNota").textContent = P.nota;
  let lastFocus = null;
  const openModal = (e) => { e.preventDefault(); lastFocus = document.activeElement; modal.hidden = false; requestAnimationFrame(() => modal.classList.add("open")); $("#prevCall").focus(); };
  const closeModal = () => { modal.classList.remove("open"); setTimeout(() => (modal.hidden = true), 350); if (lastFocus) lastFocus.focus(); };
  $$("[data-close]", modal).forEach((b) => b.addEventListener("click", closeModal));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });
  ["#s3Cta", "#navCta", "#s1Call"].forEach((q) => $(q).addEventListener("click", openModal));

  /* ---------- Avviso privacy ---------- */
  const av = $("#avviso");
  let seen = false; try { seen = localStorage.getItem("sg-avviso") === "1"; } catch (e) {}
  if (!seen && !params.has("shot") && !params.has("p")) {
    $("#avvisoT").textContent = S.avviso.testo; $("#avvisoL").textContent = S.avviso.link; $("#avvisoOk").textContent = S.avviso.ok;
    // sul telefono l'avviso compare solo dopo l'animazione della casa, per non coprirla
    window.showAvviso = () => { if (!av.hidden || av.dataset.done) return; av.dataset.done = 1; av.hidden = false; requestAnimationFrame(() => av.classList.add("on")); };
    if (!isMobile) setTimeout(window.showAvviso, 1800);
    $("#avvisoOk").addEventListener("click", () => { av.classList.remove("on"); setTimeout(() => (av.hidden = true), 400); try { localStorage.setItem("sg-avviso", "1"); } catch (e) {} });
  }
  $("#footFirma").textContent = S.footer.firma;

  /* ---------- Comparse ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.2 });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- Tasto play (telefono): scorre da solo la sezione 1; un tocco o uno scorrimento lo ferma ---------- */
  const play = $("#s1Play");
  $("#s1PlayT").textContent = S.s1.play;
  let playing = false, playRaf = 0;
  const stopPlay = () => { if (!playing) return; playing = false; cancelAnimationFrame(playRaf); document.documentElement.style.scrollBehavior = "smooth"; play.classList.remove("on"); };
  play.addEventListener("click", (e) => {
    e.stopPropagation();
    const s1el = $("#s1"), start = scrollY, end = s1el.offsetTop + s1el.offsetHeight - innerHeight;
    if (end - start < 10) return;
    playing = true; play.classList.add("on");
    document.documentElement.style.scrollBehavior = "auto";
    const dur = S.s1.durataPlay * 1000 * ((end - start) / (s1el.offsetHeight - innerHeight)), t0 = performance.now();
    const tick = (now) => {
      if (!playing) return;
      const k = Math.min(1, (now - t0) / dur);
      const e2 = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      scrollTo(0, start + (end - start) * e2);
      if (k < 1) playRaf = requestAnimationFrame(tick); else stopPlay();
    };
    setTimeout(() => { addEventListener("touchstart", stopPlay, { once: true, passive: true }); addEventListener("wheel", stopPlay, { once: true, passive: true }); }, 50);
    playRaf = requestAnimationFrame(tick);
  });

  /* ---------- Scroll ---------- */
  const s1 = $("#s1"), nav = $("#nav"), ticks = $("#s1Ticks"), bar = $(".s1-bar"), s4 = $("#s4"), water = $("#s4Water");
  const darkSecs = ["#s2", "#s4", "#s6"].map((q) => $(q));
  let forcedP = params.has("p") ? parseFloat(params.get("p")) : null;
  let cur = -1;
  window.S1P = 0; // progresso della sezione 1, letto da casa3d.js

  function frame() {
    const vh = innerHeight;
    // sezione 1
    const r = s1.getBoundingClientRect();
    let p = clamp(-r.top / (r.height - vh));
    if (forcedP !== null) p = forcedP;
    window.S1P = p;
    let idx = S.s1.fasi.findIndex((f) => p >= f.da && p < f.a);
    if (idx < 0) idx = S.s1.fasi.length - 1;
    if (idx !== cur) {
      fasi.forEach((el, i) => { el.classList.toggle("on", i === idx); el.classList.toggle("gone", i < idx || (i > idx && el.classList.contains("on"))); });
      cur = idx;
    }
    ticks.style.setProperty("--p", (clamp(p / 0.86) * 100).toFixed(2) + "%");
    // foto finale che si apre a cerchio dal centro della casa
    const q = clamp((p - 0.9) / 0.09);
    const e = q * q * (3 - 2 * q);
    photo.style.opacity = q > 0 ? 1 : 0;
    photo.style.clipPath = `circle(${(e * 120).toFixed(2)}% at ${isMobile ? "50% 66%" : "68% 52%"})`;
    $("img", photo).style.transform = `scale(${(1.3 - 0.3 * e).toFixed(4)})`;
    play.classList.toggle("hide", p > 0.03 && !playing);
    if (isMobile && p > 0.99 && !playing && window.showAvviso) window.showAvviso();
    const dark = q > 0.35;
    stage.classList.toggle("ondark", dark);
    bar.classList.toggle("ondark", dark);

    // barra in alto
    const navMid = 40;
    const overDark = darkSecs.some((s) => { const b = s.getBoundingClientRect(); return b.top < navMid && b.bottom > navMid; }) || (dark && r.bottom > navMid);
    nav.classList.toggle("dark", overDark);
    nav.classList.toggle("solid", !overDark && r.bottom < navMid + 20);

    // sezione 4: l'acqua scorre nella grondaia
    const r4 = s4.getBoundingClientRect();
    const p4 = clamp((vh * 0.85 - r4.top) / (r4.height * 0.7));
    water.style.setProperty("--w", (p4 * 100).toFixed(1) + "%");
    steps.forEach((li, i) => li.classList.toggle("on", p4 > i / steps.length * 0.9 + 0.05));

    // sezione 5: galleria orizzontale
    const r5 = s5.getBoundingClientRect();
    const p5 = clamp(-r5.top / (r5.height - vh));
    const max = rail.scrollWidth - innerWidth;
    rail.style.transform = `translate3d(${(-p5 * max).toFixed(1)}px,0,0)`;
    s5bar.style.width = (p5 * 100).toFixed(1) + "%";
  }
  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; frame(); }); } };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  frame();

  // ?shot=N porta alla sezione N (per gli screenshot di controllo)
  if (params.has("shot")) {
    const n = params.get("shot");
    document.documentElement.style.scrollBehavior = "auto";
    const go = () => { const el = $("#s" + n); if (el) scrollTo(0, el.offsetTop + (n === "5" ? el.offsetHeight * 0.3 : 0)); $$(".reveal").forEach((x) => x.classList.add("in")); frame(); };
    go(); setTimeout(go, 300);
  } else {
    document.documentElement.style.scrollBehavior = "smooth";
  }
})();
