/* Saleem & Salma · public safety assistant
   Answers only from the club's approved content (data.js). When Supabase is configured,
   it asks the "assistant" Edge Function first (AI key stays on the server, RAG over approved sources)
   and falls back to this local engine if that call fails. It never invents procedures. */
{
const esc = SC.esc;
let lang = SC.lang ? SC.lang() : "ar";
let persona = SC.pref.get("persona", "");
let quiz = null;
const root = document.getElementById("asstRoot");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const NAME = { saleem: { ar: "سليم", en: "Saleem" }, salma: { ar: "سلامة", en: "Salma" } };
const TX = {
 ar: { hello: "يا هلا فيك بنادي السلامة! 👋", who: "مع مين تحب تبدأ رحلتك اليوم؟", sDesc: "يسأل الأسئلة اللي في بالك", mDesc: "تعطيك الإرشاد الصح وسببه",
   ph: "اكتب سؤالك…", send: "إرسال", switchP: "بدّل الشخصية", close: "إغلاق", sub: "مساعد السلامة · يجيب من مصادر النادي المعتمدة",
   q: ["عرّفني بالنادي", "وش إنجازاتكم؟", "كيف أستخدم الطفاية؟", "وش أسوي إذا اشتغل الإنذار؟", "اختبار توعوي", "الفعاليات القادمة"],
   start: { saleem: "هلا والله! أنا سليم. اسألني عن النادي أو إنجازاته أو أي إرشاد سلامة، وإذا ما عندي معلومة معتمدة بقولك بصراحة.", salma: "هلا فيك! أنا سلامة. أقدر أعرّفك بالنادي وأشرح لك إرشادات السلامة وسببها، وأسوي لك اختبار توعوي سريع." },
   unknown: "ما عندي معلومة معتمدة عن هذا السؤال، وما أبي أعطيك شي غير موثق. تقدر تسألني عن النادي، الإنجازات، الأرقام، أو أي إرشاد من الإرشادات العشرة.",
   quizIntro: "يلا نختبر وعيك بخمس أسئلة سريعة:", quizEnd: (s, t) => `خلصنا! جبت ${SC.num(s, "ar")} من ${SC.num(t, "ar")}. ${s === t ? "ممتاز، وعيك عالي!" : "راجع قسم الإرشادات وجرب مرة ثانية."}` },
 en: { hello: "Welcome to the Safety Club! 👋", who: "Who would you like to start your journey with today?", sDesc: "Asks the questions on your mind", mDesc: "Gives you the right guideline and why",
   ph: "Type your question…", send: "Send", switchP: "Switch character", close: "Close", sub: "Safety assistant · answers from approved club sources",
   q: ["Tell me about the club", "What have you achieved?", "How do I use an extinguisher?", "What do I do when the alarm sounds?", "Awareness quiz", "Upcoming events"],
   start: { saleem: "Hey! I'm Saleem. Ask me about the club, its achievements or any safety guideline. If I don't have approved information, I'll tell you straight.", salma: "Hi! I'm Salma. I can introduce the club, explain safety guidelines and why they matter, and give you a quick awareness quiz." },
   unknown: "I don't have approved information on that, and I won't give you anything undocumented. Ask me about the club, its achievements, the numbers, or any of the ten guidelines.",
   quizIntro: "Let's test your awareness with five quick questions:", quizEnd: (s, t) => `Done! You got ${s} of ${t}. ${s === t ? "Excellent awareness!" : "Check the guidelines section and try again."}` }
};
const X = () => TX[lang];

/* ---------- local knowledge engine ---------- */
const KW = {
  emergency: ["حريق الحين", "حريق الآن", "طوارئ", "طارئ", "إصابة", "اصابة", "نزيف", "اختناق", "إغماء", "اغماء", "انفجار", "emergency", "injured", "bleeding", "fire now", "help now"],
  quiz: ["اختبار", "اختبرني", "سؤال توعوي", "quiz", "test me"],
  about: ["عرفني", "عرّفني", "من انتم", "مين انتم", "النادي", "تعريف", "about", "who are you", "the club"],
  goals: ["أهداف", "اهداف", "رؤية", "رؤيه", "رسالة", "قيم", "goals", "vision", "mission", "values"],
  ach: ["إنجاز", "انجاز", "إنجازات", "انجازات", "سويتوا", "achieve", "achievement"],
  numbers: ["أرقام", "ارقام", "أثر", "اثر", "كم عدد", "إحصائ", "احصائ", "impact", "numbers", "how many", "stats"],
  events: ["فعالي", "فعاليات", "قادمة", "ورشة", "events", "upcoming", "workshop"],
  join: ["انضم", "تسجيل", "اسجل", "أسجل", "عضوية", "join", "sign up", "member"],
  portal: ["بوابة", "تسجيل دخول", "portal", "login", "hq"],
  reports: ["تقرير", "تقارير", "report"],
  drill: ["تمرين", "drill", "evacuation drill"],
  vision: ["safety vision", "رؤية السلامة", "ذكاء", "رؤية حاسوبية", "ai", "computer vision"]
};
const TOPIC_KW = {
  ppe: ["معدات", "خوذة", "خوذه", "نظارة", "قفاز", "حذاء", "ppe", "helmet", "gloves", "goggles"],
  ext: ["طفاية", "طفايه", "طفايات", "pass", "extinguisher"],
  lines: ["خطوط", "خط", "أرضية", "ارضية", "ألوان", "floor", "lines", "marking"],
  exits: ["باب الطوارئ", "أبواب", "مخرج", "exit door", "emergency door", "exits"],
  evac: ["إخلاء", "اخلاء", "الإنذار اشتغل", "الانذار اشتغل", "نقطة التجمع", "evacuat", "alarm sounds", "assembly"],
  alarm: ["زر الإنذار", "زر الانذار", "دخان", "fire alarm", "smoke", "call point"],
  elec: ["كهرباء", "كيابل", "كيبل", "أفياش", "افياش", "أسلاك", "electric", "cable", "socket", "wire"],
  house: ["ترتيب", "مرتب", "تكدس", "housekeeping", "tidy", "clutter"],
  report: ["بلاغ", "أبلغ", "ابلغ", "كاد أن يقع", "باركود", "report a hazard", "near miss", "qr"],
  heat: ["حرارة", "حر", "شمس", "صيف", "دوخة", "heat", "sun", "summer", "dizzy"]
};
const has = (q, list) => list.some(k => q.includes(k));
function local(qRaw) {
  const q = qRaw.toLowerCase();
  const T = SC.T[lang], ar = lang === "ar";
  if (has(q, KW.emergency)) return SC.EMERGENCY[lang];
  if (has(q, KW.quiz)) { startQuiz(); return null; }
  for (const [k, list] of Object.entries(TOPIC_KW)) if (has(q, list)) {
    const tp = SC.TOPICS.find(t => t.k === k);
    return `<b>${esc(tp[lang])} · ${tp.code}</b><br>${esc(ar ? tp.ga : tp.ge)}<br><a href="#guides">${ar ? "شوف الحوار كامل في قسم الإرشادات" : "See the full conversation in Guidelines"}</a>`;
  }
  if (has(q, KW.vision)) { const a = SC.ACHIEVEMENTS.find(x => x.id === "ewa-safety-vision")[lang]; return `<b>${esc(a.t)}</b><br>${esc(a.short)}<br><a href="achievement.html#ewa-safety-vision">${ar ? "التفاصيل" : "Details"}</a>`; }
  if (has(q, KW.drill)) { const a = SC.ACHIEVEMENTS.find(x => x.id === "evacuation-drill")[lang]; return `<b>${esc(a.t)}</b><br>${esc(a.results)}`; }
  if (has(q, KW.reports)) return (ar ? "عند النادي ٣ تقارير تفقدية موثقة، والتفاصيل متاحة لأعضاء النادي داخل " : "The club has 3 documented inspection reports; full details are available to club members in the ") + `<a href="portal/#library">${esc(T.portal)}</a>`;
  if (has(q, KW.ach)) return (ar ? "هذي إنجازات النادي الموثقة:" : "The club's documented achievements:") + "<br>" + SC.ACHIEVEMENTS.map(a => `• <a href="achievement.html#${a.id}">${esc(a[lang].t)}</a> · ${esc(SC.fmtDate(a.date, lang))}`).join("<br>");
  if (has(q, KW.numbers)) return SC.METRICS.filter(m => m.v !== null).map(m => `• ${SC.num(m.v, lang)} ${esc(m[lang])}`).join("<br>") + `<br><span style="opacity:.7">${ar ? "كل رقم من تقارير النادي المعتمدة." : "Every figure comes from the club's approved reports."}</span>`;
  if (has(q, KW.goals)) return `<b>${esc(T.vision)}:</b> ${esc(T.visionText)}<br><b>${esc(T.mission)}:</b> ${esc(T.missionText)}<br><span style="opacity:.7">${esc(T.draft)}</span>`;
  if (has(q, KW.events)) return esc(T.calEmpty);
  if (has(q, KW.join)) return esc(T.joinText) + ` <a href="portal/">${esc(T.portal)}</a>`;
  if (has(q, KW.portal)) return (ar ? "بوابة الأعضاء خاصة بأعضاء النادي وإدارته، وتحتاج حساب من إدارة النادي: " : "The members portal is for club members and leadership and needs an account from club leadership: ") + `<a href="portal/">${esc(T.portal)}</a>`;
  if (has(q, KW.about)) return `${esc(T.aboutText)}<br>${ar ? "يقود النادي م. عمر تنكر مع م. أمجاد الحربي، وقائدة الفريق أصيل جابر، ويضم ١٢ عضوًا." : "The club is led by Eng. Omar Tankar with Eng. Amjad Al-Harbi, team leader Aseel Jaber and 12 members."}`;
  if (/^(هلا|السلام|مرحبا|hi|hello|hey)/.test(q.trim())) return X().start[persona || "salma"];
  return X().unknown;
}

async function remote(q) {
  const C = window.SC_CONFIG || {};
  if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) return null;
  try {
    const r = await fetch(`${C.SUPABASE_URL}/functions/v1/${C.ASSISTANT_FUNCTION || "assistant"}`, {
      method: "POST", headers: { "Content-Type": "application/json", apikey: C.SUPABASE_ANON_KEY, Authorization: `Bearer ${C.SUPABASE_ANON_KEY}` },
      body: JSON.stringify({ message: q, persona, lang, scope: "public" })
    });
    if (!r.ok) return null;
    const j = await r.json();
    return j.reply ? esc(j.reply).replace(/\n/g, "<br>") : null;
  } catch (e) { return null; }
}

