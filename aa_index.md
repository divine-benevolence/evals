---
title: "The Artificial Analysis Intelligence Index, v1 → v5.1"
description: "What is inside the Artificial Analysis Intelligence Index v5.1 (nine evals in four 25% categories), how it is run and weighted, how its composition moved from knowledge quizzes to agents between v2 and v5.1, and the current standings by model size."
---
{%- assign A = site.data.aa_index -%}{%- assign IB = site.data.aa_boards['artificial-analysis-intelligence-index'] -%}

# The AA Intelligence Index

> **The one-sentence version:** Artificial Analysis (AA) re-runs every notable model on the same set of evals, under one harness with published settings, and combines the results into one weighted score. Version 5.1 uses nine evals in four equal categories (knowledge work, coding, science and general), and none of the multiple-choice quizzes that made up the index two years ago.

Launch-day numbers come from each lab's own harness, prompts and settings. An independent index removes most of that variation: same prompts, same extraction, same judges, same reasoning-effort label, every model. That is why the <span class="bdg ok">verified · Artificial Analysis</span> boards in this guide come from AA's runs (fetched {{ site.aa_fetched }}), and why the index is a sensible first number to look at. It is also a choice of *which* evals matter, made by one organisation and changed often. This page shows that choice.

## What is in v{{ A.current }} {#composition}

<div class="aa-cats">
{%- for c in A.categories %}
{%- case c.name %}{% when "Knowledge Work" %}{% assign cc = "--acc" %}{% when "Coding" %}{% assign cc = "--c2" %}{% when "Science" %}{% assign cc = "--c6" %}{% else %}{% assign cc = "--c1" %}{% endcase %}
<div class="aa-cat" style="flex:{{ c.w }} 1 0;--ec:var({{ cc }})"><span class="aa-cat-h">{{ c.name }} · {{ c.w }}%</span>
<div class="stackbar">{% for p in c.parts %}{% assign k = p[0] %}{% assign x = site.data.evals[k] %}<a href="evals/{{ x.slug }}.html" style="flex:{{ p[1] }} 1 0" title="{{ x.name }}: {{ p[1] }}% of the index">{{ x.sym }}{% if p[1] >= 10 %} {{ p[1] }}%{% endif %}</a>{% endfor %}</div>
</div>
{%- endfor %}
</div>

<div class="table-wrap">
<table class="aa-tab">
<thead><tr><th>Category</th><th>Eval</th><th>Weight</th><th>What it asks</th><th>Headline metric</th><th>Best now</th></tr></thead>
<tbody>
{%- for c in A.categories %}{% for p in c.parts %}{% assign k = p[0] %}{% assign x = site.data.evals[k] %}
<tr class="st-{{ x.stage }}"><td>{% if forloop.first %}<b>{{ c.name }}</b>{% endif %}</td><td><a href="evals/{{ x.slug }}.html"><b class="sym">{{ x.sym }}</b>{{ x.name }}</a></td><td class="w">{{ p[1] }}%</td><td>{{ x.dek | strip_html }}</td><td>{{ x.metric_s }}</td><td>{{ x.best | strip_html }}</td></tr>
{%- endfor %}{% endfor %}
</tbody>
</table>
</div>

**How the score is built.** Each eval produces a score from 0 to 100. The index is the weighted sum of those scores with the weights above. Two of the nine are not plain percentages, and both are converted before weighting:

- **AA-Briefcase** is an Elo-style rating fitted from pairwise comparisons (anchored so that GPT-5.5 at medium effort = 1000).
- **AA-Omniscience** rewards correct answers and penalises confident wrong ones, so its raw score can be negative. Its 15% is split into an accuracy part (10%) and a non-hallucination part (5%).

$$
\text{Index}_{v5.1} = \sum_{e \,\in\, \text{9 evals}} w_e \cdot \text{score}_e, \qquad \sum_e w_e = 1
$$

**How it is run.** Every model is tested at the reasoning effort AA names in the model's label, for example "(max)" or "(xhigh)". Agent evals use one fixed scaffold for every model; Terminal-Bench 4.1, for instance, runs in the mini-swe-agent harness. Small evals are repeated and averaged. Judged evals use a named panel of judge models, which AA refreshes as models are deprecated. Both are listed in the changelog below.

## How the index has changed {#versions}

<figure class="plate">
<div class="chart" data-chart="aa-ver"></div>
<figcaption><b>From quizzes to agents.</b> The share of each eval in each version of the index, coloured by kind of eval. In v2.0, every point came from a question with a fixed answer. By v5.1, a quarter of the index is agents producing real work products, and every multiple-choice quiz is gone. Faded bars (≈) are versions whose per-eval weights AA did not publish; they are drawn as an equal split.</figcaption>
</figure>

<script type="application/json" id="aaVersions">{"groups": {{ A.groups | jsonify }}, "versions": {{ A.versions | jsonify }}}</script>

