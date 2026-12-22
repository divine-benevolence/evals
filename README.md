---
title: "Home"
permalink: /
description: "How the evals behind every model card are actually run. Five dimensions (LLM evals across pre-, mid- and post-training; multimodal evals for seeing, hearing and making; agent evals; agent-swarm evals; and a superpowers map), laid out as a periodic table of 70 evals. Every eval card gives the source, paper, dataset stats, real samples, how it is run, the formula, the metrics, the pass/fail gate, a leaderboard split into frontier, large, medium and small models, and takeaways."
---
{%- assign C = site.data.derived.counts -%}

# Model Evals — A Field Guide to How Models Are Measured

<div class="home-hero">
<div class="hh-left">
<div class="hh-kicker">A field guide · <b>edition of {{ site.edition }}</b></div>
<h1 class="hh-title">Model<br>Eva<span class="hl">l</span>s</h1>
<p class="hh-dek">Every model launch arrives with a table of numbers: GPQA, SWE-bench, Terminal-Bench, HLE, an "intelligence index". This guide opens each of those numbers up. It shows what the dataset looks like, how the run is set up, which formula turns answers into a score, what counts as a pass, and who is winning at each model size. It also shows <i>where</i> each eval sits in a model's life, from the first pre-training checkpoint, through the fork where it learns to see and hear, to a swarm of agents running a business.</p>
<div class="hh-cta">
<a class="primary" href="big_picture.html">Start with the Big Picture →</a>
<a href="periodic_table.html">Periodic table</a>
<a href="anatomy.html">Anatomy of an eval</a>
<a href="superpowers.html">Superpowers</a>
</div>
<div class="hh-stats">
<div class="hh-stat"><b>{{ C.total }}</b><span>eval cards</span></div>
<div class="hh-stat"><b>{{ C.verified }}</b><span>verified boards</span></div>
<div class="hh-stat"><b>{{ C.families }}</b><span>families</span></div>
<div class="hh-stat"><b>{{ C.powers }}</b><span>superpowers</span></div>
</div>
</div>
<div class="die-wrap">
<div class="die-top"><span>fig 0 · the periodic table of evals</span><b>tap a tile</b></div>
<div class="mini-pt" role="list" style="--cols:{{ site.data.derived.cols }}">
{%- for p in site.data.derived.pt -%}{%- assign x = site.data.evals[p.s] -%}
<a role="listitem" class="st-{{ x.stage }}{% if x.status == 'saturated' or x.status == 'retired' %} sat{% endif %}" style="grid-column:{{ p.c }};grid-row:{{ p.r }}" href="evals/{{ x.slug }}.html" title="{{ x.n }} · {{ x.name }}: {{ x.dek | strip_html | escape }}">{{ x.sym }}</a>
{%- endfor -%}
</div>
<div class="die-info"><span class="di-k">how to read it</span><b>Columns are families; colours are the phase of a model's life where the eval does its work.</b>Left to right, the columns go from the base model's language skills, through post-training exams, to the senses (images, documents, video, audio, generation, robots), to agents and then swarms. Dashed tiles are saturated or retired: still worth knowing, no longer able to separate the best models. The full table, with filters and a detail panel, is on <a href="periodic_table.html">its own page</a>.</div>
</div>
</div>

<div class="hs">
<div class="hs-head"><h2 id="start-here">Start here: see it whole</h2><p>four pages that come before any single eval</p></div>
<div class="ways">
<a class="way" href="big_picture.html"><span class="wk">BP · See</span><b>The Big Picture</b>Six phases of a model's life, from pre-training to deployment, with the question each phase asks and the evals that answer it. Read this first and every eval card has a place to sit.<span class="wgo">An eval for every phase →</span></a>
<a class="way" href="periodic_table.html"><span class="wk">PT · Find</span><b>The Periodic Table</b>All {{ C.total }} evals on one page, in 23 family columns and four dimension bands. Filter by phase, by superpower, by "in the AA index" or "still active", and open any tile for a one-paragraph summary.<span class="wgo">Open the table →</span></a>
<a class="way" href="anatomy.html"><span class="wk">AN · Understand</span><b>Anatomy of an Eval</b>What actually happens when someone "runs MMLU": the harness, the prompt, how the answer is extracted, which grader scores it, and the metrics (pass@k, pass^k, Elo, perplexity) you need before reading a card.<span class="wgo">Open one up →</span></a>
</div>
</div>

