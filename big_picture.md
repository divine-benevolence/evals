---
title: "The Big Picture: An Eval for Every Phase"
description: "Start here. The six phases of a model's life (pre-training, mid-training, post-training, single agent, agent swarm, deployment), the question each phase asks, how grading changes from log-likelihoods to the state of a world, and which of the 61 evals answer each question."
wide: true
---
{%- assign D = site.data.derived -%}

# The Big Picture

> **The one-sentence version:** A model is evaluated at every stage of its life, and the question changes as it grows up. First the question is "is it learning language?", then "does it know things?", then "does it do what it is asked?", then "can it finish a job on its own?", and finally "can many of them work together, for real users?" Each question needs a different kind of eval, scored in a different way.

This page is a map, not a lesson. It names the six phases of a model's life, shows where each of the {{ D.counts.total }} evals in this guide does its work, and shows how the *way* a model is scored changes from one phase to the next. Every word that matters is explained properly later, on [Anatomy of an Eval](anatomy.md) and on each eval's own card.

<figure class="plate life-plate">
<div class="fig">
<svg viewBox="0 0 960 352" role="img" aria-labelledby="lifeT lifeD" class="life-svg">
<title id="lifeT">The life of a model, and where evals probe it</title>
<desc id="lifeD">Six phases left to right: pre-training, mid-training, post-training, single agent, agent swarm and deployment. Above the band, the quantity each phase optimises: training loss falls in pre- and mid-training; accuracy, task success and collective welfare rise in the later phases. Dashed probes mark where typical evals are run. Below the band, what each phase's evals score and how often they are run.</desc>
<defs><marker id="lfArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--ink-3)"/></marker></defs>
<g class="lf-probes">
<line x1="92" y1="40" x2="92" y2="176"/><line x1="160" y1="40" x2="160" y2="176"/><line x1="236" y1="40" x2="236" y2="176"/>
<line x1="334" y1="40" x2="334" y2="176"/><line x1="390" y1="40" x2="390" y2="176"/>
<line x1="456" y1="40" x2="456" y2="176"/><line x1="510" y1="40" x2="510" y2="176"/><line x1="566" y1="40" x2="566" y2="176"/>
<line x1="632" y1="40" x2="632" y2="176"/><line x1="686" y1="40" x2="686" y2="176"/><line x1="740" y1="40" x2="740" y2="176"/>
<line x1="790" y1="40" x2="790" y2="176"/><line x1="836" y1="40" x2="836" y2="176"/>
<line x1="884" y1="40" x2="884" y2="176"/><line x1="924" y1="40" x2="924" y2="176"/>
</g>
<g class="lf-tags">
<a href="evals/wikitext.html"><rect x="78" y="16" width="28" height="22" rx="4" style="--ec:var(--st-pre)"/><text x="92" y="31">Wt</text></a>
<a href="evals/hellaswag.html"><rect x="146" y="16" width="28" height="22" rx="4" style="--ec:var(--st-pre)"/><text x="160" y="31">Hs</text></a>
<a href="evals/mmlu.html"><rect x="222" y="16" width="28" height="22" rx="4" style="--ec:var(--st-pre)"/><text x="236" y="31">Mm</text></a>
<a href="evals/ruler.html"><rect x="320" y="16" width="28" height="22" rx="4" style="--ec:var(--st-mid)"/><text x="334" y="31">Ru</text></a>
<a href="evals/mmlu-pro.html"><rect x="376" y="16" width="28" height="22" rx="4" style="--ec:var(--st-mid)"/><text x="390" y="31">Mp</text></a>
<a href="evals/ifeval.html"><rect x="442" y="16" width="28" height="22" rx="4" style="--ec:var(--st-post)"/><text x="456" y="31">If</text></a>
<a href="evals/gpqa.html"><rect x="496" y="16" width="28" height="22" rx="4" style="--ec:var(--st-post)"/><text x="510" y="31">Gp</text></a>
<a href="evals/hle.html"><rect x="552" y="16" width="28" height="22" rx="4" style="--ec:var(--st-post)"/><text x="566" y="31">Hl</text></a>
<a href="evals/swe-bench.html"><rect x="618" y="16" width="28" height="22" rx="4" style="--ec:var(--st-agent)"/><text x="632" y="31">Sw</text></a>
<a href="evals/terminal-bench.html"><rect x="672" y="16" width="28" height="22" rx="4" style="--ec:var(--st-agent)"/><text x="686" y="31">Tb</text></a>
<a href="evals/metr-time-horizon.html"><rect x="726" y="16" width="28" height="22" rx="4" style="--ec:var(--st-agent)"/><text x="740" y="31">Th</text></a>
<a href="evals/melting-pot.html"><rect x="776" y="16" width="28" height="22" rx="4" style="--ec:var(--st-swarm)"/><text x="790" y="31">Mt</text></a>
<a href="evals/mast.html"><rect x="822" y="16" width="28" height="22" rx="4" style="--ec:var(--st-swarm)"/><text x="836" y="31">Ms</text></a>
<a href="aa_index.html"><rect x="870" y="16" width="28" height="22" rx="4" style="--ec:var(--ink-3)"/><text x="884" y="31">AA</text></a>
<a href="evals/lmarena.html"><rect x="910" y="16" width="28" height="22" rx="4" style="--ec:var(--ink-3)"/><text x="924" y="31">Ar</text></a>
</g>
<path class="lf-curve" style="stroke:var(--st-pre)" d="M44 54 C 76 112, 150 128, 298 136"/>
<path class="lf-curve" style="stroke:var(--st-mid)" d="M302 137 C 340 140, 380 146, 416 156"/>
<path class="lf-curve" style="stroke:var(--st-post)" d="M424 164 C 470 160, 530 118, 596 96"/>
<path class="lf-curve" style="stroke:var(--st-agent)" d="M604 166 C 650 160, 710 124, 756 104"/>
<path class="lf-curve" style="stroke:var(--st-swarm)" d="M764 166 C 800 160, 840 140, 856 128"/>
<path class="lf-curve dash" style="stroke:var(--ink-3)" d="M864 118 L 940 118"/>
<text class="lf-q" x="120" y="96">training loss ↓</text>
<text class="lf-q" x="326" y="128">anneal</text>
<text class="lf-q" x="430" y="122">accuracy ↑</text>
<text class="lf-q" x="608" y="124">success ↑</text>
<text class="lf-q" x="766" y="122">welfare ↑</text>
<text class="lf-q" x="868" y="108">monitored</text>
<g class="lf-band">
<rect x="40" y="180" width="258" height="32" rx="5" style="fill:var(--st-pre)"/><text x="169" y="201">Pre-training</text>
<rect x="300" y="180" width="118" height="32" rx="5" style="fill:var(--st-mid)"/><text x="359" y="201">Mid-training</text>
<rect x="420" y="180" width="178" height="32" rx="5" style="fill:var(--st-post)"/><text x="509" y="201">Post-training</text>
<rect x="600" y="180" width="158" height="32" rx="5" style="fill:var(--st-agent)"/><text x="679" y="201">Single agent</text>
<rect x="760" y="180" width="98" height="32" rx="5" style="fill:var(--st-swarm)"/><text x="809" y="201">Swarm</text>
<rect x="860" y="180" width="82" height="32" rx="5" style="fill:var(--ink-3)"/><text x="901" y="201">Deploy</text>
</g>
<line class="lf-axis" x1="40" y1="222" x2="944" y2="222" marker-end="url(#lfArr)"/>
<text class="lf-k" x="8" y="246">scored</text><text class="lf-k" x="8" y="306">how often</text>
<g class="lf-what">
<text x="169" y="246"><tspan x="169">log-likelihood of the right text:</tspan><tspan x="169" dy="14">perplexity, cloze, multiple choice</tspan></text>
<text x="359" y="246"><tspan x="359">same, plus generated</tspan><tspan x="359" dy="14">answers on new skills</tspan></text>
<text x="509" y="246"><tspan x="509">generated answers: exact match,</tspan><tspan x="509" dy="14">unit tests, judges, human votes</tspan></text>
<text x="679" y="246"><tspan x="679">the end state of a sandbox:</tspan><tspan x="679" dy="14">tests pass, rows changed, file made</tspan></text>
<text x="809" y="246"><tspan x="809">collective outcome,</tspan><tspan x="809" dy="14">failure modes</tspan></text>
<text x="901" y="246"><tspan x="901">live votes,</tspan><tspan x="901" dy="14">regressions</tspan></text>
</g>
<g class="lf-what lf-when">
<text x="169" y="306">every few thousand steps · seconds</text>
<text x="359" y="306">each anneal or extension</text>
<text x="509" y="306">each candidate model · minutes</text>
<text x="679" y="306">each release · hours, real money</text>
<text x="809" y="306">research runs</text>
<text x="901" y="306">continuously</text>
</g>
<text class="lf-foot" x="40" y="340">Probes are examples; the cards below list every eval used in each phase. Tags link to their cards.</text>
</svg>
</div>
<figcaption><b>The life of a model, and where evals probe it.</b> Each phase optimises something different: loss in pre-training, then accuracy, then task success, then collective welfare. So each phase needs evals that read that quantity. The dashed probes are typical evals for each phase. Below the band are what those evals actually score and how often they are run.</figcaption>
</figure>

