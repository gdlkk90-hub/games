create table public.aetheris_achievement_catalog (
 id text primary key,name text not null,category text not null,description text not null,target integer not null check(target>0)
);
insert into public.aetheris_achievement_catalog values
('first_blood','First Blood','Combat','Defeat 1 enemy.',1),
('slayer','Monster Slayer','Combat','Defeat 10,000 enemies.',10000),
('boss_hunter','Boss Hunter','Combat','Defeat 100 bosses.',100),
('architect','Architect','Construction','Build 1,000 structures.',1000),
('first_victory','First Victory','Combat','Win a campaign.',1),
('eternal_defender','Eternal Defender','Abyss','Clear wave 300 in an Abyss descent.',300),
('dungeon_explorer','Dungeon Explorer','Abyss','Complete 10 rewarded Abyss runs.',10),
('darkness','Into the Darkness','Abyss','Unlock Chaos V.',5),
('unstoppable','Unstoppable','Abyss','Unlock Chaos X.',10),
('relic_hunter','Relic Hunter','Runes','Obtain a Legendary rune.',1),
('chosen','Chosen by the Abyss','Runes','Obtain a Unique rune.',1),
('rune_master','Rune Master','Runes','Upgrade a rune to level 5.',5),
('completionist','Completionist','Runes','Collect all 55 rune types.',55),
('loremaster','Loremaster','Runes','Activate all 12 Runewords across verified runs.',12),
('bronze_start','Trial Initiate','Challenges','Earn your first challenge medal.',1),
('gold_ten','Golden Defender','Challenges','Earn Gold or better in 10 permanent challenges.',10),
('platinum_first','Platinum Vanguard','Challenges','Earn your first Platinum medal.',1),
('challenge_master','Challenge Master','Challenges','Earn Gold or better in all 38 permanent challenges.',38),
('daily_first','Daily Defender','Challenges','Earn a daily challenge medal.',1),
('weekly_first','Weekly Champion','Challenges','Earn a weekly challenge medal.',1);
create table public.aetheris_player_achievements (
 user_id uuid not null references auth.users(id) on delete cascade,
 achievement_id text not null references public.aetheris_achievement_catalog(id),
 progress bigint not null default 0 check(progress>=0),
 unlocked_at timestamptz,
 updated_at timestamptz not null default now(),
 primary key(user_id,achievement_id)
);
create table public.aetheris_challenge_catalog (
 id text primary key,name text not null,category text not null,description text not null,target_waves integer not null check(target_waves>0),rules jsonb not null
);
insert into public.aetheris_challenge_catalog values
('frontier25','Frontier Trial','Combat','One entrance, 25 standard waves.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":100,"waves":25,"category":"Combat","adv":{},"rule":"","name":"Frontier Trial","description":"One entrance, 25 standard waves."}'::jsonb),
('horde25','Horde Defence','Combat','Two fronts, 300% enemies, 75% mob HP and 160% gold.',25,'{"map":"crossroads","difficulty":"normal","enemy":300,"hp":75,"gold":160,"waves":25,"category":"Combat","adv":{},"rule":"","name":"Horde Defence","description":"Two fronts, 300% enemies, 75% mob HP and 160% gold."}'::jsonb),
('citadel50','Citadel Veteran','Combat','Four fronts, 250% mobs and HP. Survive 50 waves.',50,'{"map":"citadel","difficulty":"nightmare","enemy":250,"hp":250,"gold":100,"waves":50,"category":"Combat","adv":{},"rule":"","name":"Citadel Veteran","description":"Four fronts, 250% mobs and HP. Survive 50 waves."}'::jsonb),
('endlesshorde','The Endless Horde','Combat','300% enemy count and 75% mob HP for 50 waves.',50,'{"map":"frontier","difficulty":"normal","enemy":300,"hp":75,"gold":160,"waves":50,"category":"Combat","adv":{},"rule":"","name":"The Endless Horde","description":"300% enemy count and 75% mob HP for 50 waves."}'::jsonb),
('bossrush','Boss Rush','Combat','A boss joins every wave, including the first. Prepare for 25 waves.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":200,"waves":25,"category":"Combat","adv":{"bossEvery":"1","divine":false},"rule":"bossrush","name":"Boss Rush","description":"A boss joins every wave, including the first. Prepare for 25 waves."}'::jsonb),
('fast','Too Fast, Too Furious','Combat','Enemies move at 200% speed.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":100,"waves":25,"category":"Combat","adv":{"mobSpeed":200},"rule":"","name":"Too Fast, Too Furious","description":"Enemies move at 200% speed."}'::jsonb),
('immortal','The Immortal Legion','Combat','300% mob HP and 2% HP regeneration per second.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":300,"gold":160,"waves":25,"category":"Combat","adv":{},"rule":"regen","name":"The Immortal Legion","description":"300% mob HP and 2% HP regeneration per second."}'::jsonb),
('skies','Death from Above','Combat','Non-boss enemies are flying units. Build anti-air defences.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":160,"waves":25,"category":"Combat","adv":{},"rule":"skies","name":"Death from Above","description":"Non-boss enemies are flying units. Build anti-air defences."}'::jsonb),
('onelife','One Life to Live','Strategy','Only one life. Survive all 50 waves.',50,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":100,"waves":50,"category":"Strategy","adv":{"lives":"1"},"rule":"","name":"One Life to Live","description":"Only one life. Survive all 50 waves."}'::jsonb),
('depression','The Great Depression','Strategy','50% starting gold, 60% kill rewards and no passive income.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":100,"waves":25,"category":"Strategy","adv":{"startGold":50,"killGold":60,"incomeGold":0,"economy":false},"rule":"","name":"The Great Depression","description":"50% starting gold, 60% kill rewards and no passive income."}'::jsonb),
('fortress','The Last Fortress','Strategy','Defend the Citadel with at most 20 structures.',25,'{"map":"citadel","difficulty":"normal","enemy":100,"hp":100,"gold":160,"waves":25,"category":"Strategy","adv":{"towerLimit":"20"},"rule":"","name":"The Last Fortress","description":"Defend the Citadel with at most 20 structures."}'::jsonb),
('nochances','No Second Chances','Strategy','No upgrades, selling or undo.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":140,"waves":25,"category":"Strategy","adv":{},"rule":"nochances","name":"No Second Chances","description":"No upgrades, selling or undo."}'::jsonb),
('clock','Against the Clock','Strategy','After you start wave 1, the next wave launches every 30 seconds, even if enemies remain.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":140,"waves":25,"category":"Strategy","adv":{"divine":false},"rule":"clock","name":"Against the Clock","description":"After you start wave 1, the next wave launches every 30 seconds, even if enemies remain."}'::jsonb),
('maze','The Maze Master','Strategy','Up to 8 offensive towers at a time. Walls cost half price.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":100,"waves":25,"category":"Strategy","adv":{"flying":false},"rule":"maze","name":"The Maze Master","description":"Up to 8 offensive towers at a time. Walls cost half price."}'::jsonb),
('finalstand','The Final Stand','Strategy','Build and upgrade before wave 1. No construction, selling or upgrades after that.',25,'{"map":"frontier","difficulty":"normal","enemy":60,"hp":60,"gold":100,"waves":25,"category":"Strategy","adv":{"startGold":500,"divine":false},"rule":"finalstand","name":"The Final Stand","description":"Build and upgrade before wave 1. No construction, selling or upgrades after that."}'::jsonb),
('rapidfire','Machine Gun Madness','Fun','300% attack speed, 60% tower damage, 200% enemies.',25,'{"map":"frontier","difficulty":"normal","enemy":200,"hp":100,"gold":140,"waves":25,"category":"Fun","adv":{"towerSpeed":300,"towerDamage":60},"rule":"","name":"Machine Gun Madness","description":"300% attack speed, 60% tower damage, 200% enemies."}'::jsonb),
('giants','Tiny Army, Giant Problems','Fun','Only 20% enemy count, but 500% mob HP.',25,'{"map":"frontier","difficulty":"normal","enemy":20,"hp":500,"gold":140,"waves":25,"category":"Fun","adv":{},"rule":"","name":"Tiny Army, Giant Problems","description":"Only 20% enemy count, but 500% mob HP."}'::jsonb),
('cannonparty','Cannon Party','Fun','Only cannon offensive towers. No flying enemies. Extra starting gold.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":100,"waves":25,"category":"Fun","adv":{"flying":false,"startGold":200},"rule":"cannononly","name":"Cannon Party","description":"Only cannon offensive towers. No flying enemies. Extra starting gold."}'::jsonb),
('trapfest','Trap Festival','Fun','Only single-use traps for damage. Walls and support allowed. No flying enemies or bosses.',25,'{"map":"frontier","difficulty":"normal","enemy":60,"hp":100,"gold":200,"waves":25,"category":"Fun","adv":{"flying":false,"bosses":false,"buildPrice":40,"waveGold":200},"rule":"traponly","name":"Trap Festival","description":"Only single-use traps for damage. Walls and support allowed. No flying enemies or bosses."}'::jsonb),
('bargain','Black Friday','Fun','All construction and upgrades cost just 20%. 300% enemies attack from all four sides.',25,'{"map":"citadel","difficulty":"normal","enemy":300,"hp":100,"gold":100,"waves":25,"category":"Fun","adv":{"buildPrice":20},"rule":"","name":"Black Friday","description":"All construction and upgrades cost just 20%. 300% enemies attack from all four sides."}'::jsonb),
('longshot','Long Shot','Fun','Double tower range, 60% attack speed and 150% enemy count.',25,'{"map":"frontier","difficulty":"normal","enemy":150,"hp":100,"gold":100,"waves":25,"category":"Fun","adv":{"towerRange":200,"towerSpeed":60},"rule":"","name":"Long Shot","description":"Double tower range, 60% attack speed and 150% enemy count."}'::jsonb),
('power','Unlimited Power','Chaos','500% starting gold, 300% tower damage and 300% enemy count.',25,'{"map":"frontier","difficulty":"normal","enemy":300,"hp":100,"gold":100,"waves":25,"category":"Chaos","adv":{"startGold":500,"towerDamage":300},"rule":"","name":"Unlimited Power","description":"500% starting gold, 300% tower damage and 300% enemy count."}'::jsonb),
('jack','Jack of All Trades','Chaos','One of each structure type, except unlimited walls.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":160,"waves":25,"category":"Chaos","adv":{},"rule":"jack","name":"Jack of All Trades","description":"One of each structure type, except unlimited walls."}'::jsonb),
('fire','Fire Nation','Chaos','Only fire offensive towers and fire traps; walls and support allowed. No flying enemies.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":100,"waves":25,"category":"Chaos","adv":{"flying":false},"rule":"fire","name":"Fire Nation","description":"Only fire offensive towers and fire traps; walls and support allowed. No flying enemies."}'::jsonb),
('iceage','Ice Age','Chaos','Only ice towers and ice traps; walls and support allowed. No flying enemies.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":100,"waves":25,"category":"Chaos","adv":{"flying":false},"rule":"ice","name":"Ice Age","description":"Only ice towers and ice traps; walls and support allowed. No flying enemies."}'::jsonb),
('lottery','Tower Lottery','Chaos','Start with Arrow and Anti-air. A random new offensive tower unlocks after each wave.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":140,"waves":25,"category":"Chaos","adv":{},"rule":"lottery","name":"Tower Lottery","description":"Start with Arrow and Anti-air. A random new offensive tower unlocks after each wave."}'::jsonb),
('chaos','Chaos Theory','Chaos','Every wave has a random modifier, including bosses.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":100,"waves":25,"category":"Chaos","adv":{},"rule":"chaos","name":"Chaos Theory","description":"Every wave has a random modifier, including bosses."}'::jsonb),
('inflation','Inflation','Chaos','Construction and upgrade costs rise by 5% for each launched wave.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":140,"waves":25,"category":"Chaos","adv":{},"rule":"inflation","name":"Inflation","description":"Construction and upgrade costs rise by 5% for each launched wave."}'::jsonb),
('glass','Glass Cannon','Chaos','300% tower damage, but only one life.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":100,"waves":25,"category":"Chaos","adv":{"towerDamage":300,"lives":"1"},"rule":"","name":"Glass Cannon","description":"300% tower damage, but only one life."}'::jsonb),
('millionaire','The Millionaire','Chaos','Finish 50 waves with at least 100,000 gold in the bank.',50,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":200,"waves":50,"category":"Chaos","adv":{"incomeGold":300,"killGold":300,"waveGold":300},"rule":"millionaire","name":"The Millionaire","description":"Finish 50 waves with at least 100,000 gold in the bank."}'::jsonb),
('tiny','Death by a Thousand Cuts','Chaos','20% tower damage but 300% attack speed. Cheap construction, 25 waves.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":160,"waves":25,"category":"Chaos","adv":{"towerDamage":20,"towerSpeed":300,"buildPrice":60},"rule":"","name":"Death by a Thousand Cuts","description":"20% tower damage but 300% attack speed. Cheap construction, 25 waves."}'::jsonb),
('rich','Gold Rush','Chaos','500% starting gold, 300% kill rewards and 300% enemies.',25,'{"map":"frontier","difficulty":"normal","enemy":300,"hp":100,"gold":100,"waves":25,"category":"Chaos","adv":{"startGold":500,"killGold":300},"rule":"","name":"Gold Rush","description":"500% starting gold, 300% kill rewards and 300% enemies."}'::jsonb),
('fog','Blind Defence','Chaos','No wave preview; enemy composition and bosses are randomized.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":100,"waves":25,"category":"Chaos","adv":{"fog":true,"randomMobs":true,"randomBoss":true},"rule":"","name":"Blind Defence","description":"No wave preview; enemy composition and bosses are randomized."}'::jsonb),
('traps','It’s a Trap!','Chaos','Offensive structures must be single-use floor traps. No flying enemies. Double gold.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":200,"waves":25,"category":"Chaos","adv":{"flying":false,"buildPrice":60},"rule":"traps","name":"It’s a Trap!","description":"Offensive structures must be single-use floor traps. No flying enemies. Double gold."}'::jsonb),
('sniper','Across the Map','Chaos','200% tower range but 50% movement speed for enemies.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":100,"waves":25,"category":"Chaos","adv":{"towerRange":200,"mobSpeed":50},"rule":"","name":"Across the Map","description":"200% tower range but 50% movement speed for enemies."}'::jsonb),
('twins','Double Trouble','Chaos','Two bosses on every fifth wave. Double rewards to build your defence.',25,'{"map":"frontier","difficulty":"normal","enemy":100,"hp":100,"gold":200,"waves":25,"category":"Chaos","adv":{},"rule":"twins","name":"Double Trouble","description":"Two bosses on every fifth wave. Double rewards to build your defence."}'::jsonb),
('cheap','Everything Must Go','Chaos','20% building cost, 50% tower range and 300% enemies.',25,'{"map":"frontier","difficulty":"normal","enemy":300,"hp":100,"gold":100,"waves":25,"category":"Chaos","adv":{"buildPrice":20,"towerRange":50},"rule":"","name":"Everything Must Go","description":"20% building cost, 50% tower range and 300% enemies."}'::jsonb),
('panic','Panic at the Citadel','Chaos','Four fronts, 200% enemy speed, 200% enemies and automatic waves every 30 seconds after wave one.',25,'{"map":"citadel","difficulty":"normal","enemy":200,"hp":100,"gold":200,"waves":25,"category":"Chaos","adv":{"mobSpeed":200,"divine":false},"rule":"clock","name":"Panic at the Citadel","description":"Four fronts, 200% enemy speed, 200% enemies and automatic waves every 30 seconds after wave one."}'::jsonb);
create table public.aetheris_challenge_medals (
 user_id uuid not null references auth.users(id) on delete cascade,
 challenge_key text not null,
 challenge_id text not null references public.aetheris_challenge_catalog(id),
 medal smallint not null check(medal between 1 and 4),
 waves integer not null check(waves>0),
 elapsed_ms bigint not null check(elapsed_ms>0),
 run_id uuid not null references public.aetheris_verified_scores(run_id) on delete cascade,
 earned_at timestamptz not null default now(),
 primary key(user_id,challenge_key),
 check(challenge_key=challenge_id or challenge_key ~ '^(daily|weekly)-[0-9]{4}-[0-9]{2}-[0-9]{2}$')
);
alter table public.aetheris_achievement_catalog enable row level security;
alter table public.aetheris_player_achievements enable row level security;
alter table public.aetheris_challenge_catalog enable row level security;
alter table public.aetheris_challenge_medals enable row level security;
revoke all on public.aetheris_achievement_catalog,public.aetheris_player_achievements,public.aetheris_challenge_catalog,public.aetheris_challenge_medals from public,anon,authenticated;
grant select on public.aetheris_achievement_catalog,public.aetheris_challenge_catalog to anon,authenticated,service_role;
grant select on public.aetheris_player_achievements,public.aetheris_challenge_medals to authenticated;
grant select,insert,update,delete on public.aetheris_player_achievements,public.aetheris_challenge_medals to service_role;
create policy aetheris_achievement_catalog_read on public.aetheris_achievement_catalog for select to anon,authenticated using(true);
create policy aetheris_challenge_catalog_read on public.aetheris_challenge_catalog for select to anon,authenticated using(true);
create policy aetheris_achievements_owner on public.aetheris_player_achievements for select to authenticated using((select auth.uid())=user_id);
create policy aetheris_medals_owner on public.aetheris_challenge_medals for select to authenticated using((select auth.uid())=user_id);
-- Match existing game medal thresholds. Read-only pure computation.
create function public.aetheris_medal_rank(p_waves integer,p_target integer,p_won boolean,p_elapsed_ms bigint)
returns smallint language sql immutable security invoker set search_path='' as $medal$
 select (case when p_target is null or p_target<=0 or p_waves is null or p_waves<0 or p_elapsed_ms is null or p_elapsed_ms<=0 then 0
 when p_won and p_waves>=p_target then case when p_elapsed_ms<=1800000 then 4 else 3 end
 when p_waves>=ceil(p_target*0.6) then 2 when p_waves>=ceil(p_target*0.3) then 1 else 0 end)::smallint
$medal$;
revoke all on function public.aetheris_medal_rank(integer,integer,boolean,bigint) from public,anon,authenticated;
grant execute on function public.aetheris_medal_rank(integer,integer,boolean,bigint) to anon,authenticated,service_role;
comment on table public.aetheris_player_achievements is 'Only trusted server-side events may update progress. Never import client claims as verified awards.';
comment on table public.aetheris_challenge_medals is 'Best verified medal per player and challenge instance. 1 Bronze, 2 Silver, 3 Gold, 4 Platinum. Trusted verifier must resolve the rotation, validate the rules, and retain the highest earned medal.';