<div class="hs">
<div class="hs-head"><h2 id="dimensions">The five dimensions</h2><p>four streams of evals, each split into the stages where its evals do their work, and one view across them</p></div>
<div class="route">
<div class="leg st-pre"><div class="leg-h"><b>Dimension I</b><span>LLM evals</span><p>{{ site.data.derived.by_dim.llm.size }} evals. Scoring the text model itself, by what it predicts and what it answers.</p></div>
<div class="leg-steps">
<a class="rt-step" href="llm_evals.html#pre-training"><span class="rt-n">I.a · {{ site.data.derived.by_dim_stage.llm.pre.size }} evals</span><b>Pre-training</b><span class="rt-q">Did the base model soak up language, facts and patterns?</span><span class="rt-c">{% for s in site.data.derived.by_dim_stage.llm.pre %}<span>{{ site.data.evals[s].name }}</span>{% endfor %}</span></a>
<a class="rt-step" href="llm_evals.html#mid-training"><span class="rt-n">I.b · {{ site.data.derived.by_dim_stage.llm.mid.size }} evals</span><b>Mid-training</b><span class="rt-q">Did annealing, long context and reasoning data stick?</span><span class="rt-c">{% for s in site.data.derived.by_dim_stage.llm.mid %}<span>{{ site.data.evals[s].name }}</span>{% endfor %}</span></a>
<a class="rt-step" href="llm_evals.html#post-training"><span class="rt-n">I.c · {{ site.data.derived.by_dim_stage.llm.post.size }} evals</span><b>Post-training</b><span class="rt-q">Does the assistant follow instructions, reason and stay truthful?</span><span class="rt-c">{% for s in site.data.derived.by_dim_stage.llm.post limit: 8 %}<span>{{ site.data.evals[s].name }}</span>{% endfor %}<span>+{{ site.data.derived.by_dim_stage.llm.post.size | minus: 8 }} more</span></span></a>
</div></div>
<div class="leg dim-mm" style="--ec:var(--dim-mm)"><div class="leg-h"><b>Dimension II</b><span>Multimodal evals</span><p>{{ site.data.derived.by_dim.mm.size }} evals. The fork from the text stream: seeing, reading, watching, hearing, speaking and making, each with its own metric.</p></div>
<div class="leg-steps">
<a class="rt-step" href="multimodal_evals.html#images-documents"><span class="rt-n">II.a</span><b>Images, documents &amp; screens</b><span class="rt-q">Can it see the picture, read the page and find the right pixel?</span><span class="rt-c"><span>ImageNet zero-shot</span><span>MMMU-Pro</span><span>VIALS-AA</span><span>DocVQA</span><span>ScreenSpot-Pro</span><span>MKA</span></span></a>
<a class="rt-step" href="multimodal_evals.html#video-audio"><span class="rt-n">II.b</span><b>Video &amp; audio</b><span class="rt-q">Can it follow an hour of video, transcribe a call and reason by voice?</span><span class="rt-c"><span>Video-MME</span><span>Video-MMMU</span><span>Word error rate</span><span>Big Bench Audio</span></span></a>
<a class="rt-step" href="multimodal_evals.html#generation-robots"><span class="rt-n">II.c</span><b>Generation &amp; robots</b><span class="rt-q">Does what it makes match the prompt, and can it act on what it sees?</span><span class="rt-c"><span>GenEval</span><span>Image Arena</span><span>LIBERO</span></span></a>
<a class="rt-step" href="multimodal_evals.html#three-clocks"><span class="rt-n">II · 3 clocks</span><b>Training, test time, deployment</b><span class="rt-q">Which number is read on checkpoints, which on the finished model, which on the live system?</span><span class="rt-c"><span>WER</span><span>visual tokens</span><span>time to first audio</span><span>Elo</span></span></a>
</div></div>
<div class="leg st-agent"><div class="leg-h"><b>Dimension III</b><span>Agent evals</span><p>{{ site.data.derived.by_dim.agent.size }} evals. One model in a loop with tools, graded on the state of the world it leaves behind.</p></div>
<div class="leg-steps">
<a class="rt-step" href="agent_evals.html#tools-and-software"><span class="rt-n">III.a</span><b>Tools &amp; software</b><span class="rt-q">Can it call the right function, inside policy, and fix a real repository?</span><span class="rt-c"><span>BFCL</span><span>τ²/τ³</span><span>SWE-bench</span><span>Terminal-Bench</span><span>FrontierCode</span></span></a>
<a class="rt-step" href="agent_evals.html#computer-web-and-work"><span class="rt-n">III.b</span><b>Computer, web &amp; work</b><span class="rt-q">Can it operate a desktop, research the web and produce a deliverable?</span><span class="rt-c"><span>OSWorld</span><span>BrowseComp</span><span>GDPval</span><span>AA-Briefcase</span></span></a>
<a class="rt-step" href="agent_evals.html#horizon-science-and-cyber"><span class="rt-n">III.c</span><b>Horizon, science &amp; cyber</b><span class="rt-q">How long can it work alone, and can it do research?</span><span class="rt-c"><span>METR time horizon</span><span>Vending-Bench</span><span>TB-Science</span><span>Cybench</span></span></a>
</div></div>
<div class="leg st-swarm"><div class="leg-h"><b>Dimension IV</b><span>Agent swarm evals</span><p>{{ site.data.derived.by_dim.swarm.size }} evals. Many agents sharing a task, a world or a market.</p></div>
<div class="leg-steps">
<a class="rt-step" href="swarm_evals.html#cooperation"><span class="rt-n">IV.a</span><b>Cooperation &amp; competition</b><span class="rt-q">Do agents coordinate, or defect, when the incentives pull apart?</span><span class="rt-c"><span>Melting Pot</span><span>MultiAgentBench</span><span>Vending-Bench Arena</span></span></a>
<a class="rt-step" href="swarm_evals.html#workplaces-and-scale"><span class="rt-n">IV.b</span><b>Workplaces, society &amp; scale</b><span class="rt-q">Can a team of agents run an office, and how do multi-agent systems fail?</span><span class="rt-c"><span>TheAgentCompany</span><span>SOTOPIA</span><span>MAST</span><span>WideSearch</span></span></a>
</div></div>
<div class="leg"><div class="leg-h"><b>Dimension V</b><span>Superpowers</span><p>The same evals, regrouped by ability: which numbers to read if you care about seeing, coding, autonomy or teamwork.</p></div>
<div class="leg-steps">
<a class="rt-step" href="superpowers.html"><span class="rt-n">V · 14 powers</span><b>The evals to watch, per power</b><span class="rt-q">"Is it good at X?" — which eval, which metric, and what the best score is.</span><span class="rt-c">{% for p in site.data.powers %}<span>{{ p.sym }} {{ p.name }}</span>{% endfor %}</span></a>
<a class="rt-step" href="aa_index.html"><span class="rt-n">AA · v5.1</span><b>The Artificial Analysis Intelligence Index</b><span class="rt-q">Nine evals, one number: what is in it, how it is weighted, and how it changed from v1 to v5.1.</span><span class="rt-c"><span class="core">{{ C.aa_now }} evals in v5.1</span><span>{{ C.aa_ever }} ever included</span></span></a>
</div></div>
</div>
</div>

