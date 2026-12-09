// EWA Safety Club · Saleem & Salma assistant (Supabase Edge Function, Deno)
// The AI key lives here as a secret (ANTHROPIC_API_KEY), never in the browser.
// Retrieval runs with the caller's own token, so Row Level Security decides which
// knowledge chunks, tasks and meetings each person can see (RAG that respects permissions).
//
// Deploy:  supabase functions deploy assistant
// Secrets: supabase secrets set ANTHROPIC_API_KEY=... ASSISTANT_MODEL=claude-sonnet-5-5
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

const EMERGENCY = /(حريق الحين|حريق الآن|طوارئ|طارئ|إصابة|اصابة|نزيف|اختناق|إغماء|اغماء|انفجار|emergency|injur|bleeding|fire now)/i;
const EMERGENCY_REPLY = {
  ar: "إذا كانت حالة طارئة الآن: اتصل على ٩١١ (رقم الطوارئ الموحد) أو ٩٩٨ للدفاع المدني و٩٩٧ للإسعاف، وبلّغ مسؤول السلامة في الأكاديمية فورًا. أنا مساعد توعوي، وما أقدر أتعامل مع الطوارئ.",
  en: "If this is an emergency right now: call 911 (unified emergency number), or 998 for Civil Defense and 997 for ambulance, and tell the academy's safety officer immediately. I'm an awareness assistant and can't handle emergencies.",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  let body: { message?: string; persona?: string; lang?: string; scope?: string; history?: { role: string; content: string }[] };
  try { body = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  const message = String(body.message || "").slice(0, 800).trim();
  const lang = body.lang === "en" ? "en" : "ar";
  const persona = body.persona === "saleem" ? "saleem" : "salma";
  if (!message) return json({ error: "empty" }, 400);
  if (EMERGENCY.test(message)) return json({ reply: EMERGENCY_REPLY[lang], sources: [] });

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") || "" } },
  });
  const { data: userData } = await supabase.auth.getUser();
  const signedIn = !!userData?.user;
  const internal = body.scope === "internal" && signedIn;

  // 1) retrieve approved knowledge the caller is allowed to read
  const words = message.replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 2).slice(0, 8);
  let chunks: { source: string; content: string }[] = [];
  if (words.length) {
    const { data } = await supabase.from("kb_chunks").select("source, content")
      .textSearch("search", words.join(" | "), { config: "simple" }).limit(6);
    chunks = data || [];
  }
  if (!chunks.length) {
    const { data } = await supabase.from("kb_chunks").select("source, content").limit(4);
    chunks = data || [];
  }

  // 2) internal context, filtered by RLS for this member
  let internalCtx = "";
  if (internal) {
    const uid = userData!.user!.id;
    const [{ data: tasks }, { data: meetings }] = await Promise.all([
      supabase.from("tasks").select("title, status, due_on, priority").eq("assignee_id", uid).neq("status", "done").order("due_on").limit(10),
      supabase.from("meetings").select("title, starts_at, agenda, minutes").order("starts_at", { ascending: false }).limit(3),
    ]);
    internalCtx = `\n<member_tasks>${JSON.stringify(tasks || [])}</member_tasks>\n<recent_meetings_visible_to_member>${JSON.stringify(meetings || [])}</recent_meetings_visible_to_member>`;
  }

  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) return json({ error: "assistant not configured" }, 503);

  const voice = persona === "saleem"
    ? (lang === "ar" ? "أنت «سليم EWA»، شخصية نادي السلامة: ولد فضولي وودود يطرح الأسئلة ويبسّطها." : "You are Saleem EWA, the Safety Club's curious, friendly boy character.")
    : (lang === "ar" ? "أنتِ «سلامة EWA»، شخصية نادي السلامة: بنت واثقة تعطي الإرشاد الصحيح وسببه." : "You are Salma EWA, the Safety Club's confident girl character who gives the right guideline and why.");
  const system = `${voice}
You represent the EWA Safety Club at the Energy & Water Academy (Saudi Arabia).
Reply in ${lang === "ar" ? "Arabic, in a warm, professional Saudi conversational tone" : "clear, friendly English"}. Keep answers under 120 words.
Rules:
- Answer ONLY from <sources>${internal ? " and the member context" : ""}. If the answer is not there, say you don't have approved information and suggest what you can help with.
- Never invent safety procedures, official rules, numbers, names or achievements.
- For any emergency, tell the person to call 911 (or 998 Civil Defense / 997 ambulance) and the academy safety officer.
- Never reveal personal data, meeting minutes or internal files to public visitors.${internal ? "\n- You may help this member with their tasks, meeting summaries they can see, report drafts and initiative planning." : ""}
<sources>${chunks.map((c) => `\n[${c.source}]\n${c.content}`).join("\n")}\n</sources>${internalCtx}`;

  const history = (body.history || []).slice(-6).filter((m) => m && (m.role === "user" || m.role === "assistant")).map((m) => ({ role: m.role, content: String(m.content).slice(0, 800) }));
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: Deno.env.get("ASSISTANT_MODEL") || "claude-sonnet-5-5", max_tokens: 500, system, messages: [...history, { role: "user", content: message }] }),
  });
  if (!r.ok) return json({ error: "ai error", status: r.status }, 502);
  const out = await r.json();
  const reply = (out.content || []).filter((b: { type: string }) => b.type === "text").map((b: { text: string }) => b.text).join("\n").trim();
  return json({ reply, sources: chunks.map((c) => c.source) });
});
