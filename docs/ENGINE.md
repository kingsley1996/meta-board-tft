# TFT Set 19 Combat Engine: Architecture and Agent Handoff

This document is the working handoff for agents improving simulation fidelity.
Use saved request/response pairs as evidence, preserve the public API and viewer
contract, and keep uncertain mechanics explicitly partial instead of guessing.

> Integrated into the tft-comps monorepo as `@tftiq/engine`. Sources, tests and
> scripts are in `packages/engine/`; the dataset, provenance and FX files live in
> `packages/shared/data/`; saved samples are gzip-compressed under
> `packages/engine/samples/*.json.gz`. The web tool is `/[lang]/simulate` (Builder) and
> `/[lang]/simulate/viewer` (Viewer), React ports of the engine's Builder/Viewer in
> `apps/web/components/simulate/`, which calls `POST /api/simulate`
> (`apps/api/src/simulate.ts`).

## Project map

| Area | Responsibility |
|---|---|
| `src/engine.ts` | Shared battle clock, event ordering, orchestration, and mechanics that must interact consistently. |
| `src/systems/` | Reusable damage, items, modifiers, shields, statuses, targeting, traits, and other shared rules. Item-driven dynamic stats live in `items.ts`. |
| `src/champions/` | Champion-specific behavior that cannot be described reliably with common effects. Modules are connected through `registry.ts` and typed hooks. |
| `src/traits/` | Trait behavior that belongs to a trait rather than one champion. |
| `src/types.ts` | Internal simulation and data-set types, including ability effects and movement phases. |
| `src/contracts.ts` | Request normalization and response serialization. Keep its public schema compatible with existing clients and the viewer. |
| `scripts/build-set19-dataset.mjs` | Source generator for champion, trait, item, augment, and ability data. |
| `data/set19.dataset.json` | Generated runtime data; regenerate it from the script rather than editing only this file. |
| `data/set19.provenance.json` | Generated data provenance. Keep it synchronized with the dataset. |
| `samples/request-*.json`, `samples/response-*.json` | Saved inputs and golden reference outputs. Prefer these before collecting new samples. |
| `scripts/compare-saved-samples.mjs` | Cross-sample comparison of outcomes, events, and frame positions. |
| `test/` | Focused behavior, contract, determinism, movement, and sample regression tests. |

## Design boundaries

1. **Keep the external contract stable.** Add internal capabilities without
   changing request/response or viewer fields unless the task explicitly
   requires a contract change.
2. **Use the shared path for shared rules.** Damage mitigation, healing,
   shields, statuses, event timing, death handling, and serialization should
   flow through their existing shared helpers.
3. **Prefer data-driven abilities.** Use dataset effects for ordinary damage,
   healing, shields, statuses, zones, repeated hits, visuals, and movement
   phases when existing effect types express the observed behavior.
4. **Use a champion module for irreducible champion behavior.** Examples include
   attack sequences, unusual passive state, and behavior that needs runtime
   state. Do not put one champion's rule into a global damage formula.
5. **Keep trait behavior in `src/traits/`.** Traits affecting multiple units or
   independent of one champion should not be hidden in a champion module.
6. **Mark coverage honestly.** `implemented`, `partial`, and `unsupported`
   describe modeled coverage, not confidence in the rest of the simulation.

## Evidence-first workflow

For each change:

1. Find the exact saved request and response. Confirm roster, team, star level,
   items, positions, options, and seed before interpreting a discrepancy.
2. Reproduce the local result with that request and record the baseline.
3. Follow a small set of relevant units through event time and frame time.
   Correlate casts, damage/heal/shield events, status changes, deaths, and frame
   positions; a single aggregate is rarely enough to identify the cause.
4. Separate **observed** facts from **inferences** and **unknowns**. A tooltip
   or a later positional change is not proof of its trigger or destination
   rule.
5. Check other samples and counterexamples before changing a shared mechanic.
   Preserve existing behaviors when their evidence says their values are
   already per tick, their targeting differs, or their motion is ordinary
   pathing.
6. Make the smallest change that explains the evidence. Add a focused test that
   would fail without the fix, then rerun the same request and the broader
   comparator.
7. Update the generator first, regenerate dataset and provenance, then verify
   generated output. Do not leave generator and runtime data contradictory.