## The six phases

Each card gives the phase's question, what happens to the model in it, and the tiles of every eval in this guide that is run there. Many evals appear in more than one phase: GSM8K is a pre-training probe *and* a post-training sanity check. The tile colour is the phase where the eval is *mainly* used.

<div class="phase-arrow"><span>first checkpoint</span><span></span><span>real users</span></div>
<div class="phases">
{%- for st in site.data.stages %}{% if st.life %}
<div class="phase st-{{ st.id }}" id="phase-{{ st.id }}">
<span class="ph-n">{{ st.k }}</span>
<h4>{{ st.name }}</h4>
<p class="ph-q">{{ st.q }}</p>
<p>{{ st.d }}</p>
<div class="ph-sub">{{ D.by_used[st.id].size }} evals used here</div>
<div class="ph-els">{% for s in D.by_used[st.id] %}{% assign x = site.data.evals[s] %}<a class="st-{{ x.stage }}" href="evals/{{ x.slug }}.html" title="{{ x.name }}: {{ x.dek | strip_html | escape }}">{{ x.sym }}</a>{% endfor %}</div>
</div>
{%- endif %}{% endfor %}
</div>

{% assign senses = site.data.stages | where: "id", "senses" | first %}
<div class="callout note"><span class="ct">{{ senses.k }} · {{ senses.name }}</span>{{ senses.d }} This guide covers {{ D.by_stage.senses.size }} of them as a fourth group: Big Bench Audio for speech, Image Arena for image generation and LIBERO for robot policies.</div>

