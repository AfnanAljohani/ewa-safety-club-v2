/* Safety Club HQ · internal platform (Supabase Auth + Postgres with Row Level Security)
   Every read and write goes through Supabase with the signed-in member's token, so the database
   policies, not this file, decide what each role can see or change. */
const C = window.SC_CONFIG || {};
const esc = SC.esc;
const $ = s => document.querySelector(s);
const app = $("#app");
let lang = document.documentElement.lang === "en" ? "en" : "ar";
let sb = null, me = null, profiles = [], committees = [], demo = null;

const D = {
 ar: { hq: "Safety Club HQ", sub: "بوابة أعضاء نادي السلامة", dashboard: "لوحة التحكم", impact: "المتحف والأثر", tasks: "المهام والمشاريع", meetings: "الاجتماعات", initiatives: "المبادرات والفعاليات", ideas: "بنك الأفكار", achievements: "الإنجازات", members: "الأعضاء", library: "المكتبة الرقمية", reports: "مركز التقارير", audit: "سجل العمليات", assistant: "المساعد الذكي", site: "الموقع العام",
   signin: "تسجيل الدخول", email: "البريد الإلكتروني", password: "كلمة المرور", magic: "أرسل لي رابط دخول", signout: "تسجيل الخروج", inviteOnly: "الحسابات تُنشأ بدعوة من إدارة النادي فقط.", magicSent: "أرسلنا رابط الدخول إلى بريدك.",
   setupT: "المنصة الداخلية جاهزة، وتحتاج ربطها بقاعدة البيانات", setupP: "هذه منصة حقيقية بتسجيل دخول وصلاحيات على مستوى قاعدة البيانات، وليست واجهة تجريبية. لتفعيلها:",
   setup: ["أنشئ مشروعًا مجانيًا في supabase.com", "شغّل ملفات <code>supabase/migrations</code> بالترتيب في SQL Editor", "أوقف التسجيل العام من Authentication ← Providers ← Email (Allow new users to sign up: Off)", "انسخ Project URL و anon key إلى <code>assets/js/config.js</code>", "ادعُ الأعضاء من Authentication ← Users ← Invite، ثم عيّن دور Super Admin لحسابك من جدول profiles"],
   inactive: "حسابك غير مفعّل بعد. تواصل مع إدارة النادي.", hello: "هلا", welcomeSub: "هذا ملخص يومك في نادي السلامة.",
   myToday: "مهامي اليوم والمتأخرة", upcoming: "الاجتماعات القادمة", news: "الإعلانات", progress: "نسبة إنجاز المهام", pending: "الطلبات المعلقة", current: "المبادرات الحالية", deadlines: "المواعيد النهائية (٧ أيام)", updates: "آخر التحديثات", kpis: "مؤشرات أداء النادي", quick: "اختصارات",
   newTask: "مهمة جديدة", newIdea: "فكرة جديدة", newAch: "إنجاز جديد", newMeeting: "اجتماع جديد", newInit: "مبادرة جديدة", newDoc: "ملف جديد", newNews: "إعلان جديد",
   none: "لا يوجد شيء هنا بعد.", save: "حفظ", cancel: "إلغاء", del: "حذف", edit: "تعديل", close: "إغلاق", add: "إضافة", open: "فتح", saved: "تم الحفظ", failed: "تعذّر الحفظ", confirmDel: "تأكيد الحذف النهائي؟",
   title: "العنوان", desc: "الوصف", status: "الحالة", priority: "الأولوية", due: "الموعد النهائي", start: "تاريخ البدء", assignee: "المسؤول", progressL: "نسبة الإنجاز", initiative: "المبادرة", committee: "اللجنة", comments: "التعليقات", addComment: "أضف تعليقًا", mine: "مهامي", all: "الكل",
   kanban: "Kanban", list: "قائمة", calendar: "تقويم", timeline: "خط زمني",
   st: { todo: "للتنفيذ", doing: "قيد التنفيذ", review: "مراجعة", done: "منجزة" }, pr: { low: "منخفضة", medium: "متوسطة", high: "عالية" },
   when: "الموعد", location: "المكان", agenda: "جدول الأعمال", minutes: "محضر الاجتماع", attendance: "الحضور", decisions: "القرارات", toTask: "حوّل لمهمة", visibility: "من يطّلع", vis: { members: "كل الأعضاء", leaders: "القيادة فقط", public: "عام" }, att: { present: "حاضر", excused: "معتذر", absent: "غائب" }, exportPdf: "تصدير PDF", past: "السابقة", decisionOwner: "مسؤول القرار",
   stages: { idea: "فكرة", review: "مراجعة", approved: "اعتماد", planning: "تخطيط", execution: "تنفيذ", evaluation: "تقييم", documented: "توثيق", published: "نشر" }, beneficiaries: "عدد المستفيدين", outcomes: "النتائج", evaluation: "التقييم", next: "المرحلة التالية", prev: "المرحلة السابقة",
   ref: "الرقم المرجعي", owner: "صاحب الفكرة", submitted: "تاريخ التقديم", problem: "المشكلة التي تعالجها", versions: "سجل الإصدارات", original: "النسخة الأصلية", contributors: "المساهمون", cert: "شهادة التوثيق", changeOwner: "تغيير صاحب الفكرة (إجراء موثق)", reason: "سبب التغيير (إلزامي)", ideaStatus: { submitted: "مقدّمة", under_review: "قيد المراجعة", approved: "معتمدة", in_progress: "قيد التنفيذ", implemented: "منفّذة", archived: "مؤرشفة" },
   croles: { owner: "صاحب الفكرة", developer: "مطوّر", implementer: "منفّذ", contributor: "مساهم", supervisor: "مشرف" }, consentCredit: "أوافق على إظهار اسمي عند نشر المشروع", ideaNote: "يوثّق بنك الأفكار المساهمات ونسب الأفكار داخل النادي، ولا يُعد تسجيلًا رسميًا للملكية الفكرية.", implemented: "تاريخ التنفيذ",
   achStatus: { draft: "مسودة", submitted: "بانتظار الاعتماد", approved: "معتمد", published: "منشور", rejected: "مرفوض" }, approve: "اعتماد ونشر", reject: "رفض", submit: "إرسال للاعتماد", consent: "كل الأسماء المذكورة وافقت على الظهور في الموقع العام", owners: "أصحاب الفكرة (كما تظهر للعامة)", team: "فريق العمل (اسم - دور، سطر لكل شخص)", links: "روابط (عنوان | رابط، سطر لكل رابط)", slug: "معرّف الرابط (إنجليزي)", date: "التاريخ", category: "التصنيف", summary: "ملخص قصير", idea: "الفكرة", how: "آلية التنفيذ", results: "النتائج والأثر", english: "النسخة الإنجليزية (اختياري)", onSite: "يظهر في الموقع العام",
   role: "الدور", roles: { super_admin: "مشرف النظام", president: "رئيس النادي", vice_president: "نائب الرئيس", committee_leader: "قائد لجنة", member: "عضو", viewer: "مطّلع من الإدارة" }, nameAr: "الاسم بالعربي", nameEn: "الاسم بالإنجليزي", position: "المنصب", skills: "المهارات (افصل بفاصلة)", resp: "المسؤوليات", hours: "الساعات التطوعية", active: "نشط", publicConsent: "أوافق على الظهور في لوحة الشرف بعد اعتماد الإدارة", invite: "دعوة عضو", inviteHow: "لأمان الحسابات، تتم الدعوة من لوحة Supabase: Authentication ← Users ← Invite user. يظهر العضو هنا تلقائيًا بعد قبول الدعوة، ثم عدّل دوره ولجنته.", committeesT: "اللجان", newCommittee: "لجنة جديدة", leader: "القائد",
   search: "ابحث في المكتبة…", cat: { policies: "اللوائح والسياسات", forms: "النماذج الرسمية", presentations: "العروض التقديمية", reports: "التقارير", designs: "التصاميم", identity: "الهوية البصرية", training: "المواد التدريبية", archive: "أرشيف النادي" }, url: "الرابط",
   period: "الفترة", week: "هذا الأسبوع", month: "هذا الشهر", year: "هذه السنة", allTime: "كل الفترات", exportCsv: "تصدير Excel (CSV)", printRep: "طباعة / PDF", byCommittee: "أداء اللجان", tasksDone: "مهام منجزة", tasksOpen: "مهام مفتوحة", attendRate: "نسبة الحضور", ideasN: "أفكار مقدّمة", achN: "إنجازات منشورة", initN: "مبادرات", hoursN: "ساعات تطوعية", kpiTarget: "مؤشرات الأداء",
   actor: "المنفّذ", action: "العملية", table: "الجدول", at: "الوقت", leadersOnly: "هذا القسم لقيادة النادي فقط.",
   asstHint: "اسأل عن مهامك، لخّص اجتماعًا، اطلب مسودة تقرير، أو اقترح فكرة فعالية.", asstOff: "المساعد الذكي غير مفعّل بعد. انشر الدالة assistant وأضف مفتاح الذكاء الاصطناعي كسرّ في Supabase (راجعي docs/04-assistants.md).", send: "إرسال",
   verifyT: "التحقق من سجل فكرة", verifyOk: "هذه الفكرة مسجلة في بنك أفكار نادي السلامة", verifyNo: "لم نجد فكرة بهذا الرمز.", version: "الإصدار",
   theme: "الوضع الليلي", langB: "EN", newsBody: "النص", pinned: "تثبيت" },
 en: { hq: "Safety Club HQ", sub: "Safety Club members portal", dashboard: "Dashboard", impact: "Museum & impact", tasks: "Tasks & projects", meetings: "Meetings", initiatives: "Initiatives & events", ideas: "IdeaVault", achievements: "Achievements", members: "Members", library: "Digital library", reports: "Reports", audit: "Audit log", assistant: "AI assistant", site: "Public site",
   signin: "Sign in", email: "Email", password: "Password", magic: "Email me a sign-in link", signout: "Sign out", inviteOnly: "Accounts are created by club leadership invitation only.", magicSent: "We sent a sign-in link to your email.",
   setupT: "The internal platform is ready and needs its database connected", setupP: "This is a real platform with sign-in and database-level permissions, not a demo screen. To activate it:",
   setup: ["Create a free project at supabase.com", "Run the files in <code>supabase/migrations</code> in order in the SQL Editor", "Turn off public sign-ups in Authentication → Providers → Email", "Copy the Project URL and anon key into <code>assets/js/config.js</code>", "Invite members from Authentication → Users → Invite, then set your own role to Super Admin in the profiles table"],
   inactive: "Your account isn't active yet. Contact club leadership.", hello: "Hi", welcomeSub: "Here's your day at the Safety Club.",
   myToday: "My tasks today & overdue", upcoming: "Upcoming meetings", news: "Announcements", progress: "Task completion", pending: "Pending requests", current: "Current initiatives", deadlines: "Deadlines (7 days)", updates: "Latest updates", kpis: "Club KPIs", quick: "Shortcuts",
   newTask: "New task", newIdea: "New idea", newAch: "New achievement", newMeeting: "New meeting", newInit: "New initiative", newDoc: "New file", newNews: "New announcement",
   none: "Nothing here yet.", save: "Save", cancel: "Cancel", del: "Delete", edit: "Edit", close: "Close", add: "Add", open: "Open", saved: "Saved", failed: "Couldn't save", confirmDel: "Confirm permanent delete?",
   title: "Title", desc: "Description", status: "Status", priority: "Priority", due: "Due date", start: "Start date", assignee: "Assignee", progressL: "Progress", initiative: "Initiative", committee: "Committee", comments: "Comments", addComment: "Add a comment", mine: "Mine", all: "All",
   kanban: "Kanban", list: "List", calendar: "Calendar", timeline: "Timeline",
   st: { todo: "To do", doing: "In progress", review: "Review", done: "Done" }, pr: { low: "Low", medium: "Medium", high: "High" },
   when: "When", location: "Location", agenda: "Agenda", minutes: "Minutes", attendance: "Attendance", decisions: "Decisions", toTask: "Make a task", visibility: "Visible to", vis: { members: "All members", leaders: "Leadership only", public: "Public" }, att: { present: "Present", excused: "Excused", absent: "Absent" }, exportPdf: "Export PDF", past: "Past", decisionOwner: "Decision owner",
   stages: { idea: "Idea", review: "Review", approved: "Approved", planning: "Planning", execution: "Execution", evaluation: "Evaluation", documented: "Documented", published: "Published" }, beneficiaries: "Beneficiaries", outcomes: "Outcomes", evaluation: "Evaluation", next: "Next stage", prev: "Previous stage",
   ref: "Reference", owner: "Idea owner", submitted: "Submitted", problem: "Problem it solves", versions: "Version history", original: "Original submission", contributors: "Contributors", cert: "Certificate", changeOwner: "Change idea owner (documented procedure)", reason: "Reason (required)", ideaStatus: { submitted: "Submitted", under_review: "Under review", approved: "Approved", in_progress: "In progress", implemented: "Implemented", archived: "Archived" },
   croles: { owner: "Idea owner", developer: "Developer", implementer: "Implementer", contributor: "Contributor", supervisor: "Supervisor" }, consentCredit: "I agree to be credited by name when the project is published", ideaNote: "IdeaVault documents contributions and idea credit inside the club. It is not a formal intellectual-property registration.", implemented: "Implemented on",
   achStatus: { draft: "Draft", submitted: "Awaiting approval", approved: "Approved", published: "Published", rejected: "Rejected" }, approve: "Approve & publish", reject: "Reject", submit: "Submit for approval", consent: "Everyone named has agreed to appear on the public site", owners: "Idea owners (as shown publicly)", team: "Team (name - role, one per line)", links: "Links (label | url, one per line)", slug: "Link id (English)", date: "Date", category: "Category", summary: "Short summary", idea: "The idea", how: "How it was done", results: "Results & impact", english: "English version (optional)", onSite: "Live on the public site",
   role: "Role", roles: { super_admin: "Super Admin", president: "Club President", vice_president: "Vice President", committee_leader: "Committee Leader", member: "Member", viewer: "Management Viewer" }, nameAr: "Name (Arabic)", nameEn: "Name (English)", position: "Position", skills: "Skills (comma separated)", resp: "Responsibilities", hours: "Volunteer hours", active: "Active", publicConsent: "I agree to appear in the hall of fame after leadership approval", invite: "Invite member", inviteHow: "For account security, invitations are sent from the Supabase dashboard: Authentication → Users → Invite user. The member appears here after accepting; then set their role and committee.", committeesT: "Committees", newCommittee: "New committee", leader: "Leader",
   search: "Search the library…", cat: { policies: "Policies", forms: "Official forms", presentations: "Presentations", reports: "Reports", designs: "Designs", identity: "Visual identity", training: "Training material", archive: "Club archive" }, url: "Link",
   period: "Period", week: "This week", month: "This month", year: "This year", allTime: "All time", exportCsv: "Export Excel (CSV)", printRep: "Print / PDF", byCommittee: "Committee performance", tasksDone: "Tasks done", tasksOpen: "Open tasks", attendRate: "Attendance rate", ideasN: "Ideas submitted", achN: "Published achievements", initN: "Initiatives", hoursN: "Volunteer hours", kpiTarget: "KPIs",
   actor: "Actor", action: "Action", table: "Table", at: "Time", leadersOnly: "This section is for club leadership only.",
   asstHint: "Ask about your tasks, summarise a meeting, request a report draft, or suggest an event idea.", asstOff: "The AI assistant isn't active yet. Deploy the assistant function and add the AI key as a Supabase secret (see docs/04-assistants.md).", send: "Send",
   verifyT: "Verify an idea record", verifyOk: "This idea is registered in the Safety Club IdeaVault", verifyNo: "No idea matches this code.", version: "Version",
   theme: "Dark mode", langB: "ع", newsBody: "Text", pinned: "Pin" }
};
const t = k => k.split(".").reduce((o, x) => (o || {})[x], D[lang]) ?? k;
const isMgr = () => me && ["super_admin", "president", "vice_president", "committee_leader"].includes(me.role);
const isLeader = () => me && ["super_admin", "president", "vice_president"].includes(me.role);
const canApprove = () => me && ["super_admin", "president"].includes(me.role);
const isMember = () => me && me.role !== "viewer";
const nm = id => { const p = profiles.find(x => x.id === id); return p ? (lang === "en" && p.full_name_en ? p.full_name_en : p.full_name_ar) : "—"; };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const fd = s => s ? SC.fmtDate(String(s).slice(0, 10), lang) : "—";
const fdt = s => s ? new Date(s).toLocaleString(lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { dateStyle: "medium", timeStyle: "short" }) : "—";
const ic = (k, w) => SC.icon(k, w);
const opts = (obj, sel) => Object.entries(obj).map(([k, v]) => `<option value="${k}" ${k === sel ? "selected" : ""}>${esc(v)}</option>`).join("");
const people = (sel, blank = true) => (blank ? `<option value="">—</option>` : "") + profiles.filter(p => p.active).map(p => `<option value="${p.id}" ${p.id === sel ? "selected" : ""}>${esc(nm(p.id))}</option>`).join("");
function toast(m, bad) { const d = document.createElement("div"); d.className = "toast" + (bad ? " bad" : ""); d.textContent = m; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
async function run(p, okMsg) { const { data, error } = await p; if (error) { toast(`${t("failed")}: ${error.message}`, true); throw error; } if (okMsg) toast(okMsg); return data; }
const val = (f, k) => { const v = f.elements[k]?.value?.trim(); return v === "" ? null : v; };

function modal(title, body, { onSave, saveLabel, extra = "" } = {}) {
  const d = document.createElement("dialog");
  d.innerHTML = `<form method="dialog" novalidate><div class="mh"><h2>${esc(title)}</h2><button class="ib" value="x" type="button" data-x aria-label="${t("close")}">${ic("close")}</button></div>
    <div class="mb">${body}</div><div class="mf">${extra}<button class="btn" type="button" data-x>${onSave ? t("cancel") : t("close")}</button>${onSave ? `<button class="btn p" type="submit">${esc(saveLabel || t("save"))}</button>` : ""}</div></form>`;
  document.body.appendChild(d);
  d.querySelectorAll("[data-x]").forEach(b => b.onclick = () => d.close());
  d.addEventListener("close", () => d.remove());
  d.querySelector("form").onsubmit = async e => {
    e.preventDefault(); if (!onSave) return d.close();
    const f = e.target; if (!f.reportValidity()) return;
    const b = f.querySelector("[type=submit]"); b.disabled = true;
    try { await onSave(f, d); d.close(); } catch (err) { b.disabled = false; }
  };
  d.showModal();
  return d;
}

/* ---------- boot ---------- */
async function boot() {
  applyDoc();
  const verify = location.hash.match(/^#verify-([0-9a-f-]{36})$/i);
  if (window.SC_PREVIEW) {
    demo = await import("./demo-client.js?v=20261209c");
    sb = demo.createClient();
    if (verify) return verifyView(verify[1]);
    sb.auth.onAuthStateChange(ev => { if (ev === "SIGNED_IN") start(); if (ev === "SIGNED_OUT") loginView(lang === "ar" ? "هذه معاينة: اكتب أي بريد وكلمة مرور للدخول من جديد." : "Preview: enter any email and password to sign back in."); });
    return start();
  }
  if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) return verify ? verifyView(verify[1]) : setupView();
  try {
    const mod = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm");
    sb = mod.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
  } catch (e) { app.innerHTML = `<div class="gate"><div class="gate-form"><h1>${t("hq")}</h1><p class="err">Supabase library failed to load. Check the connection and reload.</p></div></div>`; return; }
  if (verify) return verifyView(verify[1]);
  const { data } = await sb.auth.getSession();
  sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_IN" || ev === "SIGNED_OUT") start(); });
  data.session ? start() : loginView();
}
function applyDoc() { document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; }
const gateArt = () => `<div class="gate-art"><div style="display:grid;justify-items:center;gap:20px;text-align:center">${SC.lockup("white")}<div class="bots">${SC.robot("saleem", { gear: true, mood: "happy" })}${SC.robot("salma", { gear: true, mood: "happy" })}</div><div><b style="font-size:22px">${t("hq")}</b><p style="color:#A9C0C6">${t("sub")}</p></div></div></div>`;
const gateBrand = () => `<div class="brand">${SC.lockup("ink")}<div><b>${t("hq")}</b><div class="small muted">${t("sub")}</div></div></div>`;
const madeBy = () => `<a class="made-g" href="https://www.linkedin.com/in/afnan-aljohani-0b5a70315" target="_blank" rel="noopener">Made by Afnan Aljohani · <span dir="ltr">linkedin.com/in/afnan-aljohani-0b5a70315</span></a>`;
const langToggle = () => `<button class="btn sm" type="button" id="gLang" style="justify-self:start">${t("langB")}</button>`;
function bindGateLang(fn) { const b = $("#gLang"); if (b) b.onclick = () => { lang = lang === "ar" ? "en" : "ar"; SC.pref.set("lang", lang); applyDoc(); fn(); }; }

function setupView() {
  app.innerHTML = `<div class="gate">${gateArt()}<div class="gate-form">${gateBrand()}<h1>${t("setupT")}</h1><p class="muted">${t("setupP")}</p><ol>${t("setup").map(s => `<li>${s}</li>`).join("")}</ol>
    <p class="small muted">docs/01-setup.md</p><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn y" href="preview.html">${lang === "ar" ? "شاهد معاينة البوابة" : "View the portal preview"}</a><a class="btn" href="../index.html">${t("site")}</a>${langToggle()}</div>${madeBy()}</div></div>`;
  bindGateLang(setupView);
}
function loginView(msg = "", bad = false) {
  app.innerHTML = `<div class="gate">${gateArt()}<div class="gate-form">${gateBrand()}<h1>${t("signin")}</h1>
    ${msg ? `<p class="${bad ? "err" : "okmsg"}">${esc(msg)}</p>` : ""}
    <form id="lf"><label>${t("email")}<input name="email" type="email" required autocomplete="username" dir="ltr"></label>
    <label>${t("password")}<input name="password" type="password" autocomplete="current-password" dir="ltr"></label>
    <button class="btn p" type="submit">${t("signin")}</button><button class="btn" type="button" id="magic">${t("magic")}</button></form>
    <p class="small muted">${t("inviteOnly")}</p><div style="display:flex;gap:8px"><a class="btn sm" href="../index.html">${t("site")}</a>${langToggle()}</div>${madeBy()}</div></div>`;
  bindGateLang(() => loginView());
  const f = $("#lf");
  f.onsubmit = async e => {
    e.preventDefault();
    if (!f.password.value) return loginView(lang === "ar" ? "اكتب كلمة المرور أو اطلب رابط دخول." : "Enter your password or request a sign-in link.", true);
    const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value });
    if (error) loginView(error.message, true);
  };
  $("#magic").onclick = async () => {
    if (!f.email.reportValidity()) return;
    const { error } = await sb.auth.signInWithOtp({ email: f.email.value.trim(), options: { shouldCreateUser: false, emailRedirectTo: location.href.split("#")[0] } });
    loginView(error ? error.message : t("magicSent"), !!error);
  };
}

