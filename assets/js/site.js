/* EWA Safety Club · public Experience site */
{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = SC.esc;
let lang = document.documentElement.lang === "en" ? "en" : "ar";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || SC.pref.get("motion", "") === "reduced";
if (reduce) document.documentElement.classList.add("calm");
const lowPower = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.connection && navigator.connection.saveData);
const L = () => SC.T[lang];
const n = v => SC.num(v, lang);
const tv = path => path.split(".").reduce((o, k) => (o || {})[k], L());
SC.lang = () => lang;

/* ---------- NAV ---------- */
const NAV = ["story", "about", "impact", "museum", "lab", "guides", "media"];
function buildNav() {
  $("#footMark").innerHTML = SC.lockup("white");
  $("#navLinks").innerHTML = NAV.map(k => `<a href="#${k}" data-k="${k}">${esc(L().nav[k])}</a>`).join("");
  $("#drawer").innerHTML = `<button class="ibtn" type="button" id="drawerClose" aria-label="Close">${SC.icon("close")}</button>` +
    NAV.map(k => `<a href="#${k}">${esc(L().nav[k])}</a>`).join("") +
    `<a href="executive.html">${esc(L().exec)}</a><a href="portal/">${esc(L().portal)}</a>`;
  $("#drawerClose").onclick = closeDrawer;
  $$("#drawer a").forEach(a => a.addEventListener("click", closeDrawer));
}
function closeDrawer() { $("#drawer").classList.remove("open"); $("#menuBtn").setAttribute("aria-expanded", "false"); }
$("#menuBtn").onclick = () => { $("#drawer").classList.add("open"); $("#menuBtn").setAttribute("aria-expanded", "true"); $("#drawerClose").focus(); };
document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });
const navIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$("#navLinks a").forEach(a => a.classList.toggle("on", a.dataset.k === e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });

function setThemeIcon() {
  const dark = (document.documentElement.dataset.theme || "dark") === "dark";
  $("#themeBtn").innerHTML = SC.icon(dark ? "sun" : "moon");
  $("#themeBtn").setAttribute("aria-label", L().theme);
}
$("#themeBtn").onclick = () => {
  const next = (document.documentElement.dataset.theme || "dark") === "dark" ? "light" : "dark";
  SC.applyTheme(next); SC.pref.set("theme", next); setThemeIcon();
};
$("#motionBtn").onclick = () => { SC.pref.set("motion", reduce ? "" : "reduced"); location.reload(); };
$("#langBtn").onclick = () => { lang = lang === "ar" ? "en" : "ar"; SC.pref.set("lang", lang); applyLang(); };

/* ---------- HERO STAGE ---------- */
const nest = (svg, x, y, w, h, cls = "") => svg.replace("<svg ", `<svg x="${x}" y="${y}" width="${w}" height="${h}" `).replace('class="robot', `class="robot ${cls}`);
function buildHero() {
  const ar = lang === "ar";
  $("#heroStage").innerHTML = `<svg class="scene" viewBox="0 0 600 540">
    <defs>
      <linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E3542"/><stop offset="1" stop-color="#071D27"/></linearGradient>
      <radialGradient id="glow" cx=".5" cy=".4" r=".55"><stop offset="0" stop-color="#1D9C9E" stop-opacity=".45"/><stop offset="1" stop-color="#1D9C9E" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="300" cy="250" r="250" fill="url(#glow)"/>
    <path d="M150 300 C150 165 225 92 300 92 C375 92 450 165 450 300Z" fill="none" stroke="#1D9C9E" stroke-opacity=".35" stroke-width="2"/>
    <path d="M110 300 H490" stroke="#1D9C9E" stroke-opacity=".35" stroke-width="2"/>
    <path d="M280 96 V296 M320 96 V296" stroke="#1D9C9E" stroke-opacity=".22" stroke-width="2"/>
    <polygon points="70,410 530,410 600,540 0,540" fill="url(#fl)"/>
    <path d="M70 410 H530" stroke="#82ADBE" stroke-opacity=".3"/>
    <path class="lineflow" d="M250 410 L170 540" stroke="#FFD000" stroke-width="6" fill="none"/>
    <path class="lineflow" d="M350 410 L430 540" stroke="#FFD000" stroke-width="6" fill="none"/>
    <rect x="478" y="448" width="54" height="34" rx="3" fill="none" stroke="#E5484D" stroke-width="4"/><rect x="497" y="452" width="16" height="26" rx="4" fill="#E5484D"/>
    <rect x="70" y="448" width="54" height="34" rx="3" fill="none" stroke="#2E9E6A" stroke-width="4"/><path d="M97 455v20M87 465h20" stroke="#2E9E6A" stroke-width="4"/>
    <ellipse cx="220" cy="412" rx="62" ry="10" fill="#000" opacity=".4"/>
    <ellipse cx="380" cy="412" rx="62" ry="10" fill="#000" opacity=".4"/>
    ${nest(SC.robot("saleem", { gear: true, mood: "happy" }), 140, 222, 160, 210, "bot-float")}
    ${nest(SC.robot("salma", { gear: true, mood: "happy" }), 300, 222, 160, 210, "bot-float b2")}
    <g font-family="Manrope, IBM Plex Sans Arabic, sans-serif" font-weight="700" font-size="13">
      <path d="M180 318 L96 250 H40" stroke="#82ADBE" stroke-dasharray="4 5" fill="none"/>
      <circle class="callout-dot" cx="180" cy="318" r="5" fill="#FFD000"/>
      <rect x="20" y="228" width="128" height="30" rx="15" fill="#0B2733" stroke="#82ADBE" stroke-opacity=".4"/>
      <text x="84" y="248" text-anchor="middle" fill="#F2F7F7">${ar ? "سليم EWA" : "Saleem EWA"}</text>
      <path d="M420 318 L504 250 H560" stroke="#82ADBE" stroke-dasharray="4 5" fill="none"/>
      <circle class="callout-dot" cx="420" cy="318" r="5" fill="#FFD000"/>
      <rect x="452" y="228" width="128" height="30" rx="15" fill="#0B2733" stroke="#82ADBE" stroke-opacity=".4"/>
      <text x="516" y="248" text-anchor="middle" fill="#F2F7F7">${ar ? "سلامة EWA" : "Salma EWA"}</text>
      <rect x="160" y="40" width="280" height="34" rx="17" fill="#FFD000"/>
      <text x="300" y="62" text-anchor="middle" fill="#0B1E26">${ar ? "٣٦ ملاحظة · ٩ مواقع · ٣٦٩ مُخلًى" : "36 findings · 9 locations · 369 evacuated"}</text>
    </g>
  </svg>`;
}