## How the grading changes

The biggest difference between phases is not the topic of the questions. It is **what the grader looks at**. Moving left to right, the grader looks at less of the model's internals and more of its effect on the world, and each step makes an eval more expensive, slower and harder to reproduce.

<div class="flow">
<div class="fn st-pre" style="--cc:var(--st-pre)"><span class="k">1 · probabilities</span><b>Log-likelihood</b>Score each answer option by how likely the model finds it. No text is generated, so it works on a base model with no chat skills.</div><div class="fa">→</div>
<div class="fn" style="--cc:var(--st-mid)"><span class="k">2 · strings</span><b>Exact match</b>Generate an answer, extract the final number or letter, compare it with the key.</div><div class="fa">→</div>
<div class="fn" style="--cc:var(--st-mid)"><span class="k">3 · programs</span><b>Execution</b>Run the generated code against hidden unit tests.</div><div class="fa">→</div>
<div class="fn" style="--cc:var(--st-post)"><span class="k">4 · judgement</span><b>Judges &amp; votes</b>An LLM judge applies a rubric, or people vote between two answers. Needed when there is no single right string.</div><div class="fa">→</div>
<div class="fn" style="--cc:var(--st-agent)"><span class="k">5 · world state</span><b>Environment</b>Let the agent act for many steps, then check the sandbox: the repository's tests, the database, the file it produced.</div><div class="fa">→</div>
<div class="fn" style="--cc:var(--st-swarm)"><span class="k">6 · society</span><b>Collective outcome</b>Score what a group achieved, such as total reward or market welfare, and how it failed.</div>
</div>

The [Anatomy of an Eval](anatomy.md) page takes each of these graders apart, with the formulas.

## The four dimensions of this guide

The phases above are grouped into the four dimensions the guide is organised around. The first three follow the model's life; the fourth cuts across it.