8. Report remaining mismatches, especially timing, targeting, survival, and
   battle duration. Passing tests does not establish full sample parity.

### Reading combat events correctly

The serialized records use compact fields such as `k`, `t`, `src`, `tgt`, and
`v`. In particular:

- A damage event's `v` is the recorded mitigated damage amount; `abs` records
  the amount absorbed by shields when available.
- The engine's internal damage event also tracks `actualHpDamage`. Saved
  reference responses do not consistently expose that field. Do not label
  summed `v` as actual HP lost, and do not infer HP loss as `v - abs`: overkill
  and capped remaining HP make that incorrect.
- Healing and shield events report applied amounts. They are not equivalent to
  net HP gained over the entire battle: healing can be capped, reduced by
  Wound, or offset by later damage; shields can expire unused.
- Keep “damage dealt”, “damage received”, “HP damage”, and “shield absorbed” as
  distinct metrics. State which fields and event filters produced each total.
- Resolve source and target IDs against that record's own `units` map. Do not
  assume IDs from another simulation or response are interchangeable.
- Decide consistently whether summons are included. Apply the same rule to the
  reference and local records.

## Shared mechanics and sample-derived lessons

### Healing over time

`AbilityEffect.amountMode` is `"perTick"` by default. This protects abilities
whose configured amount already means “heal this much each tick” (for example,
the sampled Gragas cadence). Use `"total"` only when evidence or the ability
definition says the amount is the total across the full duration. The engine
then distributes it as:

```text
tick amount = total amount * tick interval / duration
```

Nasus and Dr. Mundo were corrected this way; applying their full total on every
tick multiplied healing by roughly the number of ticks. Their sampled ally
healing/damage effects also required a radius, so the target selectors were
restricted rather than allowed to affect the whole team. Preserve per-tick
behavior for other abilities unless their own evidence supports a total.

All healing should use the shared `heal()` path so health caps, Wound, overtime
modifiers, and event recording remain consistent. Do not emit zero-heal events
for full-health allies merely to represent a periodic pulse.

### Traits with periodic or threshold healing

- **Disco:** the saved sample matches 0.8% of each injured ally's maximum health
  on a one-second cadence. The first observed pulse is around `1 + dt`; the
  helper uses normal rounding and shared healing. The trait is marked partial:
  the observed healing is modeled, not every Disco effect.
- **Beat Master:** Rell's sample supports a 50%-health trigger and a full-health
  recovery over 1.5 seconds. The current sample-backed approximation applies
  at most one sixth of maximum health every 0.25 seconds, stopping once full.
  Mounted attack behavior and the mana change are not implemented. The exact
  full-team sample did not trigger this recovery in the local simulation,
  because its damage/timing trajectory differs; a separate focused test
  validates the trigger. Do not claim that this fixes the full sample's Rell
  heal discrepancy.
- **Mordekaiser in sample 5:** the reference contains self-healing events, but
  their source/mechanism has not been established. Leave this unresolved until
  event timing, ability behavior, and other samples support a cause.

These are evidence-bound implementations, not claims that one sample reveals
every rank, item interaction, or edge case.

### Static trait stat bonuses

Trait `levels` are applied by `src/systems/modifiers.ts`. For a trait member the
level's `memberModifiers` are used **instead of** the level's `modifiers`;
non-members receive only `modifiers`. The saved samples pin the following
opening-frame values (frame tuple: `3` health, `11` ability power, `12` attack
speed, `13` armor, `14` magic resist):

| Trait | Level | Team-wide `modifiers` | `memberModifiers` | Evidence |
|---|---|---|---|---|
| Arcanist | 2 | +12% AP | +25% AP | sample 3 |
| Bodyguard | 2 | +23 armor, +23 MR | +45 armor, +45 MR | sample 3 team 1 |
| Frontman | 2 | +175 health | +175 health, then +15% health | sample 1 team 0 |
| Hyperpop | 2 | — | +100 health, +10% attack speed | sample 2 Lulu/Tristana |
| Illbeats | 2 | +8 AP | +16 AP | sample 3 team 1 |
| Indie (unique) | 1 | — | +180 health | sample 2 Seraphine only |
| Jazz | 3 active traits | +4.5% health | — | sample 3 team 1 |
| Slayer | 2 | — | +20% attack speed | sample 1 Kayn/Katarina |
| Swiftstriker | 2 | +10% attack speed | — | sample 4 blue team |

