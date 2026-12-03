-- 데일리 플래너 — Web Push 예약 테이블 / 앱이 쓰는 RPC
-- Supabase 프로젝트 oagkbgwttywmkyiilxnw 의 SQL Editor에서 실행하세요.
-- (2026-12-04 이 프로젝트에 실제로 적용된 내용과 같습니다.)

create extension if not exists pgcrypto;

create table if not exists public.planner_push_jobs (
  id           uuid primary key default gen_random_uuid(),
  todo_id      text not null unique,          -- 앱의 할 일 id (한 할 일에 예약 1건)
  endpoint     text not null,                 -- PushSubscription.endpoint
  subscription jsonb not null,                -- PushSubscription 전체 (keys 포함)
  title        text not null,
  body         text,
  fire_at      timestamptz not null,          -- 예약 시각 (KST → UTC 저장)
  sent         boolean not null default false,
  sent_at      timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists planner_push_jobs_due_idx
  on public.planner_push_jobs (fire_at) where sent = false;

alter table public.planner_push_jobs enable row level security;

-- 구독 정보(endpoint·keys)는 민감하므로 anon 에게 표를 직접 열지 않습니다.
-- (SELECT 권한을 주면 ON CONFLICT upsert 가 되지만, 그 순간 구독 정보가 공개 키로 읽힙니다.)
-- 앱은 아래 RPC 세 개로만 예약을 넣고/지웁니다. RPC 는 security definer 라서 RLS 를 지나갑니다.
create or replace function public.planner_upsert_job(
  p_todo_id text,
  p_endpoint text,
  p_subscription jsonb,
  p_title text,
  p_body text,
  p_fire_at timestamptz
)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.planner_push_jobs (todo_id, endpoint, subscription, title, body, fire_at, sent, sent_at, updated_at)
  values (p_todo_id, p_endpoint, p_subscription, p_title, p_body, p_fire_at, false, null, now())
  on conflict (todo_id) do update
    set endpoint     = excluded.endpoint,
        subscription = excluded.subscription,
        title        = excluded.title,
        body         = excluded.body,
        fire_at      = excluded.fire_at,
        sent         = false,
        sent_at      = null,
        updated_at   = now();
$$;

create or replace function public.planner_delete_job(p_todo_id text)
returns void language sql security definer set search_path = public
as $$ delete from public.planner_push_jobs where todo_id = p_todo_id; $$;

create or replace function public.planner_delete_jobs_by_endpoint(p_endpoint text)
returns void language sql security definer set search_path = public
as $$ delete from public.planner_push_jobs where endpoint = p_endpoint; $$;

revoke all on function public.planner_upsert_job(text, text, jsonb, text, text, timestamptz) from public;
revoke all on function public.planner_delete_job(text) from public;
revoke all on function public.planner_delete_jobs_by_endpoint(text) from public;
grant execute on function public.planner_upsert_job(text, text, jsonb, text, text, timestamptz) to anon, authenticated;
grant execute on function public.planner_delete_job(text) to anon, authenticated;
grant execute on function public.planner_delete_jobs_by_endpoint(text) to anon, authenticated;

grant usage on schema public to anon, authenticated;
revoke all on table public.planner_push_jobs from anon, authenticated;
grant select, insert, update, delete on table public.planner_push_jobs to service_role;

-- ── 1분마다 push-dispatch Edge Function 호출 (pg_cron + pg_net) ──
-- Edge Function 은 verify_jwt = false 로 배포했으므로 인증 헤더 없이 호출합니다.
create extension if not exists pg_cron with schema extensions;
create extension if not exists pg_net with schema extensions;

select cron.unschedule(jobid) from cron.job where jobname = 'push-dispatch-every-minute';
select cron.schedule(
  'push-dispatch-every-minute',
  '* * * * *',
  $$select net.http_post(
      url := 'https://oagkbgwttywmkyiilxnw.supabase.co/functions/v1/push-dispatch',
      headers := '{"Content-Type": "application/json"}'::jsonb,
      body := '{}'::jsonb,
      timeout_milliseconds := 10000
    );$$
);