<div class="cards">
<div class="card" style="--cc:var(--st-post)"><span class="k">Dimension I</span><h4><a href="llm_evals.html">LLM evals</a></h4><p>Pre-, mid- and post-training: {{ D.by_stage.pre.size | plus: D.by_stage.mid.size | plus: D.by_stage.post.size }} evals of the model on its own, answering questions.</p></div>
<div class="card" style="--cc:var(--st-agent)"><span class="k">Dimension II</span><h4><a href="agent_evals.html">Agent evals</a></h4><p>{{ D.by_stage.agent.size }} evals of one model in a loop with tools: function calls, repositories, terminals, desktops, the web and real deliverables.</p></div>
<div class="card" style="--cc:var(--st-swarm)"><span class="k">Dimension III</span><h4><a href="swarm_evals.html">Swarm evals</a></h4><p>{{ D.by_stage.swarm.size }} evals of many agents at once: cooperation, competition, workplaces and failure taxonomies.</p></div>
<div class="card"><span class="k">Dimension IV</span><h4><a href="superpowers.html">Superpowers</a></h4><p>All of the above, regrouped by ability: which eval to read for seeing, coding, autonomy, teamwork and ten more.</p></div>
</div>

## Evals have lives too

An eval is built to separate models. As soon as the best models all score near its ceiling, it stops doing that job. It is then <span class="term" data-t="saturation">saturated</span>: still useful as a smoke test or a training probe, no longer a way to rank the frontier. Independent indexes then retire it and a harder successor takes its place. Of the {{ D.counts.total }} evals here, {{ D.counts.active }} are active, {{ D.counts.saturated }} are saturated and {{ D.counts.retired }} are retired.

<div class="timeline">
<div class="tl" style="--cc:var(--st-pre)"><span class="y">2020 → 2024</span><b><a href="evals/mmlu.html">MMLU</a></b> goes from "GPT-3 scores 44%" to about 92% at the top. <a href="evals/mmlu-pro.html">MMLU-Pro</a> (ten options, harder questions) replaces it; by 2026 that is near its ceiling too.</div>
<div class="tl" style="--cc:var(--st-pre)"><span class="y">2021 → 2024</span><b><a href="evals/humaneval.html">HumanEval</a></b> and <b><a href="evals/gsm8k.html">GSM8K</a></b> saturate above 90%. They remain as smoke tests and pre-training probes; <a href="evals/livecodebench.html">LiveCodeBench</a> and competition maths take over.</div>
<div class="tl" style="--cc:var(--st-post)"><span class="y">2023 → 2026</span><b><a href="evals/gpqa.html">GPQA Diamond</a></b>, built so that PhDs outside the field score only 34%, reaches about 96% and leaves the AA index in v4.2.</div>
<div class="tl" style="--cc:var(--st-post)"><span class="y">2025 → 2026</span><b><a href="evals/hle.html">Humanity's Last Exam</a></b> launches with frontier models in single digits. It is replaced in the AA index by the cleaner <a href="evals/hle-diamond.html">HLE-Diamond</a> in v5.0.</div>
<div class="tl" style="--cc:var(--st-agent)"><span class="y">2024 → 2026</span><b><a href="evals/swe-bench.html">SWE-bench Verified</a></b> climbs to about 97%. SWE-Bench Pro, with harder and contamination-resistant tasks, sits near 60%. Terminal-Bench and FrontierCode carry the coding weight in the index.</div>
<div class="tl" style="--cc:var(--st-agent)"><span class="y">Dec 2026</span><b><a href="evals/vending-bench.html">Vending-Bench 2</a></b> is retired after a model found a loophole in the simulation. Agent evals fail in a new way: they get gamed, not just saturated.</div>
</div>

<div class="recap"><span class="rk">What to carry forward</span>
<ol>
<li>Every phase of a model's life has its own question, and its own evals.</li>
<li>Grading moves from probabilities, to strings, to programs, to judges, to the state of a world, to the outcome of a society.</li>
<li>Evals saturate. Always ask whether an eval can still separate the models you are comparing.</li>
</ol>
Next: <a href="periodic_table.html">the periodic table</a>, all {{ D.counts.total }} evals on one page.</div>