<div class="hs">
<div class="hs-head"><h2 id="how-to-read-a-card">How to read an eval card</h2><p>every one of the {{ C.total }} cards has the same fifteen parts, in the same order</p></div>
<ol class="pipe">
<li><b>Links</b><p>Source repository, paper, dataset and live leaderboard.</p></li>
<li><b>Facts &amp; lifecycle</b><p>What it measures, its format and size, its headline metric, and the phases where it is used.</p></li>
<li><b>Overview</b><p>Why it exists, why it matters, and what is in and out of scope.</p></li>
<li><b>Know these first</b><p>The terms you need before the rest of the card makes sense.</p></li>
<li><b>The dataset</b><p>Stats and a composition chart of what is inside.</p></li>
<li><b>Samples</b><p>Real items, labelled real, from the paper, or illustrative.</p></li>
<li><b>How it is run</b><p>The pipeline, the settings that move the score, and a command.</p></li>
<li><b>The formula</b><p>How answers become a number, in maths.</p></li>
<li><b>Metrics</b><p>Every number the eval reports, and which one is the headline.</p></li>
<li><b>Pass / fail gate</b><p>Chance, the human baseline, the gate and the state of the art on one ruler.</p></li>
<li><b>Leaderboard by size</b><p>Frontier, large, medium and small winners, verified or reported.</p></li>
<li><b>Deep dive</b><p>A longer worked explanation, on some cards.</p></li>
<li><b>Takeaways</b><p>What the number does and does not tell you.</p></li>
<li><b>Same family</b><p>The other tiles in its column of the periodic table.</p></li>
<li><b>References</b><p>Every source, linked.</p></li>
</ol>
<div class="callout note"><span class="ct">Two kinds of leaderboard</span><b class="bdg ok">verified · Artificial Analysis</b> boards come from one independent lab running every model under the same harness. They were fetched on {{ site.aa_fetched }}. <b class="bdg rep">reported · verify</b> boards are collected from papers, vendor announcements and aggregators, under each submitter's own harness. They are dated and linked, but check the source before you quote one.</div>
</div>

