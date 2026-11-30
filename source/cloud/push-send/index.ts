// Économat Pro · envoi des notifications de messages (Web Push)
// Appelée par la base (déclencheur sur chat_messages) avec l'id du message.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
let CFG: any = null;

function preview(m: any): string {
  const a = m.attach || {};
  let t = String(m.body || "").replace(/\s+/g, " ").trim();
  if (!t && a.t === "rec") t = "📖 Recette : " + (a.name || "");
  else if (!t && a.t === "ing") t = "📦 Ingrédient : " + ((a.ing && a.ing.name) || "");
  else if (a.t === "rec") t = "📖 " + t;
  else if (a.t === "ing") t = "📦 " + t;
  else if (!t && a.t === "bon") t = "🧾 Bon : " + (a.name || "");
  if (!t && a.files && a.files.length) t = "📎 " + (a.files.length > 1 ? a.files.length + " fichiers" : (a.files[0].name || "Fichier"));
  if (!t) t = "Nouveau message";
  return t.length > 140 ? t.slice(0, 137) + "…" : t;
}

Deno.serve(async (req) => {
  try {
    if (!CFG) {
      const { data } = await db.from("push_config").select("*").eq("id", 1).single();
      CFG = data;
      webpush.setVapidDetails("mailto:contact@economat.pro", CFG.vapid_public, CFG.vapid_private);
    }
    if (req.headers.get("x-push-key") !== CFG.call_key) return new Response("forbidden", { status: 403 });
    const { id, test } = await req.json();

    const { data: m } = await db.from("chat_messages").select("id,channel,author,author_name,body,attach").eq("id", id).single();
    if (!m) return Response.json({ sent: 0, why: "no message" });
    if (m.attach && m.attach.t === "sys") return Response.json({ sent: 0, why: "system" });
    const grp = String(m.channel).startsWith("grp:");
    let gname = "";

    let q = db.from("push_subs").select("endpoint,p256dh,auth,user_id,general").neq("user_id", m.author);
    if (m.channel === "general") q = q.eq("general", true);
    else if (grp) {
      // groupe privé : seulement ses membres
      const gid = String(m.channel).slice(4);
      const { data: mem } = await db.from("chat_group_members").select("user_id").eq("group_id", gid);
      const { data: g } = await db.from("chat_groups").select("name").eq("id", gid).single();
      gname = (g && g.name) || "Groupe";
      const ids = (mem || []).map((x: any) => x.user_id).filter((u: string) => u !== m.author);
      if (!ids.length) return Response.json({ sent: 0 });
      q = q.in("user_id", ids);
    } else {
      const p = String(m.channel).split(":");
      const other = p[1] === m.author ? p[2] : p[1];
      q = q.eq("user_id", other);
    }
    const { data: subs } = await q;
    if (!subs || !subs.length) return Response.json({ sent: 0 });

    // seulement les comptes actifs
    const ids = [...new Set(subs.map((s: any) => s.user_id))];
    const { data: act } = await db.from("profiles").select("id").in("id", ids).eq("status", "active");
    const ok = new Set((act || []).map((x: any) => x.id));

    const gen = m.channel === "general";
    const payload = JSON.stringify({
      title: gen ? (m.author_name || "Quelqu’un") + " · Salon général" : (grp ? (m.author_name || "Quelqu’un") + " · " + gname : (m.author_name || "Nouveau message")),
      body: preview(m),
      ch: m.channel,
      tag: "chat-" + m.channel,
      id: m.id,
    });

    let sent = 0, gone = 0, failed = 0;
    await Promise.all(subs.filter((s: any) => ok.has(s.user_id)).map(async (s: any) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 86400, urgency: "high", topic: ("c" + m.channel.replace(/[^a-zA-Z0-9]/g, "")).slice(0, 32) });
        sent++;
      } catch (e: any) {
        if (e && (e.statusCode === 404 || e.statusCode === 410)) { gone++; await db.from("push_subs").delete().eq("endpoint", s.endpoint); }
        else { failed++; console.error("push", e && e.statusCode, e && e.body); }
      }
    }));
    return Response.json({ sent, gone, failed });
  } catch (e) {
    console.error(e);
    return Response.json({ error: String(e) }, { status: 500 });
  }
});