/* ---------- STORY ---------- */
const SCN = 7;
function storySVG() {
  const ar = lang === "ar";
  const F = 'font-family="Manrope, IBM Plex Sans Arabic, sans-serif" font-weight="800"';
  const pawns = Array.from({ length: 12 }, (_, i) => {
    const row = i < 6 ? 0 : 1, col = i % 6;
    const x = 120 + col * 80 + (row ? 40 : 0), y = row ? 330 : 230;
    const c = [ "#FFD000", "#1D9C9E", "#FFFFFF", "#D7E549", "#F15922", "#82ADBE" ][i % 6];
    return `<g style="opacity:clamp(0,calc(var(--p) * 16 - ${i}),1);transform:translateY(calc((1 - clamp(0,calc(var(--p) * 16 - ${i}),1)) * 30px))">
      <path d="M${x - 22} ${y} a22 20 0 0 1 44 0Z" fill="${c}"/><rect x="${x - 26}" y="${y - 2}" width="52" height="7" rx="3" fill="${c}"/>
      <circle cx="${x}" cy="${y + 22}" r="14" fill="#123543"/><path d="M${x - 24} ${y + 70} q0 -32 24 -32 q24 0 24 32Z" fill="#123543"/>
      <rect x="${x - 24}" y="${y + 56}" width="48" height="5" fill="#D7E549" opacity=".8"/></g>`;
  }).join("");
  const tiles = (ar ? ["جولة التشييك", "تمرين الإخلاء", "٣ تقارير موثقة", "١٠ إرشادات"] : ["Safety check", "Evacuation drill", "3 documented reports", "10 guidelines"])
    .map((t, i) => {
      const c = ["#FFD000", "#E5484D", "#1D9C9E", "#D7E549"][i], ic = ["clip", "exit", "doc", "helmet"][i];
      const k = `clamp(0,calc(var(--p) * 5 - ${i * 0.8}),1)`;
      return `<g style="opacity:${k};transform:translateX(calc((1 - ${k}) * ${ar ? -120 : 120}px))">
        <rect x="110" y="${90 + i * 88}" width="420" height="70" rx="18" fill="#0E2D3A" stroke="${c}" stroke-opacity=".6"/>
        <rect x="126" y="${103 + i * 88}" width="44" height="44" rx="12" fill="${c}"/>
        <g transform="translate(136 ${113 + i * 88})" color="#0B1E26"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${SC.I[ic]}</svg></g>
        <text x="${ar ? 510 : 190}" y="${132 + i * 88}" ${F} font-size="20" fill="#F2F7F7" text-anchor="${ar ? "end" : "start"}">${t}</text></g>`;
    }).join("");
  const nums = [[36, ar ? "ملاحظة" : "findings"], [369, ar ? "مُخلًى" : "evacuated"], [5, ar ? "مباني" : "buildings"], [12, ar ? "عضو" : "members"]]
    .map(([v, l], i) => `<g transform="translate(${170 + (i % 2) * 300} ${170 + Math.floor(i / 2) * 190})">
      <text class="cnt" data-v="${v}" text-anchor="middle" ${F} font-size="84" fill="${i === 1 ? "#FFD000" : "#F2F7F7"}">0</text>
      <text y="38" text-anchor="middle" font-family="IBM Plex Sans Arabic, Manrope, sans-serif" font-weight="600" font-size="19" fill="#A9C0C6">${l}</text></g>`).join("");
  const sky = "M40 400 V340 h50 v-30 h40 v30 h30 v-60 h70 v60 h40 v-40 h60 v40 h30 v-80 h20 v80 h40 v-30 h60 v30 h40 v-50 h50 v50 h30 V400Z";
  return `<svg viewBox="0 0 640 520" aria-hidden="true">
   <g class="sv" data-i="0">
     <path class="draw" d="M160 340 C160 205 235 128 320 128 C405 128 480 205 480 340Z M120 340 H520 Q534 340 534 354 V362 Q534 376 520 376 H120 Q106 376 106 362 V354 Q106 340 120 340Z M296 132 V336 M344 132 V336" fill="none" stroke="#FFD000" stroke-width="5" stroke-linejoin="round"/>
     <path d="M160 340 C160 205 235 128 320 128 C405 128 480 205 480 340Z" fill="#FFD000" style="opacity:clamp(0,calc(var(--p) * 2.4 - 1.2),1)"/>
     <path d="M120 340 H520 Q534 340 534 354 V362 Q534 376 520 376 H120 Q106 376 106 362 V354 Q106 340 120 340Z" fill="#E0B800" style="opacity:clamp(0,calc(var(--p) * 2.4 - 1.2),1)"/>
     <g stroke="#82ADBE" stroke-opacity=".5" stroke-dasharray="4 6"><path d="M106 410 H534"/><path d="M106 400 V420 M534 400 V420"/></g>
     <text x="320" y="440" text-anchor="middle" font-family="Manrope" font-weight="700" font-size="14" fill="#82ADBE">PPE · SG-01</text>
   </g>
   <g class="sv" data-i="1" style="transform:translateY(calc((1 - clamp(0,calc(var(--p) * 2),1)) * 60px))">
     <ellipse cx="230" cy="436" rx="80" ry="12" fill="#000" opacity=".45"/><ellipse cx="410" cy="436" rx="80" ry="12" fill="#000" opacity=".45"/>
     ${nest(SC.robot("saleem", { gear: true, mood: "happy" }), 140, 170, 180, 270)}
     ${nest(SC.robot("salma", { gear: true, mood: "happy" }), 320, 170, 180, 270)}
     <text x="230" y="480" text-anchor="middle" ${F} font-size="22" fill="#F2F7F7">${ar ? "سليم" : "Saleem"}</text>
     <text x="410" y="480" text-anchor="middle" ${F} font-size="22" fill="#FFD000">${ar ? "سلامة" : "Salma"}</text>
   </g>
   <g class="sv" data-i="2">
     <g fill="none" stroke-width="3" stroke-linejoin="round">
       <path class="draw" d="M70 70 H570 V450 H70Z M70 250 H250 V450 M390 70 V200 H570 M250 250 V180" stroke="#82ADBE"/>
       <path class="draw" d="M160 450 V310 Q160 290 180 290 H460 Q480 290 480 270 V200" stroke="#FFD000" stroke-width="10" stroke-dasharray="1000"/>
     </g>
     <g style="opacity:clamp(0,calc(var(--p) * 3 - 1),1)">
       <rect x="510" y="390" width="46" height="46" fill="none" stroke="#E5484D" stroke-width="5"/>
       <rect x="524" y="398" width="18" height="32" rx="5" fill="#E5484D"/>
       <rect x="88" y="90" width="56" height="56" fill="none" stroke="#2E9E6A" stroke-width="5"/><path d="M116 104v28M102 118h28" stroke="#2E9E6A" stroke-width="6"/>
       <rect x="410" y="90" width="140" height="90" fill="#2B7FE0" fill-opacity=".14" stroke="#2B7FE0" stroke-width="3" stroke-dasharray="8 6"/>
       <rect x="270" y="56" width="84" height="28" rx="4" fill="#2E9E6A"/><text x="312" y="76" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="16" fill="#fff">EXIT</text>
       <g font-family="Manrope" font-weight="700" font-size="14" fill="#A9C0C6"><text x="160" y="380" text-anchor="middle">G</text><text x="470" y="140" text-anchor="middle">R</text><text x="320" y="380">F</text></g>
     </g>
   </g>
   <g class="sv" data-i="3">${pawns}<text x="320" y="128" text-anchor="middle" ${F} font-size="72" fill="#FFD000" style="opacity:clamp(0,calc(var(--p) * 2 - .6),1)">${n(12)}</text></g>
   <g class="sv" data-i="4">${tiles}</g>
   <g class="sv" data-i="5">${nums}</g>
   <g class="sv" data-i="6">
     <circle cx="320" cy="400" r="110" fill="#FFD000" style="transform:translateY(calc((1 - var(--p)) * 120px))"/>
     <circle cx="320" cy="400" r="170" fill="#FFD000" opacity=".12" style="transform:translateY(calc((1 - var(--p)) * 120px))"/>
     <path d="${sky}" fill="#0B2733"/><path d="M0 400 H640 V520 H0Z" fill="#06161E"/>
     <path d="M290 400 L180 520 M350 400 L460 520" stroke="#FFD000" stroke-width="6" stroke-dasharray="18 14"/>
     ${nest(SC.robot("saleem", { gear: true, mood: "happy" }), 236, 330, 70, 96)}${nest(SC.robot("salma", { gear: true, mood: "happy" }), 334, 330, 70, 96)}
   </g>
  </svg>`;
}
function buildStory() {
  const st = $("#story");
  const sc = L().scenes;
  if (reduce || lowPower) {
    st.classList.add("static");
    $("#storyPin").innerHTML = sc.map((s, i) => `<div class="s-scene"><div class="s-txt on"><span class="s-num">${n(String(i + 1).padStart(2, "0"))} / ${n("07")}</span><h2>${esc(s[0])}</h2><p>${esc(s[1])}</p></div><div class="story-vis" data-static="${i}"></div></div>`).join("");
    $$("[data-static]").forEach(v => {
      v.innerHTML = storySVG();
      v.querySelectorAll(".sv").forEach(g => { const on = +g.dataset.i === +v.dataset.static; g.classList.toggle("on", on); g.style.setProperty("--p", 1); });
      v.querySelectorAll(".cnt").forEach(c => c.textContent = n(c.dataset.v));
    });
    return;
  }
  $("#storyCopy").innerHTML = sc.map((s, i) => `<div class="s-txt" data-i="${i}"><span class="s-num">${n(String(i + 1).padStart(2, "0"))} / ${n("07")}</span><h2>${esc(s[0])}</h2><p>${esc(s[1])}</p>${i === 6 ? `<div class="ctas"><a class="btn y" href="#museum">${esc(L().ctaMuseum)}</a><a class="btn g" style="color:#F2F7F7" href="portal/">${esc(L().ctaPortal)}</a></div>` : ""}</div>`).join("");
  $("#storyVis").innerHTML = storySVG();
  $("#walkway").innerHTML = sc.map((s, i) => `<button type="button" data-i="${i}" aria-label="${esc(s[0])}"><i></i><span class="lbl">${esc(s[0])}</span></button>`).join("");
  $("#walkway").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    const r = st.getBoundingClientRect(), total = st.offsetHeight - innerHeight;
    scrollTo({ top: scrollY + r.top + total * ((+b.dataset.i + .5) / SCN), behavior: "smooth" });
  };
  lastScene = -1; storyTick();
}
let lastScene = -1;
function storyTick() {
  const st = $("#story"); if (!st || st.classList.contains("static")) return;
  const r = st.getBoundingClientRect(), total = st.offsetHeight - innerHeight;
  const P = Math.min(1, Math.max(0, -r.top / total));
  const i = Math.min(SCN - 1, Math.floor(P * SCN)), p = Math.min(1, P * SCN - i);
  $$("#storyVis .sv").forEach(g => { const j = +g.dataset.i; g.style.setProperty("--p", j < i ? 1 : j > i ? 0 : p.toFixed(3)); g.classList.toggle("on", j === i); });
  if (i !== lastScene) { $$("#storyCopy .s-txt").forEach(t => t.classList.toggle("on", +t.dataset.i === i)); lastScene = i; }
  $$("#walkway i").forEach((w, j) => w.style.setProperty("--f", j < i ? 1 : j > i ? 0 : p.toFixed(3)));
  if (i === 5) $$("#storyVis .cnt").forEach(c => c.textContent = n(Math.round(+c.dataset.v * Math.min(1, p * 1.8))));
}

