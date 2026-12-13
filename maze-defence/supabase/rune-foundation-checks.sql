-- Run AFTER installing rune-foundation.sql, as database administrator.
-- Read-only assertions; no player data created.
do $$
declare f integer; d integer; a numeric[];
begin
 if (select count(*) from public.aetheris_rune_catalog)<>11 then raise exception 'Missing family'; end if;
 if (select count(distinct legendary_affix) from public.aetheris_rune_catalog)<>11 or (select count(distinct unique_affix) from public.aetheris_rune_catalog)<>11 then raise exception 'Missing signature powers'; end if;
 if (select count(*) from public.aetheris_runewords)<>12 then raise exception 'Missing runewords'; end if;
 for f in 1..10 loop for d in 0..500 loop
  a:=public.aetheris_drop_odds(d,f);
  if abs((select sum(w) from unnest(a) w)-100)>0.000001 or (select min(w) from unnest(a) w)<0 then raise exception 'Invalid probabilities';end if;
  if f<5 and a[4]<>0 or f<7 and a[5]<>0 then raise exception 'Rarity gate failed';end if;
 end loop;end loop;
 if has_table_privilege('authenticated','public.aetheris_rune_inventory','INSERT') then raise exception 'Client inventory minting enabled';end if;
 if has_function_privilege('authenticated','aetheris_private.award_runes(uuid)','EXECUTE') then raise exception 'Client reward minting enabled';end if;
 if has_function_privilege('anon','aetheris_private.award_runes(uuid)','EXECUTE') then raise exception 'Anonymous reward minting enabled';end if;
end $$;
select 'Rune catalogue, rarity gates and mint permissions passed' as result;