/* ---------- UI ---------- */
function render() {
  root.innerHTML = `
   <button class="asst-fab" type="button" id="asstFab" aria-haspopup="dialog">${SC.robot("saleem")}${SC.robot("salma")}<span>${lang === "ar" ? "مساعد السلامة" : "Safety assistant"}</span></button>
   <div class="asst" id="asst" role="dialog" aria-modal="false" aria-label="${lang === "ar" ? "مساعد السلامة" : "Safety assistant"}">
     <div class="asst-h" id="asstH"></div>
     <div class="asst-body" id="asstBody" aria-live="polite"></div>
     <form class="asst-f" id="asstF" autocomplete="off"><input id="asstIn" type="text" placeholder="${esc(X().ph)}" aria-label="${esc(X().ph)}" maxlength="400"><button type="submit" aria-label="${esc(X().send)}">${SC.icon("send", 2.2)}</button></form>
   </div>`;
  document.getElementById("asstFab").onclick = open;
  document.getElementById("asstF").onsubmit = e => { e.preventDefault(); const i = document.getElementById("asstIn"); const v = i.value.trim(); if (v) { i.value = ""; ask(v); } };
  header(); body();
  if (!SC.pref.get("hello", "")) setTimeout(hello, reduce ? 0 : 2400);
}
function header(mood = "happy") {
  const h = document.getElementById("asstH"); if (!h) return;
  const p = persona || "salma";
  h.innerHTML = `${persona ? SC.avatar(p, mood) : SC.mark()}<div><b>${persona ? esc(NAME[p][lang]) + " EWA" : esc(X().hello)}</b><small>${esc(X().sub)}</small></div>
   <div class="sp">${persona ? `<button class="ibtn" type="button" id="asstSwitch" aria-label="${esc(X().switchP)}" title="${esc(X().switchP)}">${SC.icon("bot")}</button>` : ""}<button class="ibtn" type="button" id="asstClose" aria-label="${esc(X().close)}">${SC.icon("close")}</button></div>`;
  const svg = h.querySelector("svg"); if (svg) svg.style.width = "40px";
  document.getElementById("asstClose").onclick = close;
  const sw = document.getElementById("asstSwitch"); if (sw) sw.onclick = () => { persona = ""; SC.pref.set("persona", ""); header(); body(); };
}
function body() {
  const b = document.getElementById("asstBody"); if (!b) return;
  if (!persona) {
    b.innerHTML = `<p style="font-size:17px;font-weight:700">${esc(X().hello)}<br>${esc(X().who)}</p>
     <div class="pick"><button type="button" data-p="saleem">${SC.robot("saleem", { gear: true })}<b>${esc(NAME.saleem[lang])}</b><small>${esc(X().sDesc)}</small></button>
     <button type="button" data-p="salma">${SC.robot("salma", { gear: true })}<b>${esc(NAME.salma[lang])}</b><small>${esc(X().mDesc)}</small></button></div>`;
    b.querySelectorAll("[data-p]").forEach(x => x.onclick = () => choose(x.dataset.p));
    return;
  }
  b.innerHTML = "";
  bot(X().start[persona]);
  quick();
}
function choose(p) { persona = p; SC.pref.set("persona", p); header(); body(); document.getElementById("asstIn").focus(); }
function bot(html) {
  const b = document.getElementById("asstBody");
  b.insertAdjacentHTML("beforeend", `<div class="msg ${persona === "saleem" ? "s" : "m"} new"><span class="av">${SC.avatar(persona || "salma", "happy")}</span><div class="b">${html}</div></div>`);
  b.scrollTop = b.scrollHeight;
}
function user(text) {
  const b = document.getElementById("asstBody");
  b.insertAdjacentHTML("beforeend", `<div class="msg u new"><div class="b">${esc(text)}</div></div>`);
  b.scrollTop = b.scrollHeight;
}
function quick() {
  const b = document.getElementById("asstBody");
  b.insertAdjacentHTML("beforeend", `<div class="quick">${X().q.map(q => `<button type="button">${esc(q)}</button>`).join("")}</div>`);
  b.lastElementChild.querySelectorAll("button").forEach(x => x.onclick = () => ask(x.textContent));
}
async function ask(q) {
  if (!persona) { persona = "salma"; header(); document.getElementById("asstBody").innerHTML = ""; }
  user(q);
  const b = document.getElementById("asstBody");
  b.insertAdjacentHTML("beforeend", `<div class="msg ${persona === "saleem" ? "s" : "m"} typing" id="asstTyping"><span class="av">${SC.avatar(persona, "think")}</span><div class="b"><i></i><i></i><i></i></div></div>`);
  b.scrollTop = b.scrollHeight; header("think");
  const isEmergency = KW.emergency.some(k => q.toLowerCase().includes(k));
  let ans = isEmergency ? null : await remote(q);
  await new Promise(r => setTimeout(r, reduce ? 50 : 500));
  document.getElementById("asstTyping")?.remove(); header("happy");
  if (ans == null) ans = local(q);
  if (ans != null) bot(ans);
}
function startQuiz() { quiz = { i: 0, s: 0 }; bot(esc(X().quizIntro)); qStep(); }
function qStep() {
  const Q = SC.QUIZ[quiz.i][lang];
  bot(`<b>${SC.num(quiz.i + 1, lang)}/${SC.num(SC.QUIZ.length, lang)} · ${esc(Q[0])}</b><div class="qz">${Q[1].map((o, j) => `<button type="button" data-j="${j}">${esc(o)}</button>`).join("")}</div>`);
  const box = document.getElementById("asstBody").lastElementChild;
  box.querySelectorAll(".qz button").forEach(btn => btn.onclick = () => {
    if (box.dataset.done) return; box.dataset.done = 1;
    const ok = +btn.dataset.j === Q[2]; if (ok) quiz.s++;
    btn.classList.add(ok ? "ok" : "no"); box.querySelectorAll(".qz button")[Q[2]].classList.add("ok");
    quiz.i++;
    setTimeout(() => { if (quiz.i < SC.QUIZ.length) qStep(); else { bot(esc(X().quizEnd(quiz.s, SC.QUIZ.length))); quick(); } }, reduce ? 50 : 700);
  });
}
function hello() {
  if (document.getElementById("asst")?.classList.contains("open")) return;
  const d = document.createElement("div"); d.className = "asst-hello"; d.id = "asstHello";
  d.innerHTML = `<button type="button" aria-label="${esc(X().close)}">${SC.icon("close")}</button><b>${esc(X().hello)}</b><br>${esc(X().who)}
    <div style="display:flex;gap:8px;margin-top:10px"><button type="button" class="btn y" style="position:static;width:auto;height:auto;min-height:40px;padding:6px 14px" data-p="saleem">${esc(NAME.saleem[lang])}</button><button type="button" class="btn t" style="position:static;width:auto;height:auto;min-height:40px;padding:6px 14px" data-p="salma">${esc(NAME.salma[lang])}</button></div>`;
  document.body.appendChild(d);
  d.querySelector("button").onclick = () => { d.remove(); SC.pref.set("hello", "1"); };
  d.querySelectorAll("[data-p]").forEach(x => x.onclick = () => { d.remove(); SC.pref.set("hello", "1"); open(); choose(x.dataset.p); });
}
function open() {
  document.getElementById("asstHello")?.remove(); SC.pref.set("hello", "1");
  document.getElementById("asst").classList.add("open"); document.getElementById("asstFab").style.display = "none";
  (document.querySelector("#asst [data-p]") || document.getElementById("asstIn")).focus();
}
function close() { document.getElementById("asst").classList.remove("open"); const f = document.getElementById("asstFab"); f.style.display = ""; f.focus(); }
document.addEventListener("keydown", e => { if (e.key === "Escape" && document.getElementById("asst")?.classList.contains("open")) close(); });

window.SCAssistant = { open, close, relang(l) { const wasOpen = document.getElementById("asst")?.classList.contains("open"); lang = l; render(); if (wasOpen) open(); } };
render();
}
