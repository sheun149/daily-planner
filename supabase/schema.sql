-- 데일리 플래너 — Web Push 예약 테이블
-- Supabase 프로젝트 oagkbgwttywmkyiilxnw 의 SQL Editor에서 실행하세요.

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

-- 앱(anon key)은 예약을 넣고/고치고/지울 수만 있게 합니다.
-- 구독 정보(endpoint·keys)는 민감하므로 anon 에게 SELECT 는 열지 않습니다.
drop policy if exists "planner_jobs_anon_insert" on public.planner_push_jobs;
create policy "planner_jobs_anon_insert" on public.planner_push_jobs
  for insert to anon with check (true);

drop policy if exists "planner_jobs_anon_update" on public.planner_push_jobs;
create policy "planner_jobs_anon_update" on public.planner_push_jobs
  for update to anon using (true) with check (true);

drop policy if exists "planner_jobs_anon_delete" on public.planner_push_jobs;
create policy "planner_jobs_anon_delete" on public.planner_push_jobs
  for delete to anon using (true);

grant usage on schema public to anon, authenticated;
grant insert, update, delete on table public.planner_push_jobs to anon, authenticated;
grant select, insert, update, delete on table public.planner_push_jobs to service_role;