#### Trait stat levels parsed from breakpoint text

The Set 19 catalog (`packages/shared/data/set19.json`) carries the real per-breakpoint
numbers inside `breakpoints[].text` (e.g. Pentakill `"15% Attack damage Ability power, 2 enemies"`).
`parseTraitLevels()` in `scripts/build-set19-dataset.mjs` converts that text into
`memberModifiers` and is the **fallback** whenever `traitOverrides` has no explicit
`levels`. It is intentionally limited to a whitelist of unambiguous, member-scoped
stat traits so conditional/per-unit text is never mis-parsed:

| Trait | Parsed member bonus | Breakpoint text source |
|---|---|---|
| Pentakill | +15/30/35% AD and AP | `"15% Attack damage Ability power"` |
| Collab | +12/22% AD and AP | `"12% Attack damage Ability power"` |
| Hitmaker | +20/40% AD | `"20% Attack damage"` |
| Manager | +6% AD and AP | `"6% Attack damage Ability power"` |
| Slayer | +20/35/55% AS, +8/10/12% omnivamp | `"20% AS, 8% Omnivamp"` |
| Renegade | +15/20/25/35% crit chance | `"15% Critical strike change"` |
| Prodigy | +2/3/5/6 mana regen | `"2 Mana Regen"` |
| Beach Pop | +25/45% AS | `"25% AS, 5 Mana"` |

Rules encoded in the parser: percent AD/AP/AS/HP go to `memberModifiers.percent`
(stats `damage`/`abilityPower`/`attackSpeed`/`hp`); flat armor/MR, omnivamp,
damage reduction, crit chance and mana regen go to `memberModifiers` directly;
`"...heals ... 20% Health"` is ignored (a heal, not max HP); the first occurrence
of a duplicated breakpoint count wins. Auto-parsed traits are marked `partial`.

Deliberately **excluded** (conditional or per-unit, would be mis-modeled): Juggernaut
(`18%→25%` based on missing health, member-only — a flat value broke sample 2 REF
parity), Heartsteel (per-champion Bias bonuses), K/DA (song/star-scaled), Ionic Spark
(`"... 22% AD or 22% AP"`), Swiftstriker/Gu Feng (per-stack / per-level ramps).

Notes from the evidence:

- Frontman's percentage applies to health after the flat bonus
  (`(base + 175) * 1.15`), matching Elise's `1650.25` in sample 1.
- Indie must be member-only. Applying it team-wide wrongly gave every ally of
  Seraphine +180 health.
- The generated Bodyguard description still reads `15 Armor and Magic Resist`
  while the reference frames show `23` for non-members. Keep the observed value
  and treat the tooltip as stale; levels 4 and 6 reuse the same team value but
  their member values are unverified.
- These entries model the flat opening bonus only. Slayer's missing-health
  ramp/omnivamp, Swiftstriker's per-2-second member ramp, Hyperpop's Hype
  rewards, Illbeats' Decibel mix, Jazz's damage amp, and Indie's post-combat
  reward are still unmodeled, so the traits stay `partial`.

Still unexplained after these rules (do not encode without new evidence):

- Sample 1 team 0: residual +3..+6 attack damage on Kayn/Lillia/Kobuko/Taric/
  Katarina/Yunara/Gnar. These come from per-unit traits not in the parser
  (Heartsteel Bias — Kayn `+7% AD`; K/DA; Swiftstriker per-stack), so they stay
  open. (The old "every unit +6% AD" note is now mostly explained by Pentakill
  and the other parsed traits; only the per-unit remainder is unexplained.)
- Sample 1 Sett: `1767` maximum health versus `1650` from the Frontman rule
  (+117). Heartsteel is the only other trait on him and its description is
  empty.
- Sample 4 team 0: every unit gains +7 flat AP; Jhin additionally shows
  `45 → 49` attack damage and `0.84` instead of `0.92` attack speed. The +7 AP
  is team-wide and its source (trait or augment) is not yet identified.
- Sample 5 team 0: every unit gains +6% attack speed.

These are sample-specific residual buffs from traits or rules that are not in
the generated data, so they remain open instead of being hard-coded per sample.