async function start() {
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return loginView();
  const { data: prof } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (!prof || !prof.active) { app.innerHTML = `<div class="gate">${gateArt()}<div class="gate-form">${gateBrand()}<p class="err">${t("inactive")}</p><button class="btn" id="so">${t("signout")}</button></div></div>`; $("#so").onclick = () => sb.auth.signOut(); return; }
  me = prof;
  await loadPeople();
  shell();
  route();
}
async function loadPeople() {
  profiles = (await sb.from("profiles").select("*").order("full_name_ar")).data || [];
  committees = (await sb.from("committees").select("*").order("name_ar")).data || [];
}

/* ---------- shell ---------- */
const NAV = [["dashboard", "screen"], ["impact", "helmet"], ["tasks", "clip"], ["meetings", "chat"], ["initiatives", "arrow"], ["ideas", "bolt"], ["achievements", "eye"], ["members", "bot"], ["library", "doc"], ["reports", "lines"], ["audit", "lock"], ["assistant", "send"]];
function shell() {
  const init = (nm(me.id) || "?").trim().charAt(0);
  app.innerHTML = `<div class="shell"><aside class="side" id="side">
     <a class="brand" href="#dashboard">${SC.mark()}<span><b>${t("hq")}</b><small>EWA SAFETY CLUB</small></span></a>
     <div class="side-acad">${SC.academy("white")}</div>
     ${NAV.filter(([k]) => k !== "audit" || isLeader()).map(([k, i]) => `<a class="nv" href="#${k}" data-k="${k}">${ic(i)}<span>${t(k)}</span></a>`).join("")}
     <div class="sep"></div><a class="nv" href="../index.html">${ic("home")}<span>${t("site")}</span></a>
     <div class="me"><span class="av">${esc(init)}</span><div style="min-width:0"><b>${esc(nm(me.id))}</b><small>${esc(t("roles." + me.role))}</small></div></div>
     <button class="btn sm" id="so" style="background:transparent;color:#C9DADE;border-color:rgba(130,173,190,.3)">${t("signout")}</button>
     <a class="made" href="https://www.linkedin.com/in/afnan-aljohani-0b5a70315" target="_blank" rel="noopener">Made by Afnan Aljohani</a>
   </aside><div class="main">${window.SC_PREVIEW ? `<div class="demo-bar"><b>${lang === "ar" ? "نسخة معاينة" : "Preview"}</b><span>${lang === "ar" ? "بيانات تجريبية للعرض فقط، وأي تعديل يرجع لما تحدّث الصفحة. تسجيل الدخول الحقيقي يتفعّل بعد ربط قاعدة البيانات." : "Sample data for demonstration only; changes reset on reload. Real sign-in activates once the database is connected."}</span>
     <label class="demo-role">${lang === "ar" ? "اعرض كـ" : "View as"}<select id="demoRole">${Object.entries(D[lang].roles).map(([k, v]) => `<option value="${k}" ${k === me.role ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label></div>` : ""}<header class="top"><button class="ib menu" id="menu" aria-label="Menu">${ic("lines")}</button><h1 id="vt"></h1>
     <div class="sp"><button class="ib" id="thm" aria-label="${t("theme")}">${ic("moon")}</button><button class="btn sm" id="lng">${t("langB")}</button></div></header>
     <section class="view" id="view"></section></div></div>`;
  $("#so").onclick = () => sb.auth.signOut();
  const dr = $("#demoRole"); if (dr) dr.onchange = () => { demo.setRole(dr.value); me.role = dr.value; const p = profiles.find(x => x.id === me.id); if (p) p.role = dr.value; shell(); route(); };
  $("#menu").onclick = () => $("#side").classList.toggle("open");
  $("#side").addEventListener("click", e => { if (e.target.closest("a.nv")) $("#side").classList.remove("open"); });
  $("#thm").onclick = () => { const n = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; SC.applyTheme(n); SC.pref.set("ptheme", n); };
  $("#lng").onclick = () => { lang = lang === "ar" ? "en" : "ar"; SC.pref.set("lang", lang); applyDoc(); shell(); route(); };
}
const VIEWS = {};
async function route() {
  if (!me) return;
  let k = location.hash.slice(1) || "dashboard";
  if (!VIEWS[k] || (k === "audit" && !isLeader())) k = "dashboard";
  document.querySelectorAll(".side a.nv").forEach(a => a.classList.toggle("on", a.dataset.k === k));
  $("#vt").textContent = t(k); document.title = `${t(k)} · ${t("hq")}`;
  const v = $("#view"); v.innerHTML = `<div class="loading"><div class="spin"></div></div>`;
  try { await VIEWS[k](v); } catch (e) { v.innerHTML = `<p class="err">${esc(e.message || String(e))}</p>`; }
}
addEventListener("hashchange", () => { const m = location.hash.match(/^#verify-([0-9a-f-]{36})$/i); if (m) verifyView(m[1]); else if (me) { if (!$("#view")) shell(); route(); } });

/* ---------- dashboard ---------- */
VIEWS.dashboard = async v => {
  const now = new Date().toISOString(), in7 = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  const [tasks, meets, news, inits, pendA, pendI, metrics, recent] = await Promise.all([
    run(sb.from("tasks").select("id,title,status,priority,due_on,assignee_id,progress").order("due_on", { nullsFirst: false })),
    run(sb.from("meetings").select("id,title,starts_at,location").gte("starts_at", now).order("starts_at").limit(5)),
    run(sb.from("announcements").select("*").order("pinned", { ascending: false }).order("created_at", { ascending: false }).limit(5)),
    run(sb.from("initiatives").select("id,title,stage").in("stage", ["approved", "planning", "execution", "evaluation"]).limit(8)),
    canApprove() ? run(sb.from("achievements").select("id,title_ar,slug").eq("status", "submitted")) : run(sb.from("achievements").select("id,title_ar,slug").eq("status", "submitted").eq("submitted_by", me.id)),
    isMgr() ? run(sb.from("ideas").select("id,title,ref_no").in("status", ["submitted", "under_review"])) : run(sb.from("ideas").select("id,title,ref_no").eq("owner_id", me.id).in("status", ["submitted", "under_review"])),
    run(sb.from("public_metrics").select("*").maybeSingle()),
    run(sb.from("tasks").select("id,title,status,updated_at,assignee_id").order("updated_at", { ascending: false }).limit(6))
  ]);
  const t0 = today();
  const mine = tasks.filter(x => x.assignee_id === me.id && x.status !== "done" && (!x.due_on || x.due_on <= t0));
  const done = tasks.filter(x => x.status === "done").length, pct = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  const soon = tasks.filter(x => x.status !== "done" && x.due_on && x.due_on >= t0 && x.due_on <= in7);
  const row = (a, b = "", href = "") => `<div class="row"><span class="grow">${href ? `<a href="${href}">${a}</a>` : a}</span>${b}</div>`;
  const list = (arr, f) => arr.length ? arr.map(f).join("") : `<p class="empty">${t("none")}</p>`;
  v.innerHTML = `
   <div class="welcome">${SC.robot(me.full_name_ar && /ة$/.test(me.full_name_ar.split(" ")[0]) ? "salma" : "saleem", { mood: "happy", gear: true })}<div><h2>${t("hello")} ${esc(nm(me.id).split(" ")[0])}</h2><p>${t("welcomeSub")}</p></div>
     <div class="quick">${isMember() ? `<button class="btn y" data-q="task">${ic("clip")}${t("newTask")}</button><button class="btn" data-q="idea">${ic("bolt")}${t("newIdea")}</button><button class="btn" data-q="ach">${ic("eye")}${t("newAch")}</button>` : ""}${isMgr() ? `<button class="btn" data-q="meet">${ic("chat")}${t("newMeeting")}</button><button class="btn" data-q="news">${ic("bell")}${t("newNews")}</button>` : ""}</div></div>
   <div class="dash">
     <div class="card c3 kpi"><b>${metrics ? metrics.members : profiles.length}</b><span>${t("members")}</span></div>
     <div class="card c3 kpi"><b>${metrics ? metrics.published_achievements : "—"}</b><span>${t("achN")}</span></div>
     <div class="card c3 kpi"><b>${metrics ? Number(metrics.volunteer_hours) : "—"}</b><span>${t("hoursN")}</span></div>
     <div class="card c3 kpi"><b>${pct}%</b><span>${t("progress")}</span><div class="meter"><i style="width:${pct}%"></i></div></div>
     <div class="card c6"><h2>${ic("clip")}${t("myToday")}<span class="pill">${mine.length}</span></h2>${list(mine, x => row(esc(x.title), `<span class="pill ${x.priority}">${t("pr." + x.priority)}</span><span class="small muted">${fd(x.due_on)}</span>`, "#tasks"))}</div>
     <div class="card c6"><h2>${ic("chat")}${t("upcoming")}</h2>${list(meets, m => row(esc(m.title), `<span class="small muted">${fdt(m.starts_at)}</span>`, "#meetings"))}</div>
     <div class="card c4"><h2>${ic("bell")}${t("news")}</h2>${list(news, n => `<div class="row" style="display:block">${n.pinned ? `<span class="pill warn">${t("pinned")}</span> ` : ""}<b>${esc(n.title)}</b>${n.body ? `<p class="small muted">${esc(n.body)}</p>` : ""}</div>`)}</div>
     <div class="card c4"><h2>${ic("lock")}${t("pending")}<span class="pill warn">${pendA.length + pendI.length}</span></h2>${list([...pendA.map(a => [a.title_ar, "#achievements"]), ...pendI.map(i => [`${i.ref_no} · ${i.title}`, "#ideas"])], ([a, h]) => row(esc(a), "", h))}</div>
     <div class="card c4"><h2>${ic("arrow")}${t("current")}</h2>${list(inits, i => row(esc(i.title), `<span class="pill info">${t("stages." + i.stage)}</span>`, "#initiatives"))}</div>
     <div class="card c6"><h2>${ic("bell")}${t("deadlines")}</h2>${list(soon, x => row(esc(x.title), `<span class="small muted">${esc(nm(x.assignee_id))} · ${fd(x.due_on)}</span>`, "#tasks"))}</div>
     <div class="card c6"><h2>${ic("lines")}${t("updates")}</h2>${list(recent, x => row(esc(x.title), `<span class="pill">${t("st." + x.status)}</span><span class="small muted">${fdt(x.updated_at)}</span>`, "#tasks"))}</div>
   </div>`;
  v.querySelectorAll("[data-q]").forEach(b => b.onclick = () => ({ task: () => taskForm(), idea: () => ideaForm(), ach: () => achForm(), meet: () => meetingForm(), news: () => newsForm() })[b.dataset.q]());
};
function newsForm() {
  modal(t("newNews"), `<label>${t("title")}<input name="title" required></label><label>${t("newsBody")}<textarea name="body"></textarea></label><label class="ck"><input type="checkbox" name="pinned">${t("pinned")}</label>`,
    { onSave: async f => { await run(sb.from("announcements").insert({ title: val(f, "title"), body: val(f, "body"), pinned: f.pinned.checked }), t("saved")); route(); } });
}

/* ---------- museum & impact (same content as the public site, inside HQ) ---------- */
const N = v => SC.num(v, lang);
function museumItems(rows) {
  const items = SC.ACHIEVEMENTS.map(a => ({ id: a.id, date: a.date, icon: a.icon, color: a.color, c: a[lang] || a.ar, links: a.links || [], docs: (a.docs || []).map(i => SC.REPORTS[i]).filter(Boolean), live: true }));
  (rows || []).forEach(x => {
    if (items.some(i => i.id === x.slug)) return;
    const L = k => x[k + "_" + lang] || x[k + "_ar"] || "";
    items.push({ id: x.slug, date: x.achieved_on, icon: x.icon || "clip", color: x.color || "#FFD000", links: (x.links || []).map(l => [l.label, l.url]), docs: [], live: x.status === "published",
      c: { t: L("title"), tag: L("category"), short: L("summary"), problem: L("problem"), idea: L("idea"), how: L("execution"), results: L("results"), owners: x.owners_display || "", team: (x.team || []).map(m => [m.name, m.role]) } });
  });
  return items.sort((a, b) => String(a.date).localeCompare(String(b.date)));
}
VIEWS.impact = async v => {
  const rows = await run(sb.from("achievements").select("*").eq("status", "published").order("achieved_on"));
  const items = museumItems(rows), ar = lang === "ar", F = SC.T[lang].fields;
  const bars = (list, max, color, label, val, fmt) => list.map(x => `<div class="hbar" style="--c:${color(x)};--w:${val(x) / max * 100}%"><span>${esc(label(x))}</span><span class="tr"><i></i></span><b class="mono">${fmt(x)}</b></div>`).join("");
  v.innerHTML = `
   <div class="mus-head"><div><span class="eyebrow">${esc(SC.T[lang].museumEye)}</span><h2>${esc(SC.T[lang].museumTitle)}</h2><p class="muted">${esc(SC.T[lang].museumText)}</p></div>
     <div class="toolbar"><button class="ib" id="gp" aria-label="${t("prev")}">${ic("arrow")}</button><button class="ib" id="gn" aria-label="${t("next")}">${ic("arrow")}</button></div></div>
   <div class="gal" id="gal" tabindex="0">${items.map(a => `<button class="plq" data-id="${esc(a.id)}" style="--c:${esc(a.color)}">
      <span class="spot"><span class="dt">${esc(SC.fmtDate(String(a.date).slice(0, 10), lang))}</span><span class="ped">${SC.icon(a.icon, 1.8)}</span><span class="base"></span></span>
      <span class="pb"><span class="pill info">${esc(a.c.tag)}</span><b>${esc(a.c.t)}</b><span class="small muted">${esc(a.c.short)}</span><span class="own">${esc(F.owners)}: <b>${esc(a.c.owners)}</b></span></span></button>`).join("")}</div>
   <div class="mus-head" style="margin-top:8px"><div><span class="eyebrow">${esc(SC.T[lang].impactEye)}</span><h2>${esc(SC.T[lang].impactTitle)}</h2><p class="muted">${esc(SC.T[lang].impactText)}</p></div></div>
   <div class="dash">
     ${SC.METRICS.map(m => `<div class="card c3 kpi"><b>${m.v === null ? `<span class="small muted">${esc(SC.T[lang].notRecorded)}</span>` : N(m.v)}</b><span>${esc(m[lang])}</span><span class="small muted">${esc(m.src[lang])}</span></div>`).join("")}
     <div class="card c4"><h2>${ar ? "ملاحظات الجولة حسب النوع" : "Findings by type"}</h2>${bars(SC.CATS, 12, c => c.c === "#F7FAFA" ? "#C9D6D9" : c.c, c => c[lang], c => c.n, c => N(c.n))}</div>
     <div class="card c4"><h2>${ar ? "حسب الأولوية" : "By priority"}</h2>
       <div class="split">${SC.PRI.map(p => `<span style="width:${p.n / 36 * 100}%;background:${p.c}"></span>`).join("")}</div>
       <div class="legend">${SC.PRI.map(p => `<span><i style="background:${p.c}"></i>${esc(p[lang])} · ${N(p.n)}</span>`).join("")}</div>
       <h2 style="margin-top:14px">${ar ? "مدة الإخلاء حسب المبنى" : "Evacuation time by building"}</h2>
       ${bars(SC.DRILL, 133, d => d.max ? "#E5484D" : "#1D9C9E", d => (ar ? "مبنى " : "Building ") + d.b, d => { const [m, s] = d.t.split(":").map(Number); return m * 60 + s; }, d => d.t)}</div>
     <div class="card c4"><h2>${ar ? "المُخلَون حسب المبنى" : "People evacuated by building"}</h2>${bars(SC.DRILL, 151, () => "#FFD000", d => (ar ? "مبنى " : "Building ") + d.b, d => d.n, d => N(d.n))}
       <p class="small muted">${ar ? "المجموع ٣٦٩ شخصًا · نقطتا تجمع · ٣٠ سبتمبر ٢٠٢٦" : "Total 369 people · two assembly points · 30 September 2026"}</p></div>
   </div>`;
  const g = $("#gal"), step = d => g.scrollBy({ left: (ar ? -d : d) * 300, behavior: "smooth" });
  $("#gn").onclick = () => step(1); $("#gp").onclick = () => step(-1);
  $("#gp").firstElementChild.style.transform = ar ? "" : "scaleX(-1)"; $("#gn").firstElementChild.style.transform = ar ? "scaleX(-1)" : "";
  requestAnimationFrame(() => v.classList.add("in"));
  g.querySelectorAll(".plq").forEach(b => b.onclick = () => {
    const a = items.find(i => i.id === b.dataset.id), c = a.c;
    modal(c.t, `<p class="muted">${esc(SC.fmtDate(String(a.date).slice(0, 10), lang))} · ${esc(c.tag)}</p>
      ${[[F.problem, c.problem], [F.idea, c.idea], [F.how, c.how], [F.results, c.results]].map(([h, p]) => p ? `<div><h3 style="font-size:15px">${esc(h)}</h3><p>${esc(p)}</p></div>` : "").join("")}
      <div><h3 style="font-size:15px">${esc(F.owners)}</h3><p><b>${esc(c.owners)}</b></p></div>
      ${(c.team || []).length ? `<div><h3 style="font-size:15px">${esc(F.team)}</h3>${c.team.map(([p, r]) => `<div class="row"><span class="grow">${esc(p)}</span><span class="small muted">${esc(r)}</span></div>`).join("")}</div>` : ""}
      <div class="toolbar">${a.docs.map(r => `<a class="btn sm" href="../${r.file}" target="_blank" rel="noopener">${ic("doc")}${esc(r[lang].t)}</a>`).join("")}${a.links.map(([l, u]) => `<a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>`).join("")}${a.live ? `<a class="btn sm p" href="../achievement.html#${esc(a.id)}" target="_blank" rel="noopener">${t("onSite")}</a>` : ""}</div>`);
  });
};

/* ---------- tasks ---------- */
let tView = SC.pref.get("tview", "kanban"), tMine = false, calRef = new Date();
const STS = ["todo", "doing", "review", "done"];
VIEWS.tasks = async v => {
  let q = sb.from("tasks").select("*").order("due_on", { nullsFirst: false });
  if (tMine) q = q.eq("assignee_id", me.id);
  const tasks = await run(q);
  v.innerHTML = `<div class="toolbar"><div class="seg">${["kanban", "list", "calendar", "timeline"].map(k => `<button data-v="${k}" aria-pressed="${k === tView}">${t(k)}</button>`).join("")}</div>
    <div class="seg"><button data-m="0" aria-pressed="${!tMine}">${t("all")}</button><button data-m="1" aria-pressed="${tMine}">${t("mine")}</button></div>
    <span class="sp"></span>${isMember() ? `<button class="btn p" id="nt">${ic("clip")}${t("newTask")}</button>` : ""}</div><div id="tv"></div>`;
  v.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { tView = b.dataset.v; SC.pref.set("tview", tView); route(); });
  v.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { tMine = b.dataset.m === "1"; route(); });
  if ($("#nt")) $("#nt").onclick = () => taskForm();
  const box = $("#tv");
  const card = x => `<div class="tk" draggable="true" data-id="${x.id}" tabindex="0"><b>${esc(x.title)}</b>
    <div class="meta"><span class="pill ${x.priority}">${t("pr." + x.priority)}</span>${x.due_on ? `<span class="${x.due_on < today() && x.status !== "done" ? "pill bad" : ""}">${fd(x.due_on)}</span>` : ""}<span>${esc(nm(x.assignee_id))}</span></div>
    ${x.progress ? `<div class="meter"><i style="width:${x.progress}%"></i></div>` : ""}
    <div class="mv"><button data-mv="-1" aria-label="${t("prev")}">${ic("arrow")}</button><button data-mv="1" aria-label="${t("next")}">${ic("arrow")}</button></div></div>`;
  if (tView === "kanban") {
    box.innerHTML = `<div class="board">${STS.map(s => { const l = tasks.filter(x => x.status === s); return `<div class="col" data-s="${s}"><h3><span>${t("st." + s)}</span><span class="mono">${l.length}</span></h3>${l.map(card).join("")}</div>`; }).join("")}</div>`;
    box.querySelectorAll(".mv button").forEach((b, i) => { const back = b.dataset.mv === "-1"; b.firstElementChild.style.transform = (back === (lang === "ar")) ? "" : "scaleX(-1)"; });
    box.querySelectorAll(".tk").forEach(el => {
      el.addEventListener("dragstart", e => e.dataTransfer.setData("text/plain", el.dataset.id));
      el.addEventListener("click", e => { const mv = e.target.closest("[data-mv]"); const x = tasks.find(y => y.id == el.dataset.id); if (mv) { e.stopPropagation(); const s = STS[Math.max(0, Math.min(3, STS.indexOf(x.status) + +mv.dataset.mv))]; moveTask(x.id, s); } else taskForm(x); });
      el.addEventListener("keydown", e => { if (e.key === "Enter") taskForm(tasks.find(y => y.id == el.dataset.id)); });
    });
    box.querySelectorAll(".col").forEach(col => {
      col.addEventListener("dragover", e => { e.preventDefault(); col.classList.add("drop"); });
      col.addEventListener("dragleave", () => col.classList.remove("drop"));
      col.addEventListener("drop", e => { e.preventDefault(); col.classList.remove("drop"); moveTask(+e.dataTransfer.getData("text/plain"), col.dataset.s); });
    });
  } else if (tView === "list") {
    box.innerHTML = tasks.length ? `<div class="card scroll"><table class="t"><thead><tr><th>${t("title")}</th><th>${t("status")}</th><th>${t("priority")}</th><th>${t("assignee")}</th><th>${t("due")}</th><th>${t("progressL")}</th></tr></thead><tbody>${tasks.map(x => `<tr data-id="${x.id}" style="cursor:pointer"><td>${esc(x.title)}</td><td><span class="pill">${t("st." + x.status)}</span></td><td><span class="pill ${x.priority}">${t("pr." + x.priority)}</span></td><td>${esc(nm(x.assignee_id))}</td><td class="mono">${fd(x.due_on)}</td><td class="mono">${x.progress}%</td></tr>`).join("")}</tbody></table></div>` : `<p class="empty">${t("none")}</p>`;
    box.querySelectorAll("tr[data-id]").forEach(r => r.onclick = () => taskForm(tasks.find(y => y.id == r.dataset.id)));
  } else if (tView === "calendar") {
    const y = calRef.getFullYear(), m = calRef.getMonth(), first = new Date(y, m, 1), startDay = (first.getDay() + 1) % 7; // week starts Saturday
    const days = []; for (let i = -startDay; i < 42 - startDay; i++) days.push(new Date(y, m, 1 + i));
    const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const wd = lang === "ar" ? ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"] : ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
    box.innerHTML = `<div class="card"><div class="toolbar"><button class="btn sm" id="cp">‹</button><b>${first.toLocaleDateString(lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { month: "long", year: "numeric" })}</b><button class="btn sm" id="cn">›</button></div>
      <div class="cal">${wd.map(w => `<div class="h">${w}</div>`).join("")}${days.map(d => `<div class="d ${d.getMonth() !== m ? "o" : ""} ${key(d) === today() ? "today" : ""}"><span class="mono">${d.getDate()}</span>${tasks.filter(x => x.due_on === key(d)).map(x => `<button class="ev" data-id="${x.id}">${esc(x.title)}</button>`).join("")}</div>`).join("")}</div></div>`;
    $("#cp").onclick = () => { calRef = new Date(y, m - 1, 1); route(); }; $("#cn").onclick = () => { calRef = new Date(y, m + 1, 1); route(); };
    box.querySelectorAll(".ev").forEach(b => b.onclick = () => taskForm(tasks.find(x => x.id == b.dataset.id)));
  } else {
    const dated = tasks.filter(x => x.due_on);
    if (!dated.length) { box.innerHTML = `<p class="empty">${t("none")}</p>`; return; }
    const st = x => new Date(x.starts_on || x.due_on).getTime(), en = x => new Date(x.due_on).getTime() + 864e5;
    const min = Math.min(...dated.map(st)), max = Math.max(...dated.map(en)), span = max - min || 1;
    box.innerHTML = `<div class="card"><div class="small muted">${fd(new Date(min).toISOString())} → ${fd(new Date(max).toISOString())}</div><div class="gantt">${dated.map(x => `<div class="gr"><button class="small" style="text-align:start" data-id="${x.id}">${esc(x.title)}</button><div class="lane"><span class="bar ${x.priority}" style="inset-inline-start:${(st(x) - min) / span * 100}%;width:${(en(x) - st(x)) / span * 100}%"></span></div></div>`).join("")}</div></div>`;
    box.querySelectorAll("[data-id]").forEach(b => b.onclick = () => taskForm(tasks.find(x => x.id == b.dataset.id)));
  }
};
async function moveTask(id, status) { await run(sb.from("tasks").update({ status, ...(status === "done" ? { progress: 100 } : {}) }).eq("id", id)); route(); }
async function taskForm(x = null) {
  const inits = await run(sb.from("initiatives").select("id,title").order("created_at", { ascending: false }));
  const comments = x ? await run(sb.from("task_comments").select("*").eq("task_id", x.id).order("created_at")) : [];
  const canAssignOthers = isMgr();
  const d = modal(x ? x.title : t("newTask"), `
    <label>${t("title")}<input name="title" required value="${esc(x?.title || "")}"></label>
    <label>${t("desc")}<textarea name="description">${esc(x?.description || "")}</textarea></label>
    <div class="grid3"><label>${t("status")}<select name="status">${opts(D[lang].st, x?.status || "todo")}</select></label><label>${t("priority")}<select name="priority">${opts(D[lang].pr, x?.priority || "medium")}</select></label><label>${t("progressL")}<input name="progress" type="number" min="0" max="100" value="${x?.progress ?? 0}"></label></div>
    <div class="grid3"><label>${t("start")}<input name="starts_on" type="date" value="${x?.starts_on || ""}"></label><label>${t("due")}<input name="due_on" type="date" value="${x?.due_on || ""}"></label>
    <label>${t("assignee")}<select name="assignee_id">${canAssignOthers ? people(x?.assignee_id) : `<option value="${me.id}">${esc(nm(me.id))}</option>`}</select></label></div>
    <div class="grid2"><label>${t("initiative")}<select name="initiative_id"><option value="">—</option>${inits.map(i => `<option value="${i.id}" ${i.id === x?.initiative_id ? "selected" : ""}>${esc(i.title)}</option>`).join("")}</select></label>
    <label>${t("committee")}<select name="committee_id"><option value="">—</option>${committees.map(c => `<option value="${c.id}" ${c.id === x?.committee_id ? "selected" : ""}>${esc(lang === "en" && c.name_en ? c.name_en : c.name_ar)}</option>`).join("")}</select></label></div>
    ${x ? `<h3 style="font-size:15px">${t("comments")}</h3><div>${comments.map(c => `<div class="row" style="display:block"><b class="small">${esc(nm(c.author_id))}</b> <span class="small muted">${fdt(c.created_at)}</span><p>${esc(c.body)}</p>${c.attachment_url ? `<a class="small" href="${esc(c.attachment_url)}" target="_blank" rel="noopener">${esc(c.attachment_url)}</a>` : ""}</div>`).join("") || `<p class="small muted">${t("none")}</p>`}</div>
      <div class="grid2"><input id="cbody" placeholder="${t("addComment")}"><input id="curl" placeholder="${t("url")} (${lang === "ar" ? "مرفق اختياري" : "optional attachment"})" dir="ltr"></div><button class="btn sm" type="button" id="cadd" style="justify-self:start">${t("add")}</button>` : ""}`,
    { extra: x ? `<button class="btn d" type="button" id="tdel" style="margin-inline-end:auto">${t("del")}</button>` : "",
      onSave: async f => {
        const row = { title: val(f, "title"), description: val(f, "description"), status: f.status.value, priority: f.priority.value, progress: +f.progress.value || 0, starts_on: val(f, "starts_on"), due_on: val(f, "due_on"), assignee_id: val(f, "assignee_id"), initiative_id: val(f, "initiative_id"), committee_id: val(f, "committee_id") };
        await run(x ? sb.from("tasks").update(row).eq("id", x.id) : sb.from("tasks").insert(row), t("saved")); route();
      } });
  if (x) {
    d.querySelector("#cadd").onclick = async () => { const b = d.querySelector("#cbody").value.trim(); if (!b) return; await run(sb.from("task_comments").insert({ task_id: x.id, body: b, author_id: me.id, attachment_url: d.querySelector("#curl").value.trim() || null }), t("saved")); d.close(); taskForm(x); };
    d.querySelector("#tdel").onclick = async () => { if (!d.querySelector("#tdel").dataset.sure) { d.querySelector("#tdel").dataset.sure = 1; d.querySelector("#tdel").textContent = t("confirmDel"); return; } await run(sb.from("tasks").delete().eq("id", x.id), t("saved")); d.close(); route(); };
  }
}

/* ---------- meetings ---------- */
VIEWS.meetings = async v => {
  const ms = await run(sb.from("meetings").select("*").order("starts_at", { ascending: false }));
  const now = new Date().toISOString(), up = ms.filter(m => m.starts_at >= now).reverse(), past = ms.filter(m => m.starts_at < now);
  const li = m => `<div class="row" style="cursor:pointer" data-id="${m.id}"><span class="grow"><b>${esc(m.title)}</b> <span class="small muted">${esc(m.location || "")}</span></span>${m.visibility === "leaders" ? `<span class="pill warn">${t("vis.leaders")}</span>` : ""}${m.minutes ? `<span class="pill ok">${t("minutes")}</span>` : ""}<span class="small muted mono">${fdt(m.starts_at)}</span></div>`;
  v.innerHTML = `<div class="toolbar"><span class="sp"></span>${isMgr() ? `<button class="btn p" id="nm">${ic("chat")}${t("newMeeting")}</button>` : ""}</div>
    <div class="dash"><div class="card c6"><h2>${t("upcoming")}</h2>${up.map(li).join("") || `<p class="empty">${t("none")}</p>`}</div><div class="card c6"><h2>${t("past")}</h2>${past.map(li).join("") || `<p class="empty">${t("none")}</p>`}</div></div>`;
  if ($("#nm")) $("#nm").onclick = () => meetingForm();
  v.querySelectorAll("[data-id]").forEach(r => r.onclick = () => meetingDetail(ms.find(m => m.id == r.dataset.id)));
};
function meetingForm(m = null) {
  const local = m ? new Date(new Date(m.starts_at).getTime() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : "";
  modal(m ? m.title : t("newMeeting"), `<label>${t("title")}<input name="title" required value="${esc(m?.title || "")}"></label>
    <div class="grid2"><label>${t("when")}<input name="starts_at" type="datetime-local" required value="${local}"></label><label>${t("location")}<input name="location" value="${esc(m?.location || "")}"></label></div>
    <label>${t("agenda")}<textarea name="agenda">${esc(m?.agenda || "")}</textarea></label>
    <label>${t("visibility")}<select name="visibility">${opts({ members: t("vis.members"), leaders: t("vis.leaders") }, m?.visibility || "members")}</select></label>`,
    { onSave: async f => { const row = { title: val(f, "title"), starts_at: new Date(f.starts_at.value).toISOString(), location: val(f, "location"), agenda: val(f, "agenda"), visibility: f.visibility.value };
      await run(m ? sb.from("meetings").update(row).eq("id", m.id) : sb.from("meetings").insert(row), t("saved")); route(); } });
}
async function meetingDetail(m) {
  const [att, dec] = await Promise.all([run(sb.from("meeting_attendance").select("*").eq("meeting_id", m.id)), run(sb.from("meeting_decisions").select("*").eq("meeting_id", m.id).order("created_at"))]);
  const linked = dec.length ? await run(sb.from("tasks").select("id,decision_id,status").in("decision_id", dec.map(x => x.id))) : [];
  const mg = isMgr();
  const d = modal(m.title, `<p class="muted">${fdt(m.starts_at)} · ${esc(m.location || "")}</p>
    <h3 style="font-size:15px">${t("agenda")}</h3><p style="white-space:pre-wrap">${esc(m.agenda || "—")}</p>
    <h3 style="font-size:15px">${t("attendance")}</h3>
    <div class="scroll"><table class="t"><tbody>${profiles.filter(p => p.active).map(p => { const a = att.find(x => x.profile_id === p.id); return `<tr><td>${esc(nm(p.id))}</td><td>${mg ? `<select data-att="${p.id}"><option value="">—</option>${opts(D[lang].att, a?.status)}</select>` : (a ? t("att." + a.status) : "—")}</td></tr>`; }).join("")}</tbody></table></div>
    <label>${t("minutes")}<textarea name="minutes" ${mg ? "" : "readonly"} style="min-height:160px">${esc(m.minutes || "")}</textarea></label>
    <h3 style="font-size:15px">${t("decisions")}</h3>
    ${dec.map(x => { const tk = linked.find(l => l.decision_id === x.id); return `<div class="row"><span class="grow">${esc(x.body)} <span class="small muted">· ${esc(nm(x.owner_id))} ${x.due_on ? "· " + fd(x.due_on) : ""}</span></span>${tk ? `<span class="pill ok">${t("st." + tk.status)}</span>` : mg ? `<button class="btn sm" type="button" data-tt="${x.id}">${t("toTask")}</button>` : ""}</div>`; }).join("") || `<p class="small muted">${t("none")}</p>`}
    ${mg ? `<div class="grid3"><input id="dbody" placeholder="${t("decisions")}"><select id="downer">${people(null)}</select><input id="ddue" type="date"></div><button class="btn sm" type="button" id="dadd" style="justify-self:start">${t("add")}</button>` : ""}`,
    { extra: `<button class="btn" type="button" id="mpdf" style="margin-inline-end:auto">${ic("doc")}${t("exportPdf")}</button>${mg ? `<button class="btn" type="button" id="medit">${t("edit")}</button>` : ""}`,
      onSave: mg ? async f => {
        await run(sb.from("meetings").update({ minutes: val(f, "minutes") }).eq("id", m.id));
        const rows = [...f.querySelectorAll("[data-att]")].filter(s => s.value).map(s => ({ meeting_id: m.id, profile_id: s.dataset.att, status: s.value }));
        if (rows.length) await run(sb.from("meeting_attendance").upsert(rows));
        toast(t("saved")); route();
      } : null });
  d.querySelector("#mpdf").onclick = () => printDoc(`<div class="cert-box"><div class="cert-top">${SC.mark("#005B60").replace("<svg", '<svg width="40"')}${SC.academy("ink")}</div>
    <h1>${esc(m.title)}</h1><p>${fdt(m.starts_at)} · ${esc(m.location || "")}</p>
    <h3>${t("agenda")}</h3><p style="white-space:pre-wrap">${esc(m.agenda || "—")}</p>
    <h3>${t("attendance")}</h3><p>${att.map(a => `${esc(nm(a.profile_id))} (${t("att." + a.status)})`).join("، ") || "—"}</p>
    <h3>${t("minutes")}</h3><p style="white-space:pre-wrap">${esc(m.minutes || "—")}</p>
    <h3>${t("decisions")}</h3><ol>${dec.map(x => `<li>${esc(x.body)} — ${esc(nm(x.owner_id))}</li>`).join("")}</ol></div>`);
  if (mg) {
    d.querySelector("#medit").onclick = () => { d.close(); meetingForm(m); };
    d.querySelector("#dadd").onclick = async () => { const b = d.querySelector("#dbody").value.trim(); if (!b) return; await run(sb.from("meeting_decisions").insert({ meeting_id: m.id, body: b, owner_id: d.querySelector("#downer").value || null, due_on: d.querySelector("#ddue").value || null }), t("saved")); d.close(); meetingDetail(m); };
    d.querySelectorAll("[data-tt]").forEach(b => b.onclick = async () => { await run(sb.rpc("decision_to_task", { p_decision: +b.dataset.tt }), t("saved")); d.close(); meetingDetail(m); });
  }
}
function printDoc(html) { $("#printArea").innerHTML = html; setTimeout(() => { try { window.print(); } catch (e) { toast("Print unavailable", true); } }, 300); }

/* ---------- initiatives ---------- */
const STAGES = ["idea", "review", "approved", "planning", "execution", "evaluation", "documented", "published"];
VIEWS.initiatives = async v => {
  const list = await run(sb.from("initiatives").select("*").order("updated_at", { ascending: false }));
  v.innerHTML = `<div class="toolbar"><span class="muted small">${STAGES.map(s => t("stages." + s)).join(" ← ")}</span><span class="sp"></span>${isMember() ? `<button class="btn p" id="ni">${ic("arrow")}${t("newInit")}</button>` : ""}</div>
    <div class="pipe">${STAGES.map((s, i) => { const l = list.filter(x => x.stage === s); return `<div class="stage"><h3><i>${String(i + 1).padStart(2, "0")}</i>${t("stages." + s)}<span class="pill" style="margin-inline-start:auto">${l.length}</span></h3>${l.map(x => `<button class="tk" data-id="${x.id}"><b>${esc(x.title)}</b><span class="meta">${esc(nm(x.owner_id))}${x.starts_on ? " · " + fd(x.starts_on) : ""}</span></button>`).join("")}</div>`; }).join("")}</div>`;
  if ($("#ni")) $("#ni").onclick = () => initForm();
  v.querySelectorAll("[data-id]").forEach(b => b.onclick = () => initForm(list.find(x => x.id == b.dataset.id)));
};
async function initForm(x = null) {
  const mg = isMgr(), ideas = await run(sb.from("ideas").select("id,ref_no,title"));
  const i = x ? STAGES.indexOf(x.stage) : 0;
  const d = modal(x ? x.title : t("newInit"), `
    ${x ? `<div class="toolbar"><span class="pill info">${t("stages." + x.stage)}</span>${mg && i > 0 ? `<button class="btn sm" type="button" data-st="${STAGES[i - 1]}">${t("prev")}</button>` : ""}${mg && i < 7 ? `<button class="btn sm y" type="button" data-st="${STAGES[i + 1]}">${t("next")}: ${t("stages." + STAGES[i + 1])}</button>` : ""}</div>` : ""}
    <label>${t("title")}<input name="title" required value="${esc(x?.title || "")}"></label><label>${t("desc")}<textarea name="description">${esc(x?.description || "")}</textarea></label>
    <div class="grid3"><label>${t("start")}<input type="date" name="starts_on" value="${x?.starts_on || ""}"></label><label>${t("due")}<input type="date" name="ends_on" value="${x?.ends_on || ""}"></label><label>${t("beneficiaries")}<input type="number" min="0" name="beneficiaries" value="${x?.beneficiaries ?? ""}"></label></div>
    <div class="grid2"><label>${t("committee")}<select name="committee_id"><option value="">—</option>${committees.map(c => `<option value="${c.id}" ${c.id === x?.committee_id ? "selected" : ""}>${esc(c.name_ar)}</option>`).join("")}</select></label>
    <label>IdeaVault<select name="idea_id"><option value="">—</option>${ideas.map(k => `<option value="${k.id}" ${k.id === x?.idea_id ? "selected" : ""}>${esc(k.ref_no + " · " + k.title)}</option>`).join("")}</select></label></div>
    <label>${t("outcomes")}<textarea name="outcomes">${esc(x?.outcomes || "")}</textarea></label><label>${t("evaluation")}<textarea name="evaluation">${esc(x?.evaluation || "")}</textarea></label>
    ${x && ["documented", "published"].includes(x.stage) ? `<button class="btn" type="button" id="toAch" style="justify-self:start">${ic("eye")}${t("newAch")}</button>` : ""}`,
    { onSave: async f => { const row = { title: val(f, "title"), description: val(f, "description"), starts_on: val(f, "starts_on"), ends_on: val(f, "ends_on"), beneficiaries: val(f, "beneficiaries") ? +val(f, "beneficiaries") : null, committee_id: val(f, "committee_id"), idea_id: val(f, "idea_id"), outcomes: val(f, "outcomes"), evaluation: val(f, "evaluation") };
      await run(x ? sb.from("initiatives").update(row).eq("id", x.id) : sb.from("initiatives").insert({ ...row, stage: "idea" }), t("saved")); route(); } });
  d.querySelectorAll("[data-st]").forEach(b => b.onclick = async () => { await run(sb.from("initiatives").update({ stage: b.dataset.st }).eq("id", x.id), t("saved")); d.close(); route(); });
  const ta = d.querySelector("#toAch"); if (ta) ta.onclick = () => { d.close(); achForm(null, { title_ar: x.title, problem_ar: x.description, results_ar: x.outcomes, initiative_id: x.id, idea_id: x.idea_id }); };
}

/* ---------- IdeaVault ---------- */
VIEWS.ideas = async v => {
  const ideas = await run(sb.from("ideas").select("*").order("submitted_at", { ascending: false }));
  v.innerHTML = `<div class="toolbar"><p class="small muted" style="max-width:70ch">${t("ideaNote")}</p><span class="sp"></span>${isMember() ? `<button class="btn p" id="nid">${ic("bolt")}${t("newIdea")}</button>` : ""}</div>
    ${ideas.length ? `<div class="card scroll"><table class="t"><thead><tr><th>${t("ref")}</th><th>${t("title")}</th><th>${t("owner")}</th><th>${t("submitted")}</th><th>${t("status")}</th><th>${t("version")}</th></tr></thead><tbody>${ideas.map(i => `<tr data-id="${i.id}" style="cursor:pointer"><td class="mono"><b>${esc(i.ref_no)}</b></td><td>${esc(i.title)}</td><td>${esc(i.owner_name)}</td><td class="mono">${fd(i.submitted_at)}</td><td><span class="pill info">${t("ideaStatus." + i.status)}</span></td><td class="mono">v${i.current_version}</td></tr>`).join("")}</tbody></table></div>` : `<p class="empty">${t("none")}</p>`}`;
  if ($("#nid")) $("#nid").onclick = () => ideaForm();
  v.querySelectorAll("tr[data-id]").forEach(r => r.onclick = () => ideaDetail(ideas.find(i => i.id == r.dataset.id)));
};
function ideaForm(x = null) {
  modal(x ? `${x.ref_no} · ${t("edit")}` : t("newIdea"), `${x ? "" : `<p class="small muted">${t("ideaNote")}</p>`}
    <label>${t("title")}<input name="title" required value="${esc(x?.title || "")}"></label><label>${t("problem")}<textarea name="problem" required>${esc(x?.problem || "")}</textarea></label>
    <label>${t("desc")}<textarea name="description" required style="min-height:140px">${esc(x?.description || "")}</textarea></label>
    <label>${t("links")}<textarea name="attachments" dir="ltr" placeholder="Design file | https://...">${esc((x?.attachments || []).map(a => `${a.name} | ${a.url}`).join("\n"))}</textarea></label>
    <label class="ck"><input type="checkbox" name="consent" ${x?.public_credit_consent ? "checked" : ""}>${t("consentCredit")}</label>`,
    { saveLabel: x ? t("save") : t("submit"), onSave: async f => {
      const attachments = (f.attachments.value || "").split("\n").map(l => l.split("|").map(s => s.trim())).filter(a => a[1]).map(([name, url]) => ({ name, url }));
      const row = { title: val(f, "title"), problem: val(f, "problem"), description: val(f, "description"), attachments, public_credit_consent: f.consent.checked };
      if (x) await run(sb.from("ideas").update(row).eq("id", x.id), t("saved"));
      else await run(sb.from("ideas").insert({ ...row, owner_name: "-", ref_no: "-", original: {} }).select("ref_no").single()).then(r => toast(`${t("saved")} · ${r.ref_no}`));
      route(); } });
}
async function ideaDetail(i) {
  const [vers, cons, changes] = await Promise.all([run(sb.from("idea_versions").select("*").eq("idea_id", i.id).order("version", { ascending: false })), run(sb.from("idea_contributors").select("*").eq("idea_id", i.id)), run(sb.from("idea_owner_changes").select("*").eq("idea_id", i.id).order("changed_at"))]);
  const mine = i.owner_id === me.id, mg = isMgr();
  const o = i.original || {};
  const d = modal(`${i.ref_no} · ${i.title}`, `
    <div class="grid3"><div><span class="small muted">${t("owner")}</span><br><b>${esc(i.owner_name)}</b></div><div><span class="small muted">${t("submitted")}</span><br><b class="mono">${fdt(i.submitted_at)}</b></div><div><span class="small muted">${t("status")}</span><br>${mg ? `<select id="ist">${opts(D[lang].ideaStatus, i.status)}</select>` : `<span class="pill info">${t("ideaStatus." + i.status)}</span>`}</div></div>
    <h3 style="font-size:15px">${t("problem")}</h3><p>${esc(i.problem)}</p><h3 style="font-size:15px">${t("desc")}</h3><p style="white-space:pre-wrap">${esc(i.description)}</p>
    ${(i.attachments || []).length ? `<div>${i.attachments.map(a => `<a class="btn sm" href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.name)}</a>`).join(" ")}</div>` : ""}
    <details><summary><b>${t("original")}</b> (${fdt(o.submitted_at)})</summary><p><b>${esc(o.title || "")}</b></p><p class="small">${esc(o.problem || "")}</p><p class="small" style="white-space:pre-wrap">${esc(o.description || "")}</p></details>
    <h3 style="font-size:15px">${t("contributors")}</h3>${cons.map(c => `<div class="row"><span class="grow">${esc(nm(c.profile_id))}</span><span class="pill">${t("croles." + c.role)}</span></div>`).join("")}
    ${mine || mg ? `<div class="grid3"><select id="cp">${people(null)}</select><select id="cr">${opts(Object.fromEntries(Object.entries(D[lang].croles).filter(([k]) => k !== "owner")), "contributor")}</select><button class="btn sm" type="button" id="cadd">${t("add")}</button></div>` : ""}
    <h3 style="font-size:15px">${t("versions")}</h3><div class="timeline-v">${vers.map(x => `<div><b class="mono">v${x.version}</b> · ${esc(x.snapshot.title || "")} <span class="small muted">· ${esc(nm(x.edited_by))} · ${fdt(x.edited_at)}</span></div>`).join("")}${changes.map(c => `<div><b>${t("changeOwner")}</b>: ${esc(nm(c.old_owner_id))} → ${esc(nm(c.new_owner_id))} <span class="small muted">· ${esc(c.reason)} · ${esc(nm(c.approved_by))} · ${fdt(c.changed_at)}</span></div>`).join("")}</div>
    ${canApprove() ? `<details><summary><b>${t("changeOwner")}</b></summary><div class="grid2" style="margin-top:10px"><select id="no">${people(null)}</select><input id="nr" placeholder="${t("reason")}"></div><button class="btn sm d" type="button" id="noBtn" style="margin-top:8px">${t("changeOwner")}</button></details>` : ""}
    <p class="small muted">${t("ideaNote")}</p>`,
    { extra: `<button class="btn" type="button" id="icert" style="margin-inline-end:auto">${ic("doc")}${t("cert")}</button>${mine || mg ? `<button class="btn" type="button" id="iedit">${t("edit")}</button>` : ""}${mg ? `<button class="btn p" type="button" id="isave">${t("save")}</button>` : ""}` });
  d.querySelector("#icert").onclick = () => certificate(i, cons);
  const ed = d.querySelector("#iedit"); if (ed) ed.onclick = () => { d.close(); ideaForm(i); };
  const sv = d.querySelector("#isave"); if (sv) sv.onclick = async () => { await run(sb.from("ideas").update({ status: d.querySelector("#ist").value, ...(d.querySelector("#ist").value === "implemented" && !i.implemented_on ? { implemented_on: today() } : {}) }).eq("id", i.id), t("saved")); d.close(); route(); };
  const ca = d.querySelector("#cadd"); if (ca) ca.onclick = async () => { const p = d.querySelector("#cp").value; if (!p) return; await run(sb.from("idea_contributors").insert({ idea_id: i.id, profile_id: p, role: d.querySelector("#cr").value }), t("saved")); d.close(); ideaDetail(i); };
  const nb = d.querySelector("#noBtn"); if (nb) nb.onclick = async () => { const p = d.querySelector("#no").value, r = d.querySelector("#nr").value.trim(); if (!p || r.length < 10) return toast(t("reason"), true); await run(sb.rpc("change_idea_owner", { p_idea: i.id, p_new_owner: p, p_reason: r }), t("saved")); d.close(); route(); };
}
function certificate(i, cons) {
  const base = C.SITE_URL ? C.SITE_URL.replace(/\/$/, "") + "/portal/" : location.href.split("#")[0];
  const url = `${base}#verify-${i.verify_token}`;
  printDoc(`<div class="cert-box"><div class="cert-top"><div style="display:flex;gap:12px;align-items:center">${SC.mark("#005B60").replace("<svg", '<svg width="40"')}<b>${t("hq")}</b></div>${SC.academy("ink")}</div>
    <h1>${lang === "ar" ? "شهادة توثيق فكرة" : "Idea record certificate"}</h1><div class="ref">${esc(i.ref_no)}</div>
    <dl><dt>${t("title")}</dt><dd>${esc(i.title)}</dd><dt>${t("owner")}</dt><dd>${esc(i.owner_name)}</dd><dt>${t("submitted")}</dt><dd>${fdt(i.submitted_at)}</dd><dt>${t("status")}</dt><dd>${t("ideaStatus." + i.status)}</dd><dt>${t("version")}</dt><dd>v${i.current_version}</dd>
    <dt>${t("contributors")}</dt><dd>${cons.map(c => `${esc(nm(c.profile_id))} (${t("croles." + c.role)})`).join("، ")}</dd></dl>
    <p class="disc">${t("ideaNote")}</p><div class="qr"><div id="qrBox"></div>${lang === "ar" ? "امسح للتحقق" : "Scan to verify"}</div></div>`);
  try { new QRCode($("#qrBox"), { text: url, width: 110, height: 110 }); } catch (e) { $("#qrBox").textContent = url; }
}
async function verifyView(token) {
  let row = null, err = "";
  if (sb) { const { data, error } = await sb.rpc("verify_idea", { p_token: token }); row = data && data[0]; err = error ? error.message : ""; }
  else err = t("setupT");
  app.innerHTML = `<div class="gate">${gateArt()}<div class="gate-form">${gateBrand()}<h1>${t("verifyT")}</h1>
    ${row ? `<p class="okmsg">${t("verifyOk")}</p><dl style="display:grid;grid-template-columns:9em 1fr;gap:8px 14px"><dt class="muted">${t("ref")}</dt><dd class="mono" style="margin:0"><b>${esc(row.ref_no)}</b></dd><dt class="muted">${t("title")}</dt><dd style="margin:0">${esc(row.title)}</dd><dt class="muted">${t("owner")}</dt><dd style="margin:0">${esc(row.owner_name)}</dd><dt class="muted">${t("submitted")}</dt><dd style="margin:0">${fdt(row.submitted_at)}</dd><dt class="muted">${t("status")}</dt><dd style="margin:0">${t("ideaStatus." + row.status)} · v${row.version}</dd></dl>`
      : `<p class="err">${esc(err || t("verifyNo"))}</p>`}
    <p class="small muted">${t("ideaNote")}</p><a class="btn" href="../index.html">${t("site")}</a></div></div>`;
}

