-- 002_critical_thinking_debates.sql
-- Centralized storage for all students' critical-thinking debate answers.
-- Security model:
--   1. Any student (anon or authenticated) can submit/update their own session via save_debate_submission() RPC.
--   2. Students CANNOT SELECT or browse other students' answers.
--   3. Only authenticated users with profiles.role = 'teacher' can SELECT and export all students' answers.

create table if not exists public.debate_submissions (
  session_id text primary key,
  learner_name text not null,
  topic_id text not null,
  topic_number integer not null,
  proposition text not null,
  proposition_zh text not null default '',
  stance text not null check (stance in ('agree', 'disagree', 'nuanced')),
  round_count integer not null default 1,
  is_threshold_met boolean not null default false,
  feedback_card jsonb,
  turns jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.debate_submissions enable row level security;

-- Only teachers (profiles.role = 'teacher') can view all students' answers
create policy "Only teachers can view all debate submissions"
  on public.debate_submissions for select
  using (public.is_teacher());

-- Secure RPC so students on any laptop can save/update their own session
-- without granting SELECT access to students.
create or replace function public.save_debate_submission(
  p_session_id text,
  p_learner_name text,
  p_topic_id text,
  p_topic_number integer,
  p_proposition text,
  p_proposition_zh text,
  p_stance text,
  p_round_count integer,
  p_is_threshold_met boolean,
  p_feedback_card jsonb,
  p_turns jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if length(trim(coalesce(p_learner_name, ''))) = 0 then
    raise exception 'Student name is required';
  end if;

  insert into public.debate_submissions (
    session_id, learner_name, topic_id, topic_number,
    proposition, proposition_zh, stance, round_count,
    is_threshold_met, feedback_card, turns, updated_at
  ) values (
    p_session_id, trim(p_learner_name), p_topic_id, p_topic_number,
    p_proposition, coalesce(p_proposition_zh, ''), p_stance, p_round_count,
    p_is_threshold_met, p_feedback_card, p_turns, now()
  )
  on conflict (session_id) do update set
    round_count = excluded.round_count,
    is_threshold_met = excluded.is_threshold_met,
    feedback_card = excluded.feedback_card,
    turns = excluded.turns,
    updated_at = now();
end;
$$;

grant execute on function public.save_debate_submission(
  text, text, text, integer, text, text, text, integer, boolean, jsonb, jsonb
) to anon, authenticated;
