/* Saleem EWA (boy) and Salma EWA (girl): the club's original characters.
   Shapes, colours and features are kept from the original site; "gear" adds the
   reflective safety vest, and "mood" switches the expression (idle / think / happy). */
window.SC = window.SC || {};

SC.robot = function (kind, opt = {}) {
  const saleem = kind === "saleem";
  const C = saleem ? "#FFFFFF" : "#FFD000";
  const ink = "#0B1E26";
  const mood = opt.mood || "idle";
  const top = saleem
    ? '<rect x="53" y="4" width="14" height="11" rx="3.5" fill="#FFD000"/>'
    : '<path d="M42 3 58 10 42 17Z M78 3 62 10 78 17Z" fill="#FFD000"/><circle cx="60" cy="10" r="4.5" fill="#FFD000"/>';
  const eyes = mood === "think"
    ? '<circle class="eye" cx="50" cy="43" r="5.5" fill="#FFD000"/><circle class="eye" cx="74" cy="43" r="5.5" fill="#FFD000"/>'
    : '<circle class="eye" cx="48" cy="46" r="6.5" fill="#FFD000"/><circle class="eye" cx="72" cy="46" r="6.5" fill="#FFD000"/>';
  const mouth = mood === "think"
    ? '<path class="mouth" d="M53 59 H67" stroke="#FFD000" stroke-width="3.6" fill="none" stroke-linecap="round"/>'
    : mood === "happy"
    ? '<path class="mouth" d="M49 55 Q60 67 71 55" stroke="#FFD000" stroke-width="3.8" fill="none" stroke-linecap="round"/>'
    : '<path class="mouth" d="M51 57 Q60 64 69 57" stroke="#FFD000" stroke-width="3.6" fill="none" stroke-linecap="round"/>';
  const vestCol = saleem ? "#F15922" : "#1D9C9E";
  const vest = opt.gear
    ? `<path d="M35 92 Q35 84 43 84 H50 L60 98 L70 84 H77 Q85 84 85 92 V124 Q85 134 75 134 H45 Q35 134 35 124Z" fill="${vestCol}"/>
       <rect x="35" y="110" width="50" height="5" fill="#D7E549"/><rect x="35" y="119" width="50" height="5" fill="#D7E549" opacity=".85"/>`
    : "";
  const label = opt.label || (saleem ? "Saleem EWA" : "Salma EWA");
  return `<svg class="robot robot-${kind} mood-${mood} ${opt.cls || ""}" viewBox="0 0 120 150" role="img" aria-label="${label}">
    ${top}
    <rect x="20" y="20" width="80" height="58" rx="20" fill="${C}"/>
    <rect x="31" y="31" width="58" height="36" rx="12" fill="${ink}"/>
    ${eyes}${mouth}
    <rect x="23" y="88" width="8" height="36" rx="4" fill="${C}"/>
    <rect x="89" y="88" width="8" height="36" rx="4" fill="${C}"/>
    <rect x="35" y="84" width="50" height="50" rx="14" fill="${C}"/>
    ${vest}
    <path d="M60 92 75 97.5V108c0 9.5-6.8 15-15 18.5-8.2-3.5-15-9-15-18.5V97.5Z" fill="${ink}"/>
    <path d="m53 108.5 5 5 9.5-10" stroke="#FFD000" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
};
SC.avatar = (k, mood) => SC.robot(k, { mood }).replace('viewBox="0 0 120 150"', 'viewBox="18 0 84 82"');

/* Logos: the Safety Club mascot logo and the Energy & Water Academy logo (both supplied by the club).
   SC.ROOT resolves asset paths from any page depth (site root or /portal/). */
SC.ROOT = ((document.currentScript && document.currentScript.src) || "").replace(/assets\/js\/characters\.js.*$/, "");
SC.mark = () => `<img class="club-logo" src="${SC.ROOT}assets/img/safety-club-logo.png" alt="نادي السلامة · EWA Safety Club">`;
SC.academy = (tone = "white") => `<img class="academy-logo academy-${tone}" src="${SC.ROOT}assets/img/ewa-academy-${tone === "ink" ? "ink" : "white"}.png" alt="أكاديمية الطاقة والمياه · Energy & Water Academy">`;
/* Both logos side by side, as in the club's header: academy · divider · club */
SC.lockup = (tone = "white") => `<span class="lockup lockup-${tone}">${SC.academy(tone)}<i class="lk-div" aria-hidden="true"></i>${SC.mark()}</span>`;

SC.I = {
  helmet:'<path d="M3 18h18M5 18v-3a7 7 0 0 1 14 0v3M10 8v4M14 8v4"/>',
  ext:'<path d="M9 9h6v11a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1ZM12 9V6M10 6h5l2-2M15 6c2.5 0 4 1.5 4 4.5"/>',
  lines:'<path d="M3 21 21 3M3 14 14 3M10 21 21 10"/>',
  door:'<path d="M5 21V3h10v18M15 6l4 1v13l-4 1M12 12h.01M3 21h18"/>',
  exit:'<path d="M14 4h5v16h-5M3 12h11M10 8l4 4-4 4"/>',
  bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4ZM10 21h4"/>',
  bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>',
  box:'<path d="m3 7 9-4 9 4v10l-9 4-9-4ZM3 7l9 4 9-4M12 11v10"/>',
  qr:'<path d="M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h2v2h-2ZM18 18h2v2h-2ZM14 19h2M19 14h1"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',
  clip:'<path d="M9 4h6v3H9zM7 5H5v16h14V5h-2M8 12l3 3 5-6"/>',
  home:'<path d="M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6"/>',
  wrench:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5Z"/>',
  bot:'<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M3 13v2M21 13v2"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  close:'<path d="M6 6l12 12M18 6 6 18"/>',
  chat:'<path d="M4 5h16v11H9l-5 4Z"/>',
  play:'<path d="M7 4v16l13-8Z" fill="currentColor"/>',
  moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  share:'<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>',
  doc:'<path d="M6 3h8l4 4v14H6ZM14 3v4h4M9 12h6M9 16h6"/>',
  screen:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  send:'<path d="M4 12 20 4l-6 16-3-7Z"/>'
};
SC.icon = (k, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SC.I[k] || ""}</svg>`;

SC.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
SC.ARD = "٠١٢٣٤٥٦٧٨٩";
SC.num = (n, lang) => lang === "ar" ? String(n).replace(/\d/g, d => SC.ARD[d]) : String(n);
SC.fmtDate = (iso, lang) => {
  try { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(lang === "ar" ? "ar-SA-u-ca-gregory-nu-arab" : "en-GB", { day: "numeric", month: "long", year: "numeric" }); }
  catch (e) { return iso; }
};

/* Shared preferences (language + theme) */
SC.pref = {
  get(k, d) { try { return localStorage.getItem("sc2-" + k) || d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("sc2-" + k, v); } catch (e) {} }
};
SC.applyTheme = t => { if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; };
