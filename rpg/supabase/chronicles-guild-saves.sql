create table if not exists public.chronicles_guild_saves (
user_id uuid primary key references auth.users(id) on delete cascade,
campaign jsonb not null check (jsonb_typeof(campaign) = 'object' and octet_length(campaign::text) <= 1500000),
revision bigint not null default 1 check (revision > 0),
updated_at timestamptz not null default now()
);
alter table public.chronicles_guild_saves enable row level security;
revoke all on public.chronicles_guild_saves from anon, public;
grant select, insert, update on public.chronicles_guild_saves to authenticated;
create policy "chronicles read own guild" on public.chronicles_guild_saves for select to authenticated using ((select auth.uid()) = user_id);
create policy "chronicles create own guild" on public.chronicles_guild_saves for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "chronicles update own guild" on public.chronicles_guild_saves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);