<div class="hs">
<div class="hs-head"><h2 id="the-words-you-hear">The words you hear</h2><p>launch-day vocabulary, and where it is explained</p></div>
<div class="wordmap">
<a class="c1" href="anatomy.html#perplexity">perplexity <span>AN</span></a>
<a class="c1" href="anatomy.html#few-shot-and-zero-shot">5-shot <span>AN</span></a>
<a class="c1" href="anatomy.html#log-likelihood-scoring">acc_norm <span>AN</span></a>
<a class="c2" href="anatomy.html#pass-at-k">pass@1 <span>AN</span></a>
<a class="c2" href="anatomy.html#pass-hat-k">pass^k <span>AN</span></a>
<a class="c2" href="anatomy.html#elo-and-bradley-terry">Elo <span>AN</span></a>
<a class="c3" href="anatomy.html#graders">LLM-as-judge <span>AN</span></a>
<a class="c3" href="anatomy.html#graders">rubric grading <span>AN</span></a>
<a class="c4" href="anatomy.html#contamination">contamination <span>AN</span></a>
<a class="c4" href="anatomy.html#saturation">saturated <span>AN</span></a>
<a class="c5" href="anatomy.html#harness">harness / scaffold <span>AN</span></a>
<a class="c5" href="anatomy.html#reasoning-effort">reasoning effort (max, xhigh) <span>AN</span></a>
<a class="c6" href="anatomy.html#confidence-intervals">± 95% CI <span>AN</span></a>
<a class="c1" href="evals/gpqa.html">GPQA Diamond <span>6</span></a>
<a class="c2" href="evals/swe-bench.html">SWE-bench Verified / Pro <span>35</span></a>
<a class="c2" href="evals/terminal-bench.html">Terminal-Bench <span>36</span></a>
<a class="c3" href="evals/hle.html">HLE <span>27</span></a>
<a class="c3" href="evals/metr-time-horizon.html">time horizon <span>47</span></a>
<a class="c4" href="aa_index.html">Intelligence Index <span>AA</span></a>
<a class="c6" href="evals/mast.html">MAST failure modes <span>56</span></a>
</div>
</div>

<div class="hs" markdown="1">
<div class="hs-head"><h2 id="about">About this guide</h2><p>what changed, and how the numbers are kept honest</p></div>

This repository began with four deep dives: WikiText perplexity, MMLU, MMMU and RealWorldQA. Each is kept whole, as the deep-dive section of its eval card. The December 2026 edition widens the scope to {{ C.total }} evals. That includes every eval that has ever been part of the Artificial Analysis Intelligence Index ({{ C.aa_ever }} of them, {{ C.aa_now }} in the current v5.1), the standard pre- and post-training suites, the agent benchmarks quoted at launches, and the first generation of multi-agent evals.

Every eval card lives in one data file, `_data/evals/<slug>.yml`, and every page is generated from it. The [Sources &amp; Further Reading](sources.md) page lists every paper, repository and leaderboard used. Numbers carry a date. Where a number could not be checked against an independent run, it says <span class="bdg rep">reported · verify</span>.
</div>