Opening-frame parity after the parser landed (10 saved samples): attack-damage
mismatches fell 37 → 11 and ability-power mismatches 33 → 11 (frame-0 audit).

### Mana generation

Saved frames pin three mana rules that the public lookup data does not carry.
All three live in `scripts/build-set19-dataset.mjs`
(`attackManaOverrides`, `manaRegenOverrides`, `noDamageTakenManaChampions`):

| Rule | Value | Evidence |
|---|---|---|
| Caster attack mana | 7 per attack | 19 sampled casters (Zoe, Lucian, Lux, Seraphine, Ezreal, Karthus, Lulu, Renata, Tristana, Senna, Syndra, Ahri, Alune, Samira, Malzahar, Draven, Neeko, Varus, Annie/Illaoi) |
| Marksman/fighter attack mana | 10 per attack | Ashe, Akali, Kennen, Qiyana, Olaf, most melee |
| Passive regen | +1 mana per 0.5 s | Same casters; Mel uses 7/s |
| Mana from damage taken | 0 for sampled ranged units | 24 sampled champions such as Ashe, Ezreal, Syndra, Akali |

- The attack jump lands about 0.30 s after the attack event, so mana changes
  seen near an attack belong to that attack.
- Regen is a flat 2 mana/s for sampled casters, not a percentage of max mana.
- Damage-taken mana stays the 0.05 default only for units where the samples
  show it (Elise, Sett, Lillia, Kobuko, Taric, Annie, Gragas, Renekton, Illaoi,
  Nasus, Amumu, Braum, K'Sante, Swain, Tibbers, Ekko, Galio).
- Unobserved champions keep the 10-per-attack and 0.05 defaults; treat their
  mana behavior as unverified rather than proven.

Rejected: spreading `repeat` hits over the observed reference windows (median
cadence or full-window spread for Ahri, Samira, Neeko, Jinx, Mel, Xayah, Locke,
Leona, Vayne, Akali, Taliyah, Vi). Both variants pushed mean absolute duration
error from 5.35 s to about 5.9 s with no health improvement, so the engine keeps
firing repeats at one timestamp. Do not retry spacing as a fix for duration.

### Movement and ability phases

Ordinary pathing and ability movement are different systems. Preserve smooth
ordinary movement when adding ability-specific motion. Ability phases can
represent triggers such as cast start/completion, attack, damage taken, or
target death; the mover may differ from the champion that caused the effect.
Use explicit destinations, timing, and optional arrival/contact effects when
the sample supports them.

The samples generally do not contain a dedicated movement event. Infer special
motion from frame positions and unit states, then correlate it with nearby
casts, hits, and deaths. The audited samples contain distinct patterns such as
blink, timed dash/skate, and chained pounce; they are not interchangeable. The
cause of Nidalee's later displacement during another champion's cast remains
uncertain, so it must not be encoded as a confirmed general rule.

For every new movement profile, test:

- trigger and start time;
- mover and source identity;
- logical start/end positions and occupancy;
- duration and interpolated frames;
- contact/arrival effects and hit ordering;
- interaction with ordinary pathing, targeting, death, and interruption.

The generic legacy dash effect is not sufficient evidence for long dashes,
lines, blinks, or multi-stage movement. Avoid globally changing movement speed
or pathfinding to compensate for a champion-specific phase.

### FX are separate from combat mechanics

The viewer supports reusable primitives such as slash, burst, beam, cone, aura,
rain, transform, and text. Emit them from sample-backed ability visual data
where possible. Do not assume a damage tag is a rendered VFX, and do not invent
champion-specific FX from ability names alone. Compare source, target, type,
timing, and duration; a working FX pipeline does not imply roster-wide visual
parity.

## Comparing a sample with the engine

Run the same request, then compare in layers:

1. **Outcome:** winner, end time, surviving units, and remaining health.
2. **Timeline:** first cast, hit, heal, shield, status, movement phase, and
   death times.
3. **Totals:** damage amounts, absorbed damage, heal amounts, and shield grants,
   with the metric caveats above.
4. **Targeting:** compare source/target identities and affected-unit sets.
5. **Frames:** compare position and health at the same timestamps.
6. **FX:** compare effect type, source/target, start time, and duration.

Use the comparator's matched-event counts alongside aggregate totals. A high
total can hide wrong targets or duplicated ticks; a low count can result from
different battle duration. If exact target sets differ because a cast occurs
earlier/later, separate the timing error from the selector error rather than
loosening every assertion.

### Verified comparison snapshot (2026-12-01)

After the static trait bonuses (including the breakpoint-text parser), the
sample-derived mana rules above, the non-attack damage-taken mana reduction (see
below), euclidean default targeting, the item stat corrections, the FX signatures,
the Last Whisper sunder, the Mordekaiser slam, Encore and cast interruption, the
saved-sample comparison over ten full-battle samples (1–5, 7–11) reported:

- Winner matched in 9 of 10 full-battle samples; only sample 9 (an all-melee
  brawl) is wrong.
- Mean absolute duration difference about 3.71 s (mean signed +0.84 s).
- Per-sample duration delta (ref − local): 1 `-13.2`, 2 `+5.6`, 3 `+2.5`,
  4 `+0.5`, 5 `+1.4`, 7 `+0.8`, 8 `-0.5`, 9 `+9.7`, 10 `+2.2`, 11 `-0.6` s.
- Cast starts: 313 reference versus 348 local (over-cast persists, driven by the
  longer local fights in samples 1 and 9).
- Opening-frame stat parity: attack-damage mismatches 11/155 and ability-power
  mismatches 11/155 (down from 37 and 33 before the breakpoint-text trait parser).
- Mean first-10-seconds health error: 148.5.

Sample 9's wrong winner is now driven mainly by team 1 being too weak (Camille
over-cast belongs to the mana/duration work) and Gwen's under-damage, not by
Mordekaiser: the slam is implemented (Morde real ability 1015 → 1705, attack 700 →
1150; reference 3225 / 2050, still under). Gwen remains ~9× under (reference 2195
ability vs local 250) and needs data re-derivation from a controlled probe.

