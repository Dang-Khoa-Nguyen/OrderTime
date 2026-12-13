-- AI (Gemini) menu upload limit: signed-up users get 2 uploads in total, guests get none.
-- Run once in the Supabase SQL editor. Safe to run again.

create table if not exists public.ai_usage (
  id      bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  used_at timestamptz not null default now()
);

alter table public.ai_usage enable row level security;

-- Users may see their own usage. There are deliberately NO insert/update/delete
-- policies, so nobody can reset or edit their count; only the function below writes.
drop policy if exists "ai_usage_select_own" on public.ai_usage;
create policy "ai_usage_select_own" on public.ai_usage
  for select using (user_id = auth.uid());

-- Takes one credit. Returns false for guests and for users who have used both.
-- To change the limit, edit the number here AND AI_UPLOAD_LIMIT in
-- backend/database/supabase_function.py.
create or replace function public.use_ai_credit()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    return false;
  end if;

  -- One request at a time per user, so two quick clicks can't both slip under the limit.
  perform pg_advisory_xact_lock(hashtext(uid::text));

  if (select count(*) from public.ai_usage where user_id = uid) >= 2 then
    return false;
  end if;

  insert into public.ai_usage (user_id) values (uid);
  return true;
end;
$$;

revoke all on function public.use_ai_credit() from public, anon;
grant execute on function public.use_ai_credit() to authenticated;

-- Give someone their uploads back:
--   delete from public.ai_usage where user_id = '<user id>';