<div class="timeline">
<div class="tl" style="--cc:var(--ink-3)"><span class="y">v1.0–1.3 · Jan 2024 – Feb 2025</span>The first index: a handful of knowledge, maths and coding evals, all with fixed answers.</div>
<div class="tl" style="--cc:var(--c1)"><span class="y">v2.0 · Feb 2025</span>Seven evals: <a href="evals/mmlu-pro.html">MMLU-Pro</a>, <a href="evals/gpqa.html">GPQA Diamond</a>, <a href="evals/hle.html">HLE</a>, <a href="evals/livecodebench.html">LiveCodeBench</a>, <a href="evals/scicode.html">SciCode</a>, AIME 2024 and <a href="evals/math-500.html">MATH-500</a>.</div>
<div class="tl" style="--cc:var(--c1)"><span class="y">v2.1–2.2 · Aug 2025</span>Added <a href="evals/ifbench.html">IFBench</a>, <a href="evals/aime-2025.html">AIME 2025</a> and <a href="evals/aa-lcr.html">AA-LCR</a>; removed MATH-500 and AIME 2024, which were saturated.</div>
<div class="tl" style="--cc:var(--c2)"><span class="y">v3.0 · Sep 2025</span>The first agent evals: <a href="evals/terminal-bench.html">Terminal-Bench Hard</a> and <a href="evals/tau-bench.html">τ²-Bench Telecom</a>.</div>
<div class="tl" style="--cc:var(--acc)"><span class="y">v4.0 · Jan 2026</span>Categories arrive: Agents, Coding, General and Scientific Reasoning at 25% each. Added <a href="evals/gdpval.html">GDPval-AA</a>, <a href="evals/aa-omniscience.html">AA-Omniscience</a> and <a href="evals/critpt.html">CritPt</a>; removed MMLU-Pro, LiveCodeBench and AIME 2025.</div>
<div class="tl" style="--cc:var(--acc)"><span class="y">v4.1 · Jun 2026</span>Agents raised to 34%. GDPval-AA v2 with expert-anchored Elo; Terminal-Bench 2.1 and <a href="evals/tau3-banking.html">τ³-Banking</a> replace TB Hard and τ²; IFBench leaves the index.</div>
<div class="tl" style="--cc:var(--acc)"><span class="y">v4.2 · Sep 2026</span>Added <a href="evals/aa-briefcase.html">AA-Briefcase</a> (15%) and <a href="evals/gdp-pdf.html">GDP.pdf</a> (10%); <b>GPQA Diamond removed</b>; SciCode's timeout raised from 60 s to 300 s.</div>
<div class="tl" style="--cc:var(--acc)"><span class="y">v4.3 · Sep 2026</span><a href="evals/automationbench.html">AutomationBench-AA</a> replaces τ³-Banking; Terminal-Bench 4.0 (66 tasks, mini-swe-agent) replaces 2.1. Later point releases refreshed the judge panels and moved the Elo fits to Crowd-BT.</div>
<div class="tl" style="--cc:var(--c6)"><span class="y">v5.0 · Oct 2026</span>The largest reshuffle. Added <a href="evals/hle-diamond.html">HLE-Diamond</a>, <a href="evals/tb-science.html">Terminal-Bench-Science</a> and <a href="evals/frontiercode.html">FrontierCode-AA 2.0</a>; removed GDPval-AA, SciCode, AA-LCR and HLE. Categories renamed Knowledge Work, Coding, Science and General, 25% each.</div>
<div class="tl" style="--cc:var(--c6)"><span class="y">v5.1 · Dec 2026</span><a href="evals/frontierphysics.html">FrontierPhysics</a> replaces CritPt v2; AutomationBench v1.5 runs each task three times; GDP.pdf v1.1 uses agents to both generate and grade.</div>
</div>

{{ site.data.derived.counts.aa_ever }} evals in this guide have been part of the index at some point. Each card's header carries a badge: **AA index · w%** for the nine current members, and **AA index v*x*–v*y*** for former ones. Evals that left the index are often still run by AA as standalone boards. Their cards keep a verified leaderboard, and a "final AA snapshot" for versions AA no longer updates.

## Standings in v{{ A.current }} {#standings}

<div class="board-meta"><span class="bdg ok">verified · Artificial Analysis</span><span>fetched {{ site.aa_fetched }} · {{ IB.n }} models shown by default</span></div>
<p class="tier-key"><b>Frontier</b> = the three best models of any size. <b>Large</b> = best open-weights models above ~150 B parameters. <b>Medium</b> = ~40–150 B, or a vendor's mid-tier API model. <b>Small</b> = ~40 B or fewer. ★ marks the tier winner.</p>
{% include tiers.html t=IB.tiers lo=0 hi=70 unit="pts" aa=true %}

<figure class="plate"><div class="chart" data-chart="scatter"></div><figcaption><b>Index score against release date.</b> Every model AA shows by default, coloured by size class; the line is the running best.</figcaption></figure>
<script type="application/json" id="evData">{"slug": "aa-index", "unit": "pts", "lo": 0, "hi": 70, "marks": [], "tiers": {{ IB.tiers | jsonify }}, "pts": {{ IB.pts | jsonify }}, "aaunit": "pts"}</script>

## How to read it {#reading}

<div class="cards">
<div class="card c1"><span class="k">use it for</span><h4>A first, fair comparison</h4><p>Same harness, same settings, every model: the best single number for "which models are in the same league?"</p></div>
<div class="card c4"><span class="k">but remember</span><h4>The weights are a choice</h4><p>v5.1 gives coding and knowledge work half the index. If you need a vision model or a voice agent, the index barely measures what you care about. Use the <a href="superpowers.html">superpowers</a> page.</p></div>
<div class="card c5"><span class="k">and</span><h4>Versions are not comparable</h4><p>A model's v4.3 score and its v5.1 score come from different evals. Compare models within one version, never across versions.</p></div>
<div class="card c6"><span class="k">finally</span><h4>Gaps of a point are noise</h4><p>Several components have fewer than 150 tasks. Read a one-point lead at the top as a tie (see <a href="anatomy.html#confidence-intervals">error bars</a>).</p></div>
</div>
