// 데일리 플래너 — 정시 푸시 발송 Edge Function (초안)
// 배포: supabase functions deploy push-dispatch --no-verify-jwt
// 환경변수: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT,
//           SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
// 1분 주기 cron(pg_cron + pg_net 또는 Supabase Scheduler)에서 호출합니다.

import webpush from "npm:web-push@3.6.7";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const VAPID_PUBLIC = Deno.env.get("VAPID_PUBLIC_KEY")!;
const VAPID_PRIVATE = Deno.env.get("VAPID_PRIVATE_KEY")!;
const VAPID_SUBJECT = Deno.env.get("VAPID_SUBJECT") ?? "mailto:sheun149@users.noreply.github.com";

webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC, VAPID_PRIVATE);

const REST = `${SUPABASE_URL}/rest/v1/planner_push_jobs`;
const headers = {
  apikey: SERVICE_KEY,
  Authorization: `Bearer ${SERVICE_KEY}`,
  "Content-Type": "application/json",
};

type Job = {
  id: string;
  todo_id: string;
  subscription: { endpoint: string; keys: { p256dh: string; auth: string } };
  title: string;
  body: string | null;
  fire_at: string;
};

Deno.serve(async (req) => {
  // cron/수동 호출 모두 허용 (verify_jwt=false). 필요하면 시크릿 헤더 검사 추가.
  const nowIso = new Date().toISOString();
  const url = `${REST}?sent=eq.false&fire_at=lte.${encodeURIComponent(nowIso)}&order=fire_at.asc&limit=50`;

  const res = await fetch(url, { headers });
  if (!res.ok) {
    return new Response(JSON.stringify({ ok: false, error: `select ${res.status}` }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
  const jobs = (await res.json()) as Job[];

  let sent = 0;
  const dead: string[] = [];

  for (const job of jobs) {
    if (!job.subscription?.endpoint) { dead.push(job.id); continue; }
    try {
      await webpush.sendNotification(
        job.subscription as never,
        JSON.stringify({
          title: "데일리 플래너",
          body: job.title,
          todoId: job.todo_id,
          tag: `dp-${job.todo_id}`,
          url: "./",
        }),
        { TTL: 3600, urgency: "high" },
      );
      sent++;
      await fetch(`${REST}?id=eq.${job.id}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ sent: true, sent_at: new Date().toISOString() }),
      });
    } catch (err) {
      const code = (err as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) {
        dead.push(job.id);
      } else {
        console.error("push failed", job.id, code, String(err));
      }
    }
  }

  if (dead.length) {
    await fetch(`${REST}?id=in.(${dead.join(",")})`, { method: "DELETE", headers });
  }

  return new Response(JSON.stringify({ ok: true, due: jobs.length, sent, removed: dead.length }), {
    headers: { "Content-Type": "application/json" },
  });
});