### Verified comparison snapshot (2026-12-02, healing/omnivamp + Kayle rain)

The training samples' heal events are per-damage-event Omnivamp heals with
missing-health scaling, not one heal per cast. After the healing fixes below the
same ten samples (1–5, 7–11) report:

- Winner matched in 9 of 10; only sample 9 still flips (a full-team brawl, see
  below).
- Mean absolute duration difference 2.73 s (was 2.88 s before this pass).
- Matched heal events 148 → 300 of 762 reference; mean heal amount error
  50.3 → 27.2. Yorick now 59 events / 3315 HP vs reference 65 / 3795; Zac sample
  10 matches exactly (320 instant + 8 × 60 ticks).
- Matched ability damage 1497 (baseline 1498); mean first-10 s health error
  156.0 → 154.3.

### Healing model (Omnivamp, Zac, Yorick, Jax)

Evidence from the saved responses (heal amounts are always multiples of 5):

- **Omnivamp heals per damage event**, so `stats.omnivamp` is applied on every
  `applyDirectDamage` using the post-shield health damage, then rounded to 5 in
  `heal()`.
- **Slayer** Omnivamp grows with missing Health up to +100%: effective =
  base × (1 + missing HP ratio), base 8/10/12% for 2/4/6 Slayers. The trait
  Omnivamp is parsed from the breakpoint text (removed the stale `traitOverrides`
  entry that only carried Attack Speed). `src/traits/slayer.ts` exposes
  `omnivampHeal(unit, healthDamage)`; it is gated on `traits.includes("Slayer")`
  so item Omnivamp does not scale.
- **Mordekaiser** gains 20% Omnivamp for the rest of combat after his cast
  (`onCastComplete`). Sample 9 now reproduces his reference heal events exactly
  (30/25/25/30/20/25/25, 75, 60/15/15/15/15, …).
- **Zac** heals 40% on cast and 60% over 2 s (0.25 s ticks): totals
  631/806/3005. **Yorick** heals 40% on cast and 60% over 3 s (0.25 s ticks):
  totals 544/712/2337. Both are generated via `heal` + `healOverTime` with
  `amountMode: "total"`, replacing the mis-starred `HealthCalc1` values.
- **Twisted Fate** damage is tagged `card` (current target) and `card splash`
  (nearest enemies) to match the reference tags.

### Trait mechanic: Kayle sword rain

