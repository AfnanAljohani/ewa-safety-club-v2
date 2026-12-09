// Preview client for Safety Club HQ (portal/preview.html).
// Mimics the parts of supabase-js the portal uses, with SAMPLE data kept in memory.
// Nothing is saved: a reload resets everything. The real portal (portal/) uses Supabase.
const me = "00000000-0000-0000-0000-0000000000aa";
const iso = d => d.toISOString(), now = new Date();
const day = n => { const d = new Date(Date.now() + n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const at = (n, h = 10) => { const d = new Date(Date.now() + n * 864e5); d.setHours(h, 0, 0, 0); return iso(d); };

const DB = {
  profiles: [
    { id: me, full_name_ar: "مستخدم المعاينة", full_name_en: "Preview user", role: "super_admin", committee_id: 1, position: "منسق المنصة", skills: ["تنظيم", "تصميم"], volunteer_hours: 12, active: true, public_consent: true },
    { id: "m1", full_name_ar: "عضوة تجريبية ١", full_name_en: "Sample member 1", role: "member", committee_id: 1, position: "عضوة لجنة التشييك", skills: ["جولات تفقدية"], volunteer_hours: 8, active: true },
    { id: "m2", full_name_ar: "عضو تجريبي ٢", full_name_en: "Sample member 2", role: "committee_leader", committee_id: 2, position: "قائد لجنة التوعية", skills: ["عروض تقديمية"], volunteer_hours: 10, active: true },
    { id: "m3", full_name_ar: "عضوة تجريبية ٣", full_name_en: "Sample member 3", role: "member", committee_id: 2, position: "عضوة لجنة التوعية", skills: ["تصميم"], volunteer_hours: 5, active: true },
    { id: "m4", full_name_ar: "مطّلع من الإدارة", full_name_en: "Management viewer", role: "viewer", committee_id: null, skills: [], volunteer_hours: 0, active: true }],
  committees: [
    { id: 1, name_ar: "لجنة التشييك", name_en: "Inspection committee", description: "جولات تفقدية ورصد الملاحظات", leader_id: me },
    { id: 2, name_ar: "لجنة التوعية", name_en: "Awareness committee", description: "النشرات والفعاليات وسليم وسلامة", leader_id: "m2" }],
  tasks: [
    { id: 1, title: "متابعة تجديد الخطوط الأرضية", status: "todo", priority: "high", due_on: day(0), starts_on: day(-3), progress: 0, assignee_id: me, committee_id: 1, created_by: me, created_at: iso(now), updated_at: iso(now) },
    { id: 2, title: "التأكد من تعبئة الطفايات في الورش", status: "doing", priority: "high", due_on: day(3), starts_on: day(-1), progress: 40, assignee_id: "m1", committee_id: 1, created_by: me, created_at: iso(now), updated_at: iso(now) },
    { id: 3, title: "تجهيز خطة تمرين الإخلاء الثاني", status: "review", priority: "medium", due_on: day(6), starts_on: day(1), progress: 80, assignee_id: "m2", committee_id: 2, created_by: me, created_at: iso(now), updated_at: iso(now) },
    { id: 4, title: "تصميم لافتات الباركود للبلاغات", status: "done", priority: "low", due_on: day(-2), starts_on: day(-8), progress: 100, assignee_id: "m3", committee_id: 2, created_by: "m2", created_at: iso(now), updated_at: iso(now) },
    { id: 5, title: "نشرة توعوية عن حرارة الصيف", status: "todo", priority: "medium", due_on: day(10), starts_on: day(4), progress: 0, assignee_id: "m3", committee_id: 2, created_by: "m2", created_at: iso(now), updated_at: iso(now) }],
  task_comments: [{ id: 1, task_id: 2, author_id: "m1", body: "تم فحص ورشتين، والباقي بكرة.", created_at: iso(now) }],
  meetings: [
    { id: 1, title: "اجتماع النادي الأسبوعي", starts_at: at(2), location: "قاعة الابتكار", agenda: "١. مراجعة ملاحظات الجولات\n٢. خطة تمرين الإخلاء\n٣. النشرات القادمة", minutes: "", visibility: "members" },
    { id: 2, title: "اجتماع القيادة", starts_at: at(5, 12), location: "مكتب النادي", agenda: "اعتماد الإنجازات المقدمة", minutes: "", visibility: "leaders" },
    { id: 3, title: "اجتماع تقييم الجولة الأولى", starts_at: at(-7), location: "قاعة الابتكار", agenda: "تقييم نتائج الجولة", minutes: "تمت مراجعة الملاحظات وتوزيع المتابعة على اللجان.", visibility: "members" }],
  meeting_attendance: [{ meeting_id: 3, profile_id: me, status: "present" }, { meeting_id: 3, profile_id: "m1", status: "present" }, { meeting_id: 3, profile_id: "m2", status: "excused" }],
  meeting_decisions: [{ id: 1, meeting_id: 3, body: "استكمال تشييك المرافق المتبقية", owner_id: "m1", due_on: day(5), created_at: iso(now) }],
  announcements: [
    { id: 1, title: "تدشين المنصة الرقمية لنادي السلامة", body: "ابدأوا بتسجيل أفكاركم في بنك الأفكار.", pinned: true, created_at: iso(now) },
    { id: 2, title: "تذكير: اجتماع النادي الأسبوعي", body: "يوم الأحد في قاعة الابتكار.", pinned: false, created_at: iso(now) }],
  initiatives: [
    { id: 1, title: "تمرين إخلاء ثاني وقياس التحسن", stage: "planning", owner_id: "m2", committee_id: 2, starts_on: day(14), updated_at: iso(now), created_at: iso(now) },
    { id: 2, title: "حملة فحص الطفايات", stage: "execution", owner_id: "m1", committee_id: 1, updated_at: iso(now), created_at: iso(now) },
    { id: 3, title: "لافتات الباركود للاقتراحات والبلاغات", stage: "review", owner_id: me, updated_at: iso(now), created_at: iso(now) },
    { id: 4, title: "أسبوع التوعية بالسلامة", stage: "idea", owner_id: "m3", updated_at: iso(now), created_at: iso(now) }],
  ideas: [
    { id: 1, ref_no: "EWA-SC-2026-0001", owner_id: me, owner_name: "مستخدم المعاينة", title: "لافتات باركود للبلاغات", problem: "البلاغات عن المخاطر تتأخر لأن ما فيه قناة سهلة.", description: "لافتة في كل ورشة فيها باركود يفتح نموذج بلاغ مع صورة وتحديد المبنى.", attachments: [], status: "approved", submitted_at: at(-20), current_version: 2, public_credit_consent: true, verify_token: "11111111-2222-3333-4444-555555555555",
      original: { title: "لافتات باركود", problem: "البلاغات تتأخر", description: "لافتة في كل ورشة", submitted_at: at(-20) } },
    { id: 2, ref_no: "EWA-SC-2026-0002", owner_id: "m3", owner_name: "عضوة تجريبية ٣", title: "تحدي السلامة الأسبوعي", problem: "التوعية تكون موسمية.", description: "سؤال أسبوعي للمتدربين مع لوحة نتائج.", attachments: [], status: "submitted", submitted_at: at(-2), current_version: 1, verify_token: "66666666-7777-8888-9999-000000000000",
      original: { title: "تحدي السلامة الأسبوعي", problem: "التوعية تكون موسمية.", description: "سؤال أسبوعي", submitted_at: at(-2) } }],
  idea_versions: [
    { id: 1, idea_id: 1, version: 1, snapshot: { title: "لافتات باركود" }, edited_by: me, edited_at: at(-20) },
    { id: 2, idea_id: 1, version: 2, snapshot: { title: "لافتات باركود للبلاغات" }, edited_by: me, edited_at: at(-18) },
    { id: 3, idea_id: 2, version: 1, snapshot: { title: "تحدي السلامة الأسبوعي" }, edited_by: "m3", edited_at: at(-2) }],
  idea_contributors: [{ idea_id: 1, profile_id: me, role: "owner" }, { idea_id: 1, profile_id: "m3", role: "developer" }, { idea_id: 2, profile_id: "m3", role: "owner" }],
  idea_owner_changes: [],
  achievements: [
    { id: 90, slug: "qr-hazard-signs", title_ar: "لافتات الباركود للبلاغات (عيّنة)", title_en: "QR hazard signs (sample)", achieved_on: day(-1), owners_display: "مستخدم المعاينة", summary_ar: "مثال على إنجاز ينتظر اعتماد الرئيس.", status: "submitted", consent_confirmed: true, submitted_by: me, team: [], links: [] }],
  documents: [
    { id: 1, title: "لائحة نادي السلامة (عيّنة)", category: "policies", url: "https://example.com", visibility: "members", created_at: iso(now) },
    { id: 2, title: "نموذج تقرير جولة تفقدية (عيّنة)", category: "forms", url: "https://example.com", visibility: "members", created_at: iso(now) },
    { id: 3, title: "دليل الهوية البصرية للنادي (عيّنة)", category: "identity", url: "https://example.com", visibility: "leaders", created_at: iso(now) }],
  events: [], kb_chunks: [],
  audit_log: [
    { id: 3, actor_id: "m3", action: "insert", table_name: "ideas", row_id: "2", at: at(-2) },
    { id: 2, actor_id: me, action: "update", table_name: "tasks", row_id: "1", at: at(-1) },
    { id: 1, actor_id: me, action: "insert", table_name: "achievements", row_id: "90", at: at(-1) }],
  public_metrics: [{ members: 4, published_achievements: 6, volunteer_hours: 35 }]
};
let nextId = 1000, authCb = null, signedOut = false;
class Q {
  constructor(t) { this.t = t; this.f = []; this.op = "select"; this.one = false; this.lim = null; this.ord = null; }
  select() { return this; }
  eq(k, v) { this.f.push(r => r[k] == v); return this; } neq(k, v) { this.f.push(r => r[k] != v); return this; }
  in(k, a) { this.f.push(r => a.includes(r[k])); return this; }
  gte(k, v) { if (!k.includes(".")) this.f.push(r => r[k] == null || String(r[k]) >= String(v)); return this; }
  textSearch(k, q) { const w = String(q).replace(/[:*&|]/g, " ").trim().split(/\s+/).filter(Boolean); if (w.length) this.f.push(r => w.every(x => JSON.stringify(r).includes(x))); return this; }
  order(k, o = {}) { this.ord = [k, o.ascending !== false]; return this; } limit(n) { this.lim = n; return this; }
  maybeSingle() { this.one = true; return this; } single() { this.one = true; return this; }
  insert(rows) { this.op = "insert"; this.rows = [].concat(rows); return this; } upsert(rows) { this.op = "upsert"; this.rows = [].concat(rows); return this; }
  update(p) { this.op = "update"; this.p = p; return this; } delete() { this.op = "delete"; return this; }
  then(res, rej) {
    const tb = DB[this.t] || (DB[this.t] = []); let out;
    if (this.op === "insert" || this.op === "upsert") {
      out = this.rows.map(r => {
        const x = { id: nextId++, created_at: iso(new Date()), updated_at: iso(new Date()), ...r };
        if (this.t === "ideas") { const n = DB.ideas.length + 1; Object.assign(x, { owner_id: me, owner_name: "مستخدم المعاينة", ref_no: "EWA-SC-2026-" + String(n).padStart(4, "0"), status: "submitted", submitted_at: iso(new Date()), current_version: 1, verify_token: crypto.randomUUID(), original: { title: r.title, problem: r.problem, description: r.description, submitted_at: iso(new Date()) } }); DB.idea_contributors.push({ idea_id: x.id, profile_id: me, role: "owner" }); DB.idea_versions.push({ id: nextId++, idea_id: x.id, version: 1, snapshot: { title: r.title }, edited_by: me, edited_at: iso(new Date()) }); }
        if (this.op === "upsert" && this.t === "meeting_attendance") { const i = tb.findIndex(y => y.meeting_id === x.meeting_id && y.profile_id === x.profile_id); if (i >= 0) { tb[i] = x; return x; } }
        tb.push(x); DB.audit_log.unshift({ id: nextId++, actor_id: me, action: "insert", table_name: this.t, row_id: String(x.id), at: iso(new Date()) }); return x;
      });
    } else if (this.op === "update") {
      out = tb.filter(r => this.f.every(f => f(r)));
      out.forEach(r => { if (this.t === "achievements" && this.p.status === "approved" && r.consent_confirmed) this.p = { ...this.p, status: "published", published_at: iso(new Date()) }; if (this.t === "ideas" && this.p.title && this.p.title !== r.title) { r.current_version++; DB.idea_versions.push({ id: nextId++, idea_id: r.id, version: r.current_version, snapshot: { title: this.p.title }, edited_by: me, edited_at: iso(new Date()) }); } Object.assign(r, this.p, { updated_at: iso(new Date()) }); DB.audit_log.unshift({ id: nextId++, actor_id: me, action: "update", table_name: this.t, row_id: String(r.id), at: iso(new Date()) }); });
    } else if (this.op === "delete") { out = tb.filter(r => this.f.every(f => f(r))); DB[this.t] = tb.filter(r => !out.includes(r)); }
    else {
      out = tb.filter(r => this.f.every(f => f(r)));
      if (this.ord) { const [k, a] = this.ord; out = [...out].sort((x, y) => (String(x[k] ?? "") > String(y[k] ?? "") ? 1 : -1) * (a ? 1 : -1)); }
      if (this.lim) out = out.slice(0, this.lim);
    }
    return Promise.resolve({ data: this.one ? (out[0] || null) : out, error: null }).then(res, rej);
  }
}
export function setRole(role) { DB.profiles[0].role = role; }
export function createClient() {
  const user = { id: me, email: "preview@example.com" };
  return {
    from: t => new Q(t),
    rpc(n, a) {
      if (n === "verify_idea") return Promise.resolve({ data: DB.ideas.filter(i => i.verify_token === a.p_token).map(i => ({ ref_no: i.ref_no, title: i.title, owner_name: i.owner_name, submitted_at: i.submitted_at, status: i.status, version: i.current_version })), error: null });
      if (n === "decision_to_task") { const d = DB.meeting_decisions.find(x => x.id === a.p_decision); DB.tasks.push({ id: nextId++, title: d.body, status: "todo", priority: "medium", decision_id: d.id, assignee_id: d.owner_id, due_on: d.due_on, progress: 0, created_by: me, created_at: iso(new Date()), updated_at: iso(new Date()) }); }
      if (n === "change_idea_owner") { const i = DB.ideas.find(x => x.id === a.p_idea), p = DB.profiles.find(x => x.id === a.p_new_owner); DB.idea_owner_changes.push({ id: nextId++, idea_id: i.id, old_owner_id: i.owner_id, new_owner_id: p.id, reason: a.p_reason, approved_by: me, changed_at: iso(new Date()) }); i.owner_id = p.id; i.owner_name = p.full_name_ar; }
      return Promise.resolve({ data: null, error: null });
    },
    functions: { invoke: (n, { body }) => Promise.resolve({ data: { reply: body.lang === "en" ? "This is a preview reply. Once the assistant function is deployed, I'll answer from your real tasks, the meetings you can see, and the club's approved sources." : "هذا رد تجريبي في المعاينة. بعد تفعيل المساعد، أجاوبك من مهامك الفعلية والاجتماعات المسموح لك تشوفها ومصادر النادي المعتمدة." }, error: null }) },
    auth: {
      getSession: () => Promise.resolve({ data: { session: signedOut ? null : { user } } }),
      getUser: () => Promise.resolve({ data: { user: signedOut ? null : user } }),
      onAuthStateChange(cb) { authCb = cb; },
      signOut() { signedOut = true; authCb && authCb("SIGNED_OUT"); return Promise.resolve({}); },
      signInWithPassword() { signedOut = false; setTimeout(() => authCb && authCb("SIGNED_IN"), 0); return Promise.resolve({ error: null }); },
      signInWithOtp() { return Promise.resolve({ error: null }); }
    }
  };
}
