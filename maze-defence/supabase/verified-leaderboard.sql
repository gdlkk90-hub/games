-- Installed in Aetheris Supabase project. Global rankings are read-only for every browser.
create table public.aetheris_verified_scores (
 run_id uuid primary key,user_id uuid not null references auth.users(id) on delete cascade,
 player_name text not null check(char_length(player_name) between 3 and 24),engine_version text not null,
 mode text not null check(mode in ('campaign','endless','abyss','hardcore','challenge')),
 map text not null check(map in ('frontier','crossroads','triad','citadel','labyrinth','siege')),
 difficulty text not null check(difficulty in ('easy','normal','hard','nightmare')),
 abyss_floor smallint not null default 0,waves integer not null check(waves between 1 and 1000000),
 elapsed_ms bigint not null check(elapsed_ms > 0),won boolean not null default false,verified_at timestamptz not null default now(),
 check((mode='abyss' and abyss_floor between 1 and 10) or (mode<>'abyss' and abyss_floor=0))
);
alter table public.aetheris_verified_scores enable row level security;
revoke all on public.aetheris_verified_scores from public,anon,authenticated;
grant select(player_name,engine_version,mode,map,difficulty,abyss_floor,waves,elapsed_ms,won,verified_at) on public.aetheris_verified_scores to anon,authenticated;
grant select,insert,update,delete on public.aetheris_verified_scores to service_role;
create policy aetheris_verified_scores_public_read on public.aetheris_verified_scores for select to anon,authenticated using(true);
create index aetheris_scores_rank_idx on public.aetheris_verified_scores(mode,abyss_floor,waves desc,elapsed_ms asc);
create index aetheris_scores_owner_idx on public.aetheris_verified_scores(user_id);
comment on table public.aetheris_verified_scores is 'Trusted verifier output only. Never accept a client-submitted wave, elapsed time, result, or local save as verification. No public write RPC.';