/* ---------- achievements ---------- */
VIEWS.achievements = async v => {
  const list = await run(sb.from("achievements").select("*").order("achieved_on", { ascending: false }));
  const cls = { draft: "", submitted: "warn", approved: "info", published: "ok", rejected: "bad" };
  v.innerHTML = `<div class="toolbar"><span class="small muted">${lang === "ar" ? "مسودة ← بانتظار الاعتماد ← اعتماد الرئيس ← نشر تلقائي في الموقع العام (بشرط موافقة أصحاب الأسماء)" : "Draft → awaiting approval → President approval → automatic publishing on the public site (once everyone named has consented)"}</span><span class="sp"></span>${isMember() ? `<button class="btn p" id="na">${ic("eye")}${t("newAch")}</button>` : ""}</div>
    ${list.length ? `<div class="card scroll"><table class="t"><thead><tr><th>${t("title")}</th><th>${t("date")}</th><th>${t("owners")}</th><th>${t("status")}</th><th></th></tr></thead><tbody>${list.map(a => `<tr><td><b>${esc(a.title_ar)}</b>${a.title_en ? `<div class="small muted">${esc(a.title_en)}</div>` : ""}</td><td class="mono">${fd(a.achieved_on)}</td><td>${esc(a.owners_display || "—")}</td>
      <td><span class="pill ${cls[a.status]}">${t("achStatus." + a.status)}</span>${a.status === "published" ? `<div><a class="small" href="../achievement.html#${esc(a.slug)}" target="_blank" rel="noopener">${t("onSite")}</a></div>` : ""}</td>
      <td style="white-space:nowrap">${canApprove() && a.status === "submitted" ? `<button class="btn sm p" data-ap="${a.id}">${t("approve")}</button> <button class="btn sm d" data-rj="${a.id}">${t("reject")}</button> ` : ""}${a.submitted_by === me.id || isMgr() ? `<button class="btn sm" data-ed="${a.id}">${t("edit")}</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : `<p class="empty">${t("none")}</p>`}`;
  if ($("#na")) $("#na").onclick = () => achForm();
  v.querySelectorAll("[data-ed]").forEach(b => b.onclick = () => achForm(list.find(a => a.id == b.dataset.ed)));
  v.querySelectorAll("[data-ap]").forEach(b => b.onclick = async () => { const a = list.find(x => x.id == b.dataset.ap); if (!a.consent_confirmed) return toast(t("consent"), true); await run(sb.from("achievements").update({ status: "approved" }).eq("id", a.id), t("saved")); route(); });
  v.querySelectorAll("[data-rj]").forEach(b => b.onclick = async () => { await run(sb.from("achievements").update({ status: "rejected" }).eq("id", +b.dataset.rj), t("saved")); route(); });
};
function achForm(a = null, pre = {}) {
  const x = { ...pre, ...(a || {}) };
  const f2 = (k, label, area) => area ? `<label>${label}<textarea name="${k}">${esc(x[k] || "")}</textarea></label>` : `<label>${label}<input name="${k}" value="${esc(x[k] || "")}"></label>`;
  modal(a ? a.title_ar : t("newAch"), `
    <div class="grid2">${f2("title_ar", t("title"))}<label>${t("date")}<input type="date" name="achieved_on" required value="${x.achieved_on || today()}"></label></div>
    <div class="grid2">${f2("category_ar", t("category"))}<label>${t("slug")}<input name="slug" dir="ltr" required pattern="[a-z0-9-]+" value="${esc(x.slug || "")}" placeholder="qr-hazard-signs"></label></div>
    ${f2("summary_ar", t("summary"), 1)}${f2("problem_ar", t("problem"), 1)}${f2("idea_ar", t("idea"), 1)}${f2("execution_ar", t("how"), 1)}${f2("results_ar", t("results"), 1)}
    ${f2("owners_display", t("owners"))}
    <label>${t("team")}<textarea name="team">${esc((x.team || []).map(m => `${m.name} - ${m.role}`).join("\n"))}</textarea></label>
    <label>${t("links")}<textarea name="links" dir="ltr">${esc((x.links || []).map(l => `${l.label} | ${l.url}`).join("\n"))}</textarea></label>
    <details><summary><b>${t("english")}</b></summary><div style="display:grid;gap:12px;margin-top:12px">${f2("title_en", "Title")}${f2("category_en", "Category")}${f2("summary_en", "Summary", 1)}${f2("problem_en", "Problem", 1)}${f2("idea_en", "Idea", 1)}${f2("execution_en", "How it was done", 1)}${f2("results_en", "Results", 1)}</div></details>
    <label class="ck"><input type="checkbox" name="consent_confirmed" ${x.consent_confirmed ? "checked" : ""}>${t("consent")}</label>`,
    { saveLabel: a ? t("save") : t("submit"), onSave: async f => {
      const team = (f.team.value || "").split("\n").map(l => l.split(" - ")).filter(p => p[0].trim()).map(([name, role]) => ({ name: name.trim(), role: (role || "").trim() }));
      const links = (f.links.value || "").split("\n").map(l => l.split("|").map(s => s.trim())).filter(p => p[1]).map(([label, url]) => ({ label, url }));
      const row = { team, links, consent_confirmed: f.consent_confirmed.checked, achieved_on: f.achieved_on.value, slug: val(f, "slug"), initiative_id: x.initiative_id || null, idea_id: x.idea_id || null };
      ["title_ar", "category_ar", "summary_ar", "problem_ar", "idea_ar", "execution_ar", "results_ar", "owners_display", "title_en", "category_en", "summary_en", "problem_en", "idea_en", "execution_en", "results_en"].forEach(k => row[k] = val(f, k));
      if (!row.title_ar) { toast(t("title"), true); throw new Error("title"); }
      await run(a ? sb.from("achievements").update(row).eq("id", a.id) : sb.from("achievements").insert({ ...row, status: "submitted", submitted_by: me.id }), t("saved")); route(); } });
}

/* ---------- members ---------- */
VIEWS.members = async v => {
  await loadPeople();
  v.innerHTML = `<div class="toolbar"><span class="sp"></span><button class="btn" id="me2">${t("edit")}: ${esc(nm(me.id))}</button>${isLeader() ? `<button class="btn" id="ncm">${t("newCommittee")}</button>` : ""}${isMgr() ? `<button class="btn p" id="inv">${t("invite")}</button>` : ""}</div>
    <div class="card scroll"><table class="t"><thead><tr><th>${t("nameAr")}</th><th>${t("role")}</th><th>${t("committee")}</th><th>${t("position")}</th><th>${t("hours")}</th><th>${t("skills")}</th></tr></thead><tbody>
    ${profiles.map(p => `<tr data-id="${p.id}" style="cursor:pointer;${p.active ? "" : "opacity:.5"}"><td><b>${esc(nm(p.id))}</b></td><td><span class="pill">${t("roles." + p.role)}</span></td><td>${esc(committees.find(c => c.id === p.committee_id)?.name_ar || "—")}</td><td>${esc(p.position || "—")}</td><td class="mono">${p.volunteer_hours}</td><td class="small">${esc((p.skills || []).join("، "))}</td></tr>`).join("")}</tbody></table></div>
    <div class="card"><h2>${t("committeesT")}</h2>${committees.map(c => `<div class="row"><span class="grow"><b>${esc(c.name_ar)}</b> <span class="small muted">${esc(c.description || "")}</span></span><span class="small">${t("leader")}: ${esc(nm(c.leader_id))}</span>${isLeader() ? `<button class="btn sm" data-cm="${c.id}">${t("edit")}</button>` : ""}</div>`).join("") || `<p class="empty">${t("none")}</p>`}</div>`;
  $("#me2").onclick = () => profileForm(me);
  if ($("#inv")) $("#inv").onclick = () => modal(t("invite"), `<p>${t("inviteHow")}</p>`);
  if ($("#ncm")) $("#ncm").onclick = () => committeeForm();
  v.querySelectorAll("[data-cm]").forEach(b => b.onclick = () => committeeForm(committees.find(c => c.id == b.dataset.cm)));
  v.querySelectorAll("tr[data-id]").forEach(r => r.onclick = () => { const p = profiles.find(x => x.id === r.dataset.id); if (p.id === me.id || isMgr()) profileForm(p); });
};
function profileForm(p) {
  const self = p.id === me.id, mg = isMgr(), sa = me.role === "super_admin";
  modal(nm(p.id), `<div class="grid2"><label>${t("nameAr")}<input name="full_name_ar" required value="${esc(p.full_name_ar)}"></label><label>${t("nameEn")}<input name="full_name_en" dir="ltr" value="${esc(p.full_name_en || "")}"></label></div>
    <div class="grid2"><label>${t("role")}<select name="role" ${sa ? "" : "disabled"}>${opts(D[lang].roles, p.role)}</select></label><label>${t("committee")}<select name="committee_id" ${mg ? "" : "disabled"}><option value="">—</option>${committees.map(c => `<option value="${c.id}" ${c.id === p.committee_id ? "selected" : ""}>${esc(c.name_ar)}</option>`).join("")}</select></label></div>
    <div class="grid2"><label>${t("position")}<input name="position" value="${esc(p.position || "")}"></label><label>${t("hours")}<input name="volunteer_hours" type="number" step="0.5" min="0" value="${p.volunteer_hours}" ${mg ? "" : "readonly"}></label></div>
    <label>${t("skills")}<input name="skills" value="${esc((p.skills || []).join(", "))}"></label><label>${t("resp")}<textarea name="responsibilities">${esc(p.responsibilities || "")}</textarea></label>
    ${self ? `<label class="ck"><input type="checkbox" name="public_consent" ${p.public_consent ? "checked" : ""}>${t("publicConsent")}</label>` : ""}
    ${mg && !self ? `<label class="ck"><input type="checkbox" name="active" ${p.active ? "checked" : ""}>${t("active")}</label>` : ""}`,
    { onSave: async f => {
      const row = { full_name_ar: val(f, "full_name_ar"), full_name_en: val(f, "full_name_en"), position: val(f, "position"), responsibilities: val(f, "responsibilities"), skills: (f.skills.value || "").split(/[,،]/).map(s => s.trim()).filter(Boolean) };
      if (sa) row.role = f.role.value;
      if (mg) { row.committee_id = val(f, "committee_id"); row.volunteer_hours = +f.volunteer_hours.value || 0; if (f.active) row.active = f.active.checked; }
      if (self && f.public_consent) row.public_consent = f.public_consent.checked;
      await run(sb.from("profiles").update(row).eq("id", p.id), t("saved"));
      if (self) me = { ...me, ...row };
      route(); } });
}
function committeeForm(c = null) {
  modal(c ? c.name_ar : t("newCommittee"), `<div class="grid2"><label>${t("nameAr")}<input name="name_ar" required value="${esc(c?.name_ar || "")}"></label><label>${t("nameEn")}<input name="name_en" dir="ltr" value="${esc(c?.name_en || "")}"></label></div>
    <label>${t("desc")}<textarea name="description">${esc(c?.description || "")}</textarea></label><label>${t("leader")}<select name="leader_id">${people(c?.leader_id)}</select></label>`,
    { onSave: async f => { const row = { name_ar: val(f, "name_ar"), name_en: val(f, "name_en"), description: val(f, "description"), leader_id: val(f, "leader_id") };
      await run(c ? sb.from("committees").update(row).eq("id", c.id) : sb.from("committees").insert(row), t("saved")); route(); } });
}

/* ---------- library ---------- */
let libCat = "", libQ = "";
VIEWS.library = async v => {
  let q = sb.from("documents").select("*").order("created_at", { ascending: false });
  if (libCat) q = q.eq("category", libCat);
  if (libQ) q = q.textSearch("search", libQ.split(/\s+/).filter(Boolean).map(w => w + ":*").join(" & "), { config: "simple" });
  const docs = await run(q);
  const reps = `<div class="card"><h2>${ic("doc")}${lang === "ar" ? "تقارير النادي" : "Club reports"}<span class="pill">${SC.num(SC.REPORTS.length, lang)}</span></h2>
    <div class="dash">${SC.REPORTS.map(r => { const c = r[lang]; return `<div class="c4 rep-card"><span class="rep-ic">${ic("doc")}<i>PDF</i></span><div style="display:grid;gap:4px"><b>${esc(c.t)}</b><span class="small muted">${esc(c.s)} · ${esc(c.date)} · ${SC.num(r.pages, lang)} ${esc(SC.T[lang].pages)}</span><span class="small">${esc(SC.T[lang].by)}: <b>${esc(c.by)}</b></span><a class="btn sm" style="justify-self:start" href="../${r.file}" target="_blank" rel="noopener">${esc(SC.T[lang].openPdf)}</a></div></div>`; }).join("")}</div></div>`;
  v.innerHTML = reps + `<div class="toolbar"><input id="lq" type="search" placeholder="${t("search")}" value="${esc(libQ)}" style="max-width:340px"><select id="lc" style="max-width:220px"><option value="">${t("all")}</option>${opts(D[lang].cat, libCat)}</select><span class="sp"></span>${isMember() ? `<button class="btn p" id="nd">${ic("doc")}${t("newDoc")}</button>` : ""}</div>
    ${docs.length ? `<div class="card scroll"><table class="t"><thead><tr><th>${t("title")}</th><th>${t("category")}</th><th>${t("visibility")}</th><th>${t("submitted")}</th><th></th></tr></thead><tbody>${docs.map(x => `<tr><td><b>${esc(x.title)}</b>${x.description ? `<div class="small muted">${esc(x.description)}</div>` : ""}</td><td>${esc(t("cat." + x.category))}</td><td><span class="pill">${t("vis." + x.visibility)}</span></td><td class="mono">${fd(x.created_at)}</td><td><a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener">${t("open")}</a></td></tr>`).join("")}</tbody></table></div>` : `<p class="empty">${t("none")}</p>`}`;
  let tm; $("#lq").oninput = e => { clearTimeout(tm); tm = setTimeout(() => { libQ = e.target.value.trim(); route(); }, 400); };
  $("#lc").onchange = e => { libCat = e.target.value; route(); };
  if ($("#nd")) $("#nd").onclick = () => modal(t("newDoc"), `<label>${t("title")}<input name="title" required></label><label>${t("url")}<input name="url" type="url" required dir="ltr" placeholder="https://"></label>
    <div class="grid2"><label>${t("category")}<select name="category">${opts(D[lang].cat, "reports")}</select></label><label>${t("visibility")}<select name="visibility">${opts(isMgr() ? { members: t("vis.members"), leaders: t("vis.leaders") } : { members: t("vis.members") }, "members")}</select></label></div><label>${t("desc")}<textarea name="description"></textarea></label>`,
    { onSave: async f => { await run(sb.from("documents").insert({ title: val(f, "title"), url: val(f, "url"), category: f.category.value, visibility: f.visibility.value, description: val(f, "description") }), t("saved")); route(); } });
  if (libQ) { const i = $("#lq"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
};

/* ---------- reports ---------- */
let rPeriod = "month";
VIEWS.reports = async v => {
  const since = { week: 7, month: 31, year: 366 }[rPeriod];
  const from = since ? new Date(Date.now() - since * 864e5).toISOString() : "1970-01-01";
  const [tasks, inits, ideas, achs, att] = await Promise.all([
    run(sb.from("tasks").select("id,status,committee_id,created_at,updated_at").gte("created_at", from)),
    run(sb.from("initiatives").select("id,stage,beneficiaries,created_at").gte("created_at", from)),
    run(sb.from("ideas").select("id,status,submitted_at").gte("submitted_at", from)),
    run(sb.from("achievements").select("id,status,published_at,achieved_on").eq("status", "published")),
    run(sb.from("meeting_attendance").select("status, meetings!inner(starts_at)").gte("meetings.starts_at", from))
  ]);
  const done = tasks.filter(x => x.status === "done").length, rate = att.length ? Math.round(att.filter(a => a.status === "present").length / att.length * 100) : null;
  const hours = profiles.reduce((s, p) => s + Number(p.volunteer_hours || 0), 0);
  const K = [[t("tasksDone"), done], [t("tasksOpen"), tasks.length - done], [t("initN"), inits.length], [t("ideasN"), ideas.length], [t("achN"), achs.filter(a => a.published_at >= from).length], [t("attendRate"), rate == null ? "—" : rate + "%"], [t("hoursN"), hours], [t("beneficiaries"), inits.reduce((s, i) => s + (i.beneficiaries || 0), 0)]];
  const byC = committees.map(c => { const l = tasks.filter(x => x.committee_id === c.id), d = l.filter(x => x.status === "done").length; return [c.name_ar, l.length, d, l.length ? Math.round(d / l.length * 100) : 0]; });
  v.innerHTML = `<div class="toolbar"><div class="seg">${["week", "month", "year", "all"].map(k => `<button data-p="${k}" aria-pressed="${k === rPeriod}">${t(k === "all" ? "allTime" : k)}</button>`).join("")}</div><span class="sp"></span><button class="btn" id="csv">${ic("doc")}${t("exportCsv")}</button><button class="btn p" id="prt">${t("printRep")}</button></div>
    <div class="dash">${K.map(([l, n]) => `<div class="card c3 kpi"><b>${n}</b><span>${esc(l)}</span></div>`).join("")}
    <div class="card c6"><h2>${t("byCommittee")}</h2>${byC.length ? byC.map(([n, a, d, p]) => `<div class="row"><span class="grow">${esc(n)}</span><span class="small mono">${d}/${a}</span><div class="meter" style="width:120px"><i style="width:${p}%"></i></div></div>`).join("") : `<p class="empty">${t("none")}</p>`}</div>
    <div class="card c6"><h2>${t("initiatives")}</h2>${STAGES.map(s => { const n = inits.filter(i => i.stage === s).length; return `<div class="row"><span class="grow">${t("stages." + s)}</span><span class="mono">${n}</span></div>`; }).join("")}</div></div>`;
  v.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { rPeriod = b.dataset.p; route(); });
  $("#csv").onclick = () => {
    const rows = [[t("kpiTarget"), t("period") + ": " + t(rPeriod === "all" ? "allTime" : rPeriod)], ...K, [], [t("byCommittee"), t("tasksOpen"), t("tasksDone"), "%"], ...byC];
    const csv = "﻿" + rows.map(r => r.map(c => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = `safety-club-report-${today()}.csv`; a.click();
  };
  $("#prt").onclick = () => printDoc(`<div class="cert-box"><div class="cert-top"><div style="display:flex;gap:12px;align-items:center">${SC.mark("#005B60").replace("<svg", '<svg width="40"')}<b>${t("hq")} · ${t("reports")}</b></div>${SC.academy("ink")}</div>
    <h1>${t("kpiTarget")} · ${t(rPeriod === "all" ? "allTime" : rPeriod)}</h1><p>${fd(today())}</p>
    <dl>${K.map(([l, n]) => `<dt>${esc(l)}</dt><dd>${n}</dd>`).join("")}</dl><h3 style="margin-top:24px">${t("byCommittee")}</h3><dl>${byC.map(([n, a, d, p]) => `<dt>${esc(n)}</dt><dd>${d}/${a} (${p}%)</dd>`).join("")}</dl></div>`);
};

/* ---------- audit ---------- */
VIEWS.audit = async v => {
  if (!isLeader()) { v.innerHTML = `<p class="empty">${t("leadersOnly")}</p>`; return; }
  const rows = await run(sb.from("audit_log").select("*").order("at", { ascending: false }).limit(200));
  v.innerHTML = rows.length ? `<div class="card scroll"><table class="t"><thead><tr><th>${t("at")}</th><th>${t("actor")}</th><th>${t("action")}</th><th>${t("table")}</th><th>#</th></tr></thead><tbody>${rows.map(r => `<tr><td class="mono small">${fdt(r.at)}</td><td>${esc(r.actor_id ? nm(r.actor_id) : "system")}</td><td><span class="pill ${r.action === "delete" ? "bad" : r.action === "insert" ? "ok" : "info"}">${esc(r.action)}</span></td><td class="mono small">${esc(r.table_name)}</td><td class="mono small">${esc(r.row_id || "")}</td></tr>`).join("")}</tbody></table></div>` : `<p class="empty">${t("none")}</p>`;
};

/* ---------- internal assistant ---------- */
let aPersona = SC.pref.get("persona", "") || "salma", aHist = [];
VIEWS.assistant = async v => {
  v.innerHTML = `<div class="card" style="max-width:820px"><div class="toolbar"><div class="seg"><button data-pp="saleem" aria-pressed="${aPersona === "saleem"}">${lang === "ar" ? "سليم" : "Saleem"}</button><button data-pp="salma" aria-pressed="${aPersona === "salma"}">${lang === "ar" ? "سلامة" : "Salma"}</button></div><span class="small muted">${t("asstHint")}</span></div>
    <div id="alog" style="display:grid;gap:10px;min-height:280px;align-content:start"><div class="row" style="display:flex;gap:12px;border:0"><span style="width:44px">${SC.avatar(aPersona, "happy")}</span><span>${esc(t("asstHint"))}</span></div></div>
    <form id="af" class="toolbar"><input id="ain" maxlength="800" placeholder="${t("asstHint")}" style="flex:1"><button class="btn p" type="submit">${t("send")}</button></form></div>`;
  v.querySelectorAll("[data-pp]").forEach(b => b.onclick = () => { aPersona = b.dataset.pp; SC.pref.set("persona", aPersona); route(); });
  $("#af").onsubmit = async e => {
    e.preventDefault(); const q = $("#ain").value.trim(); if (!q) return; $("#ain").value = "";
    const log = $("#alog");
    log.insertAdjacentHTML("beforeend", `<div class="row" style="justify-content:flex-end;border:0"><span style="background:var(--teal-d);color:#fff;padding:8px 14px;border-radius:14px">${esc(q)}</span></div><div class="row" id="athink" style="border:0;gap:12px"><span style="width:44px">${SC.avatar(aPersona, "think")}</span><div class="spin"></div></div>`);
    const { data, error } = await sb.functions.invoke(C.ASSISTANT_FUNCTION || "assistant", { body: { message: q, persona: aPersona, lang, scope: "internal", history: aHist.slice(-6) } });
    $("#athink")?.remove();
    const reply = error || !data?.reply ? t("asstOff") : data.reply;
    if (!error && data?.reply) aHist.push({ role: "user", content: q }, { role: "assistant", content: data.reply });
    log.insertAdjacentHTML("beforeend", `<div class="row" style="border:0;gap:12px;align-items:flex-start"><span style="width:44px;flex-shrink:0">${SC.avatar(aPersona, "happy")}</span><span style="white-space:pre-wrap">${esc(reply)}</span></div>`);
  };
};

boot();