/* ---------- ABOUT ---------- */
function buildAbout() {
  const d = L();
  $("#vm").innerHTML = [[d.vision, d.visionText], [d.mission, d.missionText], [d.role, d.roleText]]
    .map(([h, p]) => `<div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("");
  $("#values").innerHTML = SC.VALUES.map(v => `<div class="val"><span class="k">${v.k}</span><h4>${esc(v[lang][0])}</h4><p>${esc(v[lang][1])}</p></div>`).join("");
  $("#org").innerHTML = SC.STRUCTURE.map((s, i) => `<div class="org-node"><span class="hat">${SC.icon(i === SC.STRUCTURE.length - 1 ? "bot" : "helmet")}</span><div><b>${esc(s[lang][0])}</b><span>${esc(s[lang][1])}</span></div></div>`).join("");
}

/* ---------- IMPACT ---------- */
let period = "all";
const PERIODS = { ar: [["all", "الكل"], ["2026-09", "الربع الثالث ٢٠٢٦"], ["2026-12", "الربع الرابع ٢٠٢٦"]], en: [["all", "All"], ["2026-09", "Q3 2026"], ["2026-12", "Q4 2026"]] };
function buildImpact() {
  $("#periodChips").innerHTML = PERIODS[lang].map(([k, l]) => `<button class="chip" type="button" data-k="${k}" aria-pressed="${k === period}">${esc(l)}</button>`).join("");
  const list = SC.METRICS.filter(m => period === "all" || m.period === period || m.v === null);
  const top = list.find(m => m.k === "evac") || list.find(m => m.v !== null);
  $("#heroNum").innerHTML = top ? `<div><span class="tag" style="background:rgba(255,255,255,.12);color:#fff">${esc(top.src[lang])}</span></div>
    <div><div class="n" data-count="${top.v}">${n(top.v)}</div><div class="l">${esc(top[lang])}</div></div><div class="src">${esc(L().source)}: ${esc(top.src[lang])}</div>` : "";
  $("#ledger").innerHTML = list.filter(m => m !== top).map(m => `<div class="row">
    <span class="v ${m.v === null ? "nr" : ""}">${m.v === null ? esc(L().notRecorded) : n(m.v)}</span>
    <span class="k">${esc(m[lang])}</span><span class="s">${esc(m.src[lang])}</span></div>`).join("");
  const showCharts = period !== "2026-12";
  $("#charts").innerHTML = !showCharts ? "" : `
   <div class="chart"><h3>${lang === "ar" ? "ملاحظات الجولة حسب النوع" : "Findings by type"}</h3>
     ${SC.CATS.map(c => `<div class="bar" style="--c:${c.c};--w:${c.n / 12 * 100}%"><span>${esc(c[lang])}</span><span class="tr"><span class="fl" style="display:block"></span></span><span class="n">${n(c.n)}</span></div>`).join("")}</div>
   <div class="chart"><h3>${lang === "ar" ? "حسب الأولوية" : "By priority"}</h3>
     <div class="split">${SC.PRI.map(p => `<span style="width:${p.n / 36 * 100}%;background:${p.c}"></span>`).join("")}</div>
     <div class="legend">${SC.PRI.map(p => `<span><i style="background:${p.c}"></i>${esc(p[lang])} · ${n(p.n)}</span>`).join("")}</div>
     <h3 style="margin-top:26px">${lang === "ar" ? "مدة الإخلاء حسب المبنى" : "Evacuation time by building"}</h3>
     ${SC.DRILL.map(d => { const [m, s] = d.t.split(":").map(Number), sec = m * 60 + s; return `<div class="bar" style="--c:${d.max ? "#E5484D" : "#1D9C9E"};--w:${sec / 133 * 100}%"><span>${lang === "ar" ? "مبنى" : "Building"} ${d.b}</span><span class="tr"><span class="fl" style="display:block"></span></span><span class="n">${d.t}</span></div>`; }).join("")}</div>
   <div class="chart"><h3>${lang === "ar" ? "المُخلَون حسب المبنى" : "People evacuated by building"}</h3>
     ${SC.DRILL.map(d => `<div class="bar" style="--c:#FFD000;--w:${d.n / 151 * 100}%"><span>${lang === "ar" ? "مبنى" : "Building"} ${d.b}</span><span class="tr"><span class="fl" style="display:block"></span></span><span class="n">${n(d.n)}</span></div>`).join("")}
     <p class="note" style="margin-top:14px">${lang === "ar" ? "المجموع ٣٦٩ شخصًا · نقطتا تجمع · ٣٠ سبتمبر ٢٠٢٦" : "Total 369 people · two assembly points · 30 September 2026"}</p></div>`;
  chartIO.observe($("#charts"));
}
$("#periodChips").onclick = e => { const b = e.target.closest(".chip"); if (!b) return; period = b.dataset.k; buildImpact(); $("#charts").classList.add("in"); };
const chartIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add("in"); }), { threshold: .2 });

/* ---------- MUSEUM ---------- */
function buildMuseum() {
  $("#gallery").innerHTML = SC.ACHIEVEMENTS.map(a => { const c = a[lang] || a.ar; return `
    <a class="plaque" href="achievement.html#${esc(a.id)}" style="--c:${esc(a.color || "#FFD000")}">
      <div class="spot"><span class="date">${esc(SC.fmtDate(a.date, lang))}</span><span class="base"></span><span class="ped">${SC.icon(a.icon || "clip", 1.8)}</span></div>
      <div class="body"><span class="tag">${esc(c.tag)}</span><h3>${esc(c.t)}</h3><p>${esc(c.short)}</p>
      <div class="own">${esc(L().fields.owners)}: <b>${esc(c.owners)}</b></div></div>
    </a>`; }).join("");
}
const gal = () => $("#gallery");
const galStep = dir => { const g = gal(), w = g.querySelector(".plaque")?.offsetWidth || 320; g.scrollBy({ left: (lang === "ar" ? -dir : dir) * (w + 20), behavior: reduce ? "auto" : "smooth" }); };
$("#galNext").onclick = () => galStep(1);
$("#galPrev").onclick = () => galStep(-1);
$("#gallery").addEventListener("keydown", e => { if (e.key === "ArrowRight") galStep(lang === "ar" ? -1 : 1); if (e.key === "ArrowLeft") galStep(lang === "ar" ? 1 : -1); });

/* ---------- JOURNEY ---------- */
function buildJourney() {
  $("#journeyList").innerHTML = `<span class="fill" id="journeyFill"></span>` + SC.JOURNEY.map((j, i) => `
    <div class="jstop"><span class="jstep"><b>${n(String(i + 1).padStart(2, "0"))}</b>${esc(j[lang][0])}</span><div><h3>${esc(j[lang][1])}</h3><p>${esc(j[lang][2])}</p></div></div>`).join("");
  journeyTick();
}
function journeyTick() {
  const list = $("#journeyList"); if (!list) return;
  const r = list.getBoundingClientRect(), mid = innerHeight * .6;
  const h = Math.min(1, Math.max(0, (mid - r.top) / r.height));
  $("#journeyFill").style.setProperty("--h", (h * 100) + "%");
  $$(".jstop").forEach(s => s.classList.toggle("on", s.getBoundingClientRect().top < mid));
}

/* ---------- LAB ---------- */
function buildLab() {
  const a = SC.ACHIEVEMENTS.find(x => x.id === "ewa-safety-vision"), c = a[lang], ar = lang === "ar";
  $("#labGrid").innerHTML = `
   <article class="lab-main">
     <div class="lab-vis" aria-hidden="true"><svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid slice">
       <rect width="400" height="320" fill="#061820"/>
       <g stroke="#123543"><path d="M0 240 H400"/><path d="M60 240 V120 H180 V240 M220 240 V90 H340 V240"/></g>
       <path d="M40 260 H360" stroke="#FFD000" stroke-width="6" stroke-dasharray="16 12"/>
       <rect x="80" y="196" width="44" height="44" rx="4" fill="#E5484D" opacity=".85"/>
       <path d="M250 236 q20 -14 40 0 t40 0" stroke="#82ADBE" stroke-width="4" fill="none"/>
       <g fill="none" stroke-width="2.5"><rect x="70" y="186" width="64" height="64" stroke="#E5484D"/><rect x="240" y="218" width="100" height="30" stroke="#FFD000"/></g>
       <g font-family="Manrope" font-weight="800" font-size="11"><rect x="70" y="170" width="112" height="16" fill="#E5484D"/><text x="74" y="182" fill="#fff">BLOCKED EXIT 0.91</text><rect x="240" y="202" width="96" height="16" fill="#FFD000"/><text x="244" y="214" fill="#0B1E26">CABLE TRIP 0.87</text></g>
       <rect class="scan" x="0" y="40" width="400" height="3" fill="#7FD3D4" opacity=".6"/>
     </svg></div>
     <div class="lab-info">
       <span class="tag">${esc(c.tag)}</span><h3>${esc(c.t)}</h3>
       <dl class="kv"><dt>${ar ? "المشكلة" : "Problem"}</dt><dd>${esc(c.problem)}</dd><dt>${ar ? "الحل" : "Solution"}</dt><dd>${esc(c.idea)}</dd>
       <dt>${esc(L().tech)}</dt><dd>${a.lab.tech.join(" · ")}</dd><dt>${esc(L().status)}</dt><dd>${esc(a.lab.status[lang])}</dd><dt>${esc(L().rights)}</dt><dd>${esc(c.owners)}</dd></dl>
       <div class="ctas" style="margin-top:6px"><a class="btn t" href="achievement.html#ewa-safety-vision">${esc(L().open)}</a><a class="btn g" href="${a.links[0][1]}" target="_blank" rel="noopener">${ar ? "جرّب الموقع" : "Try it"}</a></div>
     </div>
   </article>
   <div class="lab-side">
     <article class="lab-card"><span class="tag">${ar ? "حلول التوعية الرقمية" : "Digital awareness"}</span><h3>${ar ? "مساعدا السلامة: سليم وسلامة" : "Safety assistants: Saleem & Salma"}</h3>
       <p>${ar ? "مساعد محادثة بالشخصيتين يعرّف بالنادي ويجيب من مصادر النادي المعتمدة فقط، ويحيل الطوارئ للقنوات الرسمية." : "A chat assistant in both characters' voices that introduces the club, answers only from approved club sources, and refers emergencies to official channels."}</p>
       <dl class="kv"><dt>${esc(L().status)}</dt><dd>${ar ? "قيد التطوير" : "In development"}</dd></dl>
       <button class="btn g" type="button" data-open-asst style="justify-self:start">${esc(L().ctaChat)}</button></article>
     <article class="lab-card idea"><h3>${ar ? "عندك فكرة؟" : "Got an idea?"}</h3><p>${ar ? "سجّلها في بنك الأفكار داخل بوابة الأعضاء. تحصل على رقم مرجعي وشهادة توثيق داخلية تحفظ نسبتها لك." : "Log it in the IdeaVault inside the members portal. You get a reference number and an internal certificate that keeps it credited to you."}</p>
       <a class="btn" href="portal/#ideas">IdeaVault</a></article>
   </div>`;
}

/* ---------- GUIDES / DUO ---------- */
let topic = "ppe", runId = 0, sound = false;
function buildGuides() {
  $("#topics").innerHTML = SC.TOPICS.map(tp => `<button class="topic" type="button" data-k="${tp.k}" aria-pressed="${tp.k === topic}">
    <span class="ic">${SC.icon(tp.ic)}</span><span><b>${esc(tp[lang])}</b><small>${esc(lang === "ar" ? tp.ga : tp.ge)}</small></span><code>${tp.code}</code></button>`).join("");
  $("#botS").innerHTML = SC.robot("saleem"); $("#botM").innerHTML = SC.robot("salma");
  showTopic();
}
function showTopic() {
  const tp = SC.TOPICS.find(x => x.k === topic);
  $("#topicTitle").textContent = tp[lang];
  $("#topicCode").textContent = `${tp.code} · ${lang === "ar" ? "سليم EWA وسلامة EWA" : "Saleem EWA & Salma EWA"}`;
  $("#guideText").innerHTML = `${esc(lang === "ar" ? tp.ga : tp.ge)}<span class="en2" dir="${lang === "ar" ? "ltr" : "rtl"}">${esc(lang === "ar" ? tp.ge : tp.ga)}</span>`;
  $("#log").innerHTML = tp.d.map(([w, a, e]) => msg(w, lang === "ar" ? a : e)).join("");
  $("#chatPlay").textContent = L().play;
  talking(null);
}
const msg = (w, text, cls = "") => `<div class="msg ${w} ${cls}"><span class="av">${SC.avatar(w === "s" ? "saleem" : "salma")}</span><div class="b"><span class="who">${w === "s" ? (lang === "ar" ? "سليم" : "Saleem") : (lang === "ar" ? "سلامة" : "Salma")}</span>${text}</div></div>`;
function talking(w) {
  const s = $("#botS svg"), m = $("#botM svg"); if (!s || !m) return;
  s.classList.toggle("talking", w === "s"); m.classList.toggle("talking", w === "m");
  s.classList.toggle("idle", w === "m"); m.classList.toggle("idle", w === "s");
}
const wait = ms => new Promise(r => setTimeout(r, ms));
function speak(text, who) {
  return new Promise(res => {
    if (!sound || !("speechSynthesis" in window)) return res(false);
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === "ar" ? "ar-SA" : "en-US";
      const vs = speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith(lang));
      if (vs.length) u.voice = vs[who === "s" ? 0 : Math.min(1, vs.length - 1)];
      u.pitch = who === "s" ? .85 : 1.35;
      let done = false; const fin = () => { if (!done) { done = true; res(true); } };
      u.onend = fin; u.onerror = fin; setTimeout(fin, 1500 + text.length * 110);
      speechSynthesis.speak(u);
    } catch (e) { res(false); }
  });
}
async function playChat() {
  const id = ++runId; try { speechSynthesis.cancel(); } catch (e) {}
  const tp = SC.TOPICS.find(x => x.k === topic), log = $("#log");
  log.innerHTML = ""; $("#chatPlay").textContent = L().replay;
  for (const [w, a, e] of tp.d) {
    if (id !== runId) return;
    const text = esc(lang === "ar" ? a : e);
    log.insertAdjacentHTML("beforeend", msg(w, "<i></i><i></i><i></i>", "typing new"));
    const typing = log.lastElementChild; typing.querySelector(".who").remove(); talking(null);
    await wait(reduce ? 40 : 600); if (id !== runId) return;
    typing.outerHTML = msg(w, text, "new"); talking(w);
    const spoke = await speak(lang === "ar" ? a : e, w);
    if (!spoke) await wait(reduce ? 150 : Math.min(3000, 900 + text.length * 30));
  }
  if (id === runId) talking(null);
}
$("#topics").onclick = e => { const b = e.target.closest(".topic"); if (!b) return; topic = b.dataset.k; $$(".topic").forEach(x => x.setAttribute("aria-pressed", x.dataset.k === topic)); runId++; showTopic(); playChat(); };
$("#chatPlay").onclick = playChat;
$("#soundBtn").onclick = () => { sound = !sound; $("#soundBtn").setAttribute("aria-pressed", sound); if (!sound) try { speechSynthesis.cancel(); } catch (e) {} };

/* ---------- MEDIA ---------- */
let tab = "sheets";
function buildMedia() {
  const d = L();
  $("#mediaTabs").innerHTML = [["sheets", d.tabGuides], ["cal", d.tabCal]]
    .map(([k, l]) => `<button class="tab" role="tab" type="button" id="tab-${k}" aria-controls="panel-${k}" aria-selected="${k === tab}" data-k="${k}">${esc(l)}</button>`).join("");
  ["sheets", "cal"].forEach(k => $("#panel-" + k).hidden = k !== tab);
  $("#panel-sheets").innerHTML = `<div class="sheets">${SC.TOPICS.map(tp => `<div class="sheet"><code>${tp.code}</code><div><b>${esc(tp[lang])}</b><span>${esc(lang === "ar" ? tp.ga : tp.ge)}</span></div></div>`).join("")}</div>
    <p class="note" style="margin-top:18px">${esc(d.reportsInPortal)} <a href="portal/#library">${esc(d.portal)}</a></p>`;
  $("#panel-cal").innerHTML = `<div class="empty">${SC.icon("bell")}<p>${esc(d.calEmpty)}</p></div>`;
}
$("#mediaTabs").onclick = e => { const b = e.target.closest(".tab"); if (!b) return; tab = b.dataset.k; buildMedia(); $("#tab-" + tab).focus(); };
$("#mediaTabs").onkeydown = e => {
  const ks = ["sheets", "cal"], i = ks.indexOf(tab);
  const fwd = lang === "ar" ? "ArrowLeft" : "ArrowRight", back = lang === "ar" ? "ArrowRight" : "ArrowLeft";
  if (e.key === fwd || e.key === back) { tab = ks[(i + 1) % 2]; buildMedia(); $("#tab-" + tab).focus(); }
};

/* ---------- FAME / JOIN ---------- */
function buildFame() {
  const set = new Set();
  SC.ACHIEVEMENTS.forEach(a => (a[lang].team || []).forEach(([p]) => { if (!/أعضاء|members/i.test(p)) set.add(p); }));
  $("#names").innerHTML = [...set].map(p => `<span>${esc(p)}</span>`).join("");
  $("#joinDuo").innerHTML = SC.robot("salma", { gear: true, mood: "happy" }) + `<img class="club-logo join-logo" src="assets/img/safety-club-logo.png" alt="نادي السلامة">` + SC.robot("saleem", { gear: true, mood: "happy" });
}

/* ---------- SUPABASE: published achievements ---------- */
async function loadPublished() {
  const C = window.SC_CONFIG || {};
  if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) return;
  try {
    const r = await fetch(`${C.SUPABASE_URL}/rest/v1/public_achievements?select=*&order=achieved_on.asc`, { headers: { apikey: C.SUPABASE_ANON_KEY, Authorization: `Bearer ${C.SUPABASE_ANON_KEY}` } });
    if (!r.ok) return;
    const rows = await r.json();
    rows.forEach(x => {
      if (SC.ACHIEVEMENTS.some(a => a.id === x.slug)) return;
      const side = l => ({ t: x["title_" + l] || x.title_ar, tag: x["category_" + l] || "", short: x["summary_" + l] || "", problem: x["problem_" + l] || "", idea: x["idea_" + l] || "", how: x["execution_" + l] || "", results: x["results_" + l] || "", owners: x.owners_display || "", team: (x.team || []).map(m => [m.name, m.role]) });
      SC.ACHIEVEMENTS.push({ id: x.slug, date: x.achieved_on, icon: x.icon || "clip", color: x.color || "#FFD000", ar: side("ar"), en: side("en"), docs: [], links: (x.links || []).map(l => [l.label, l.url]) });
    });
    buildMuseum(); buildFame();
  } catch (e) { /* public site keeps working on bundled content */ }
}

/* ---------- I18N ---------- */
function applyLang() {
  const d = L();
  document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = lang === "ar" ? "نادي السلامة · EWA Safety Club" : "EWA Safety Club · نادي السلامة";
  $$("[data-t]").forEach(el => {
    const k = el.dataset.t;
    if (k === "heroTitleNoDot") el.textContent = d.heroTitle.replace(/\.$/, "");
    else { const v = tv(k); if (typeof v === "string") el.textContent = v; }
  });
  $(".hero .alt").dir = lang === "ar" ? "ltr" : "rtl"; $(".hero .alt").style.textAlign = lang === "ar" ? "right" : "left";
  $("#langBtn").textContent = d.lang; $("#langBtn").setAttribute("aria-label", lang === "ar" ? "English" : "العربية");
  $("#motionBtn").textContent = reduce ? (lang === "ar" ? "تشغيل الحركة الكاملة" : "Turn full motion on") : (lang === "ar" ? "تقليل الحركة (نسخة خفيفة)" : "Reduce motion (light version)");
  setThemeIcon(); buildNav(); buildHero(); buildStory(); buildAbout(); buildImpact(); buildMuseum(); buildJourney(); buildLab(); buildGuides(); buildMedia(); buildFame();
  runId++; try { speechSynthesis.cancel(); } catch (e) {}
  if (window.SCAssistant) SCAssistant.relang(lang);
}

/* ---------- SCROLL LOOP ---------- */
let ticking = false;
addEventListener("scroll", () => {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => { ticking = false; $("#nav").classList.toggle("solid", scrollY > 30); storyTick(); journeyTick(); });
}, { passive: true });
addEventListener("resize", () => { storyTick(); journeyTick(); });

applyLang();
NAV.forEach(k => { const el = document.getElementById(k); if (el) navIO.observe(el); });
document.addEventListener("click", e => { if (e.target.closest("[data-open-asst]") && window.SCAssistant) SCAssistant.open(); });
loadPublished();
}
