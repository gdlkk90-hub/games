# Aetheris cloud runes — phase 1

This SQL is prepared for a dedicated Aetheris Supabase project; it is not deployed yet. Existing game runtime and guest/local inventory are unchanged.

- 11 tower families, 11 named Legendary and 11 named Unique powers; five rarity tiers.
- Probability curve matches V7.4, including B5 Legendary and B7 Unique gates.
- A player can read their own inventory and manage six flexible equipment slots, with at most two Legendary and two Unique.
- Composite foreign keys enforce ownership and rarity; database constraints enforce caps under concurrent updates.
- Inventory writes and reward settlement are restricted to trusted backend roles. Verified run receipts are private and rewards are idempotent.
- `aetheris_drop_odds(depth,floor)` is a public read-only RPC returning five probabilities.
- `aetheris_private.award_runes(run_id)` is deliberately not callable by the browser or exposed as an RPC. Only a trusted verifier may create a receipt. It is not sufficient to trust a locally reported wave number, even with a signed-in account.

## Deployment
1. Choose/create the Aetheris project. Run `rune-foundation.sql` once with the SQL editor/admin role.
2. Run `rune-foundation-checks.sql` and Supabase security advisors.
3. Integrate Supabase Auth and publishable key in the game, then load player-owned inventory and equipment.
4. Build verified run completion and reward service before enabling cloud earning. Keep existing guest/local items separate; do not import browser-editable inventory as trusted cloud loot.
5. Implement salvage with server-authoritative shard accounting when the shard wallet is migrated.

The SQL is a foundation, not yet a complete cloud gameplay integration. Rune values use the current game config; no gameplay balance change is intended.

Runewords: read-only recipe catalogue (12 exact ordered recipes). Runtime derives matching words from the equipped inventory, with no overlapping slot use. Server-side run initialization must derive the same bonuses from verified owned equipment; do not trust a client-supplied bonus object. No separate crafted item is minted.

V7.5: permanent tower skill trees retired. New descents derive permanent bonuses only from equipped runes and Runewords. Local legacy skill purchases are refunded once as shards; existing saved descents retain their frozen loadout so they can finish without a sudden mid-run nerf. No database migration needed for the undeployed rune schema. Shards remain reserved for future rune-related progression.