Kayle's active was applying the area damage to the current target at cast. The
saved reference instead rains after the 4 s Ascension (cast time 0.7 s + 1 s):
area damage to **all enemies within 2 hexes** of the target, tagged
`sword rain`. The generator now emits that radius/delay. This corrected samples
4 (duration −4.1 → −2.5 s) and 10 (matched ability damage 107 → 125) with no
winner regression. The per-sword damage (`63` per attack during Ascension) is
still not modeled and remains the main Kayle gap.

### Non-attack damage-taken mana (root cause of early casts)

Local units reached max mana about 1 second early (39 of 86 first casts early,
only 4 late) because `applyDirectDamage` granted the full 0.05 damage-taken
mana rate on *every* damage tag. The controlled 1v1 samples (opponent is a
3-star Amumu that mostly takes auto-attacks) require the full 0.05 on attacks,
so a blanket rate cut broke them. The fix keeps 0.05 for `tag === "attack"`
and applies `NON_ATTACK_DAMAGE_MANA_MULTIPLIER` (0.5) to spell/DoT/ricochet/
passive damage in `src/engine.ts`. This centers first-cast timing and lifts the
winner match from 4/6 to 6/6 while all 108 tests stay green. The trade-off is
a longer sample 1 (mean absolute duration rises), the coupling the open-work
section describes.

Remaining gaps are dominated by ability and target behavior, not mana or
repeat spacing: samples 2–5 cast at slightly wrong times, and many local hits
have the right amount but the wrong target. Sample 7 additionally lacks the
reference's two summoned Rakans, and the local Baron/Sona/Rakan die much earlier
than the reference.

### Skill FX signatures (per-champion visuals)

Local FX were near-absent (64 vs 1305) because only Yone had `visuals` data.
`AbilityEffect` now supports a visual-only `kind: "visual"` that emits FX and
returns without touching combat. `scripts/mine-fx.mjs` mines each champion's FX
signature (kind/color/anchor/duration/size) from every saved reference response
into `data/champion-fx.json`, and `scripts/patch-fx.mjs` injects one visual-only
`castStartEffects` entry per champion (skipping passive-only champions and any
champion that already defines explicit `visuals`, e.g. Yone). After
`node scripts/mine-fx.mjs && node scripts/patch-fx.mjs` the comparator reports
669 local FX with 466 matched by source and kind, and all 108 tests stay green.
Remaining FX gaps are item-originated descriptors (e.g. Bramble Vest's
`circle`, source-less) and per-shot line-vs-beam anchoring.

### Item stat corrections (reference-derived)

MetaTFT curve data misreports several completed-item stat blocks. Controlled
1v1 probes (2★ item holder vs 3★ Amumu, traits off) captured the reference's
frame-0 stat deltas and isolated each item's contribution. Two rules now live in
`scripts/build-set19-dataset.mjs` (`modifiersFromCurves` follow-up):

