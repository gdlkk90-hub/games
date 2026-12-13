alter table public.aetheris_casual_progress drop constraint aetheris_casual_progress_snapshot_check;
alter table public.aetheris_casual_progress add constraint aetheris_casual_progress_snapshot_check check(jsonb_typeof(snapshot)='object' and octet_length(snapshot::text)<=2097152);
comment on table public.aetheris_casual_progress is 'Account-owned per-device casual snapshots, including optional full local progression backup. Not verified. No competitive use.';
