# Authoring Spec — Model Evals, A Field Guide to How Models Are Measured

How this site is written and built, so new eval cards and edits stay consistent. Not published (`_config.yml` excludes it).

## Audience and promise

- Readers: ML engineers, researchers and decision-makers who read model cards and leaderboards and want to know what
  the numbers actually measure, how they are produced, and which ones to trust.
- The guide covers five dimensions (`_data/dims.yml`): **I · LLM evals** (pre-, mid- and post-training),
  **II · multimodal evals** (the fork from the text stream: images, documents and screens, video, audio, generation,
  robots), **III · agent evals**, **IV · agent swarm evals**, and **V · superpowers** (the same evals regrouped by
  ability). Every eval belongs to one dimension through its family. The multimodal page also separates the three
  clocks an eval is read on: training (checkpoints), test time (the finished model at a stated budget) and
  deployment (latency, cost, votes). It tracks every eval that has been part of the
  Artificial Analysis Intelligence Index, plus the standard suites quoted at launches.
- Plain, direct prose. Numbers over adjectives. Every number has a date and a source; vendor numbers are marked
  as reported.

## Structure

1. **Start here**: The Big Picture (phases of a model's life and how grading changes), the Periodic Table (every eval
   on one page), Anatomy of an Eval (the pipeline, graders and metrics), the AA Intelligence Index.
2. **Dimension pages**: each opens its stages into the kinds of training or tasks inside them, pairs each with the
   evals that check it, and ends with an evals × phases matrix (`stage_matrix.html dim="…"`).
3. **Eval cards** (`evals/<slug>.html`), generated from `_data/evals/<slug>.yml`, in navigation groups by stage
   and family.
4. **Instruments**: Glossary, then Sources & Further Reading (always last).

## The eval card

Every card has the same sections, in this order (rendered by `_includes/eval_top.html` and `eval_end.html`):
links → facts and lifecycle ribbon → overview (why it matters, in/out of scope) → know these first → the dataset
(stats and composition chart) → samples → how it is run (pipeline, settings, command) → the formula → metrics →
pass/fail gate (ruler chart and marks) → leaderboard by size (frontier, large, medium, small; chart) → deep dive
(optional, from the stub page's Markdown) → takeaways → same-family tiles → references.

### Schema of `_data/evals/<slug>.yml`

`tools/gen_nav.py` validates every key and type.

- Identity: `slug`, `n` (element number, unique), `sym` (two-letter symbol, unique), `name`, `full` (optional),
  `dek` (one sentence), `stage` (`pre | mid | post | agent | swarm`), `dim` (`llm | mm | agent | swarm`, must match the
  family's `dim`), `family` (a column id from `_data/families.yml`), `sub`, `year`, `by`.
- Status: `status` (`active | saturated | retired`), `status_s` (one line).
- Facts: `measures`, `format`, `items`, `metric`, `metric_s` (short), `gate_s` (short), `best` (one line with model,
  score and source).
- Placement: `used` (phases from `pre, mid, post, agent, swarm, deploy`), `powers` (ids from `_data/powers.yml`),
  `aa` (`{w, cat}` for a current index member, `{span, cat}` for a former one).
- `links`: `{source, paper, data, board}`, each `{u, t}`.
- Text: `overview`, `why`, `scope_in`, `scope_out`, `defs` (`[{t, d}]`), `takeaways`.
- Data: `stats` (`[{v, l}]`), `comp` (`{title, unit, parts: [[label, n]], cap}`; only from a published breakdown),
  `samples` (`[{t, kind: real | paper | illustrative, q, a, ak, ch, ok, mono, note}]`), `run` (`[{t, d}]`),
  `settings`, `cmd` (`{lang, code}`), `formula` (TeX lines), `vars`, `metrics` (`[{n, d, r, head}]`).
- Gate: `gate: {pass, fail, marks: [{v, l, k: chance | gate | expert | human | sota | sat, u}]}`.
- Board: either `{prov: aa, aa: <key in aa_boards.json>, lo, hi, alt: [{aa, label, retired}]}` or
  `{prov: reported, src, date, unit, lo, hi, lower, labels, tiers: {frontier, large, medium, small}, note}` where each
  tier is a list of `[model, score, note]` or a string explaining why it is empty. `labels` (`{tier: [name, note]}`)
  renames tiers on boards whose models have no published sizes (for example encoder scales, or open versus closed).
  An AA board in `aa_boards.json` may also carry `fetched`, `lower` (lower is better), `labels`, `pts` (scatter) and
  `xy`/`xylab`/`xy_cap` (an accuracy-against-latency chart). `hist` (`[[date, value, label]]`)
  draws the best reported score over time.
- `refs`: `[[title, url]]`. Every reference appears on the Sources page automatically.

### Size tiers

Frontier = the best three models of any size. Large = open-weights models above ~150 B parameters. Medium = ~40–150 B,
or a vendor's mid-tier API model. Small = ~40 B or fewer. For AA boards the tiers come from `aa_boards.json`.

## Writing rules

- Introduce a term before using it; if a card needs one the guide pages do not explain, define it in `defs`.
- Never fabricate: no invented scores, dates, splits or samples. Illustrative samples say so.
- YAML list items that contain `: ` or start with `*`, `&`, `!`, `%`, `@` or a backtick must be quoted or folded.
- Inline math in Markdown uses `$$…$$`; in YAML text, write TeX that survives `markdownify`.
- After editing data, run `python3 tools/gen_nav.py`, build, and run `python3 tools/check_site.py`.