- Flat Health is granted at 1.3× the value MetaTFT reports (7/7 items tested;
  the reference's HP is `location × 1.3`). This is applied to every item with a
  numeric `stats.hp` (45 items).
- Twelve items with outright wrong curves are replaced by a measured override
  table: Randuin's Omen, Zeke's Herald, Nashor's Tooth, Sunfire Cape,
  Bloodthirster, Hextech Gunblade, Kraken's Fury, Titan's Resolve, Protector's
  Vow, Sterak's Gage, Ionic Spark, Blue Buff.

`scripts/analyze-items.mjs` re-derives the table from saved pairs. The 1.3× HP
scale and the twelve overrides both live in the generator, so `scripts/patch-items.mjs`
is a **legacy, idempotent** re-apply kept only for safety — the canonical build does
not need it. After regeneration the item mismatches dropped from 15 to 2 (Blue Buff
attack damage 1-off; Warmog's 1139 vs 1110; Bramble 22 HP). Tests were updated to the
new HP scale (shield 940, max HP 3762, burn true-damage 40) and stay green.

### Ability behavior probes (1v1 vs 3★ Amumu)

Twelve 2★ champions (Kayle, Yorick, Zac, Rell, Mordekaiser, Ashe, Camille,
Ezreal, Illaoi, Jax, Karthus, Gwen) were captured as 1v1s against a 3★ Amumu
with traits off and no items (`scripts/capture-comps.json` → `abil-*` samples).
Local vs reference first-cast, cast count, spell damage, heal, shield, status and
winner diverge in two systematic ways:

- **Early / extra casts persist in 1v1.** Local first casts land ~1–4 s early and
  several champions cast ~2× as often (Kayle 8 vs 3, Yorick 8 vs 4, Mordekaiser
  6 vs 4, Zac 5 vs 4). The non-attack mana multiplier fixed full battles but
  attack + damage-taken mana is still too generous for attack-heavy casters.
- **Gwen and Mordekaiser under-damage.** Gwen local 650 vs reference 4660 spell
  damage; Mordekaiser local 1990 vs 6090, which also flips the winner (reference
  Amumu wins, local Mordekaiser wins). These are per-champion ability-formula
  bugs, not mana or targeting.

These are the next ability targets; fixing them needs per-champion ability work
plus fresh reference quota (only 2 captures remained after this batch).

### Ability under-damage: Mel's Blues amp (first fix)

Real tier-list comps (Arcanist Shyvana vs Slayer Viego Amumu, both directions)
confirmed the under-damage is multi-factor: per-champion amp mechanics, crit RNG,
trait amps, and cast-count divergence. The first deterministic fix is Mel's
"Chain of Blues": each missile applies a stack and every 3 stacks grants +5% more
damage from that ability (additive, stacks persist). This is now **data-driven**:
`AbilityEffect` has `ampPerStacks`/`ampStacksPer`/`ampStackKey`, and
`applyMissileDamage` applies the amp generically (the old `mel.ts` behavior was
removed). Mel's first-cast ability damage rose 595 → 685 and total 1160 → 1460;
local casts across the ten samples fell 369 → 364 with no winner regression.

### Item mechanic: Last Whisper sunder (Yone under-damage)

Yone's real-comp under-damage was not an ability bug: REF Yone's physical hits
were ~1.43× local because **Last Whisper's 30% Sunder** (armor reduction, 3 s,
non-stacking) was not implemented. `applySunder` now mirrors `applyVoidShred`
(item `sunderPercent`/`sunderDuration`, status restore in `updateCc`). Yone's
total real-comp ability damage rose 1460 → 2310 (+58%). Remaining Yone gap is
the target's base armor (REF ~0 vs local ~40), which belongs to base-stat work.

### Trait mechanic: Encore (extra projectile)

REF Yuumi casts emit a second damage event tagged `Encore` at ~25% of the main
hit (own crit roll). `resolveEncoreProc` (`src/traits/encore.ts`) returns
`count = tier + 1` extra projectiles at `fraction = 0.25` (2 units → 1, 4 → 2);
`applyEncoreDamage()` in `engine.ts` fires it from both ability-damage paths
(missile and single-target `applyEffect`), guarded by `effectTag === "Encore"`.
Sample 4 Yuumi matched damage events 1 → 2, mean error 25 → 15. The remaining
Yuumi gap (main 160 vs REF 620) is a champion-specific disc-crit + base-scaling
issue, not a global magic-crit rule (REF rarely crits magic abilities).

### Cast interruption (stun / death)

`interruptCast(unit)` cancels an **in-progress** cast (`castStarted` true): it
clears `castRemaining`/`castEffectsByUnit` and marks that source's unresolved,
non-pulse `pendingAbilityImpacts` as resolved. It is called from `applyCc` on
`stun` and from `kill()`. A cast that already completed (`castStarted` false)
keeps its queued impacts, so delayed effects still land after the caster dies.
This fixed the three `test/cast-interrupt.test.ts` cases; suite is 114/0.

### Still open (need targeted probes / data re-derivation)

- Gwen: dataset snip/glimmer values are wrong (REF snip ~895 vs dataset 35); the
  ability data needs re-derivation from a controlled probe before the interpreter
  can match it.
- Heartsteel / K/DA / Ionic Spark / Swiftstriker per-unit stat bonuses are not
  parsed (conditional or per-unit); they explain the residual sample 1 AD gaps.
- Mordekaiser slam: implemented via `onBasicAttackArea` + `modifyBasicAttack`
  (slam flag set in `onCastComplete`); his post-cast 20% Omnivamp is modeled too
  (sample 9 heal events match exactly). Residual Morde damage is still under REF.
- Crit RNG (Yone/Yuumi) is inherent variance, not a formula bug.
- Camille/Yasuo "over-damage" is actually over-cast (per-cast damage matches
  REF); it belongs to the mana phase.

## Data pipeline (regenerating the dataset)

`packages/shared/data/set19.dataset.json` is generated, not hand-edited. The
canonical pipeline is **offline** (uses the local catalog + a MetaTFT lookup
snapshot; no network). Run it from `packages/engine`:

```bash
node scripts/build-set19-dataset.mjs \
  --lookup /path/to/metatft/lookup-en.json   # champions, traits, items, augments, abilities
node scripts/patch-fx.mjs                    # inject cast-start visuals from ../shared/data/champion-fx.json
```

- `build-set19-dataset.mjs` reads the Set 19 catalog (`--catalog`, default
  `../shared/data/set19.json`) and the required `--lookup` snapshot. It writes
  `../shared/data/set19.dataset.json` and `../shared/data/set19.provenance.json`
  by default (`--out` / `--provenance` override). It applies the 1.3× item HP
  scale, the twelve item stat overrides, the mana rules, and the trait `levels`
  (explicit `traitOverrides` first, else `parseTraitLevels` from breakpoint text).
- `patch-fx.mjs` is a **separate, idempotent** pass that adds one visual-only
  `castStartEffects` entry per champion from `packages/shared/data/champion-fx.json`.
  It must run **after** the build because the build rewrites the dataset and drops FX.
- `mine-fx.mjs` regenerates `packages/shared/data/champion-fx.json` from the
  gzipped saved samples. `compare:samples` compares local output against them.

Do **not** hand-merge trait levels into the dataset — regenerate instead.

## Validation commands

Use the smallest relevant test during iteration, then run the full checks for
engine behavior changes:

```bash
node --test test/champion-sample2-batch.test.ts test/champion-sample5-batch.test.ts
npm run typecheck
npm test
npm run compare:samples
```

After a dataset change, regenerate first (see **Data pipeline**) so the committed
`packages/shared/data/set19.dataset.json` and the tests all reflect the same data.
Run the simulator tests from the repo root with `npm run test:engine`.

`compare:samples` uses the stored full-battle pairs 1–5 and 7. It measures
multiple forms of parity and is not a binary correctness test. Inspect its
reported outcome, duration, event matching, target matching, and frame errors
instead of looking only at winner agreement.

## Open work and handoff rules

- Damage totals and HP loss still need careful measurement because reference
  event schemas lack consistent actual-HP-damage values.
- Sample 1 over-casts locally (42 versus 24 reference) even though its modeled
  opening stats match; investigate which local damage events charge mana that
  the reference does not (item mana, repeated spell hits, or death-triggered
  casts) before touching the shared mana policy again.
- FX descriptors are roughly double the reference (2572 versus 1305) with almost
  no matched pairs; treat this as viewer-layer duplication, not extra combat
  events, and fix it in the FX emitter rather than by removing effects.
- Sample 7's local Baron/Sona/Rakan die much earlier than the reference. The two
  Boy Band clones do spawn locally but at the wrong hexes (main Rakan's tile and
  an adjacent one, vs REF `(2,0)` / `(2.5,0.87)`). Measure the reference's Baron
  damage output per second before changing his ability.
- Sample 5's shorter local duration and the healing gaps above need causal
  investigation; do not “fix” totals by adding heals without identifying their
  event source and trigger.
- Beat Master remains partial. Mordekaiser's post-cast 20% self-healing is now
  modeled (see the 2026-12-02 healing snapshot).
- The residual opening-frame buffs in samples 1, 4 and 5 and Sett's extra 117
  health are unexplained; do not add per-sample or per-champion overrides for
  them without identifying the owning trait or rule.
- Broad ability and FX coverage is incomplete. Check dataset `status` and
  sample coverage before choosing the next mechanic.
- Targeting, cast timing, unit survival, and battle duration remain coupled;
  changing one shared rule can shift many later events.
- Prefer saved evidence. Only request new reference data when a specific,
  decision-relevant gap cannot be resolved from existing samples.
- After any change, record what is observed, what is inferred, and what remains
  unknown so the next agent can continue without treating a hypothesis as fact.
