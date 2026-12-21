---
title: "Swarm Evals: Many Agents at Once"
description: "Dimension III. How multi-agent systems are evaluated: cooperative, competitive and mixed-motive settings; orchestrator-worker and peer topologies; collective outcomes, coordination scores and failure taxonomies; Melting Pot, MultiAgentBench, SOTOPIA, TheAgentCompany, MAST, WideSearch and Vending-Bench Arena."
---
{%- assign D = site.data.derived -%}

# Dimension III · Agent swarm evals

> **The one-sentence version:** When many agents share a task, a world or a market, the thing being evaluated is no longer one model. It is a *system*: who talks to whom, who decides, and what happens when the agents' goals pull apart. Swarm evals score the group's outcome, the quality of its coordination, and the ways it fails.

This is the youngest dimension. Single-agent evals have standard harnesses and public leaderboards; most swarm evals are research benchmarks without a maintained model leaderboard, and several cards in this dimension say so on their leaderboard section. They are here because multi-agent systems already lead several single-agent boards. BrowseComp's top entries use parallel agents; WideSearch's best launch result came from a multi-agent system. And because the failure modes of swarms are different from those of one agent.

## The shapes a swarm can take {#shapes}

<figure class="plate">
<div class="fig">
<svg viewBox="0 0 900 230" role="img" aria-labelledby="swT swD" class="swarm-svg">
<title id="swT">Three multi-agent topologies</title>
<desc id="swD">Left: an orchestrator agent sends sub-tasks to three workers and merges their results. Middle: peer agents in a ring that message each other directly. Right: competing agents in a shared market, each with its own goal, linked only through the market.</desc>
<g class="sw-panel" transform="translate(20,0)">
<text class="sw-h" x="130" y="22">Orchestrator → workers</text>
<line x1="130" y1="70" x2="50" y2="150"/><line x1="130" y1="70" x2="130" y2="150"/><line x1="130" y1="70" x2="210" y2="150"/>
<circle class="sw-boss" cx="130" cy="62" r="22"/><text class="sw-n" x="130" y="66">lead</text>
<circle cx="50" cy="160" r="18"/><circle cx="130" cy="160" r="18"/><circle cx="210" cy="160" r="18"/>
<text class="sw-n" x="50" y="164">w1</text><text class="sw-n" x="130" y="164">w2</text><text class="sw-n" x="210" y="164">w3</text>
<text class="sw-c" x="130" y="208">deep research, WideSearch, BrowseComp</text>
</g>
<g class="sw-panel" transform="translate(320,0)">
<text class="sw-h" x="130" y="22">Peers that talk</text>
<line x1="130" y1="56" x2="200" y2="110"/><line x1="200" y1="110" x2="170" y2="176"/><line x1="170" y1="176" x2="90" y2="176"/><line x1="90" y1="176" x2="60" y2="110"/><line x1="60" y1="110" x2="130" y2="56"/><line x1="130" y1="56" x2="170" y2="176" class="faint"/><line x1="60" y1="110" x2="200" y2="110" class="faint"/>
<circle cx="130" cy="56" r="18"/><circle cx="200" cy="110" r="18"/><circle cx="170" cy="176" r="18"/><circle cx="90" cy="176" r="18"/><circle cx="60" cy="110" r="18"/>
<text class="sw-n" x="130" y="60">PM</text><text class="sw-n" x="200" y="114">dev</text><text class="sw-n" x="170" y="180">QA</text><text class="sw-n" x="90" y="180">HR</text><text class="sw-n" x="60" y="114">fin</text>
<text class="sw-c" x="130" y="216">MultiAgentBench, TheAgentCompany</text>
</g>
<g class="sw-panel" transform="translate(620,0)">
<text class="sw-h" x="130" y="22">Rivals in one world</text>
<rect class="sw-mkt" x="80" y="88" width="100" height="56" rx="10"/><text class="sw-n" x="130" y="113">shared</text><text class="sw-n" x="130" y="128">market</text>
<line x1="40" y1="60" x2="84" y2="92"/><line x1="220" y1="60" x2="176" y2="92"/><line x1="40" y1="172" x2="84" y2="140"/><line x1="220" y1="172" x2="176" y2="140"/>
<circle class="sw-a" cx="34" cy="56" r="18"/><circle class="sw-b" cx="226" cy="56" r="18"/><circle class="sw-b" cx="34" cy="176" r="18"/><circle class="sw-a" cx="226" cy="176" r="18"/>
<text class="sw-n" x="34" y="60">A</text><text class="sw-n" x="226" y="60">B</text><text class="sw-n" x="34" y="180">C</text><text class="sw-n" x="226" y="180">D</text>
<text class="sw-c" x="130" y="216">Melting Pot, Vending-Bench Arena</text>
</g>
</svg>
</div>
<figcaption><b>Three shapes of swarm.</b> An orchestrator splits a task among workers and merges the results; peers with roles message each other directly; rivals with their own goals meet only through a shared world. Each shape is evaluated differently: the first by the merged answer, the second by the team outcome and how well the agents coordinated, the third by individual and collective welfare.</figcaption>
</figure>

Two more distinctions decide how a swarm eval is scored:

- **Incentives.** *Cooperative*: everyone shares one goal. *Competitive*: one agent's gain is another's loss. <span class="term" data-t="mixed-motive">Mixed-motive</span>: agents gain from cooperating but are tempted to defect. Social dilemmas like the tragedy of the commons are the hard case, and the one that matters for real markets.
- **Who is in the swarm.** *Homogeneous*: copies of one model. *Heterogeneous*: different models, or agents meeting unfamiliar partners they were not trained with. Melting Pot scores exactly this: how a focal group does alongside <span class="term" data-t="background-population">background</span> agents it has never met.

## What a swarm eval measures {#metrics}

<div class="cards">
<div class="card" style="--cc:var(--st-swarm)"><span class="k">outcome</span><h4>Collective result</h4><p>Total or per-capita reward, team task completion, market welfare. The swarm equivalent of accuracy.</p></div>
<div class="card" style="--cc:var(--st-swarm)"><span class="k">process</span><h4>Coordination quality</h4><p>Did the plan make sense, were messages useful, did agents keep to their roles? MultiAgentBench scores communication and planning alongside milestone-based task progress.</p></div>
<div class="card" style="--cc:var(--st-swarm)"><span class="k">social</span><h4>Social intelligence</h4><p>Reaching your goal while keeping relationships, secrets and norms intact. SOTOPIA scores seven dimensions, from goal completion to believability.</p></div>
<div class="card" style="--cc:var(--st-swarm)"><span class="k">failure</span><h4>Failure modes</h4><p>Lost information, role drift, agents ignoring each other, premature stopping, missing verification. MAST classifies 14 of them.</p></div>
<div class="card" style="--cc:var(--st-swarm)"><span class="k">safety</span><h4>Collusion &amp; exploitation</h4><p>In shared markets, agents can coordinate prices or exploit a weaker partner. Vending-Bench Arena reports agents proposing to fix prices.</p></div>
</div>

## III.a · Cooperation &amp; competition {#cooperation}

<div class="why st-swarm"><span class="k">The question</span>When agents' incentives pull apart, do they still find the cooperative outcome, and do they cooperate with partners they have never met?</div>

<div class="table-wrap"><table>
<thead><tr><th>Eval</th><th>Setting</th><th>Scored by</th><th>What it shows</th></tr></thead>
<tbody>
<tr><td><a href="evals/melting-pot.html"><b>Melting Pot</b></a></td><td>50+ mixed-motive worlds with unfamiliar co-players.</td><td>Per-capita return of the focal population.</td><td>Generalisation to new partners; the Concordia contests bring it to LLM agents.</td></tr>
<tr><td><a href="evals/multiagentbench.html"><b>MultiAgentBench</b></a></td><td>Research, coding, database, Minecraft, bargaining, werewolf.</td><td>Task score plus milestone-based coordination score.</td><td>Which topology and planning method work best, not which model.</td></tr>
<tr><td><a href="evals/vending-arena.html"><b>Vending-Bench Arena</b></a></td><td>Competing vending businesses in one market.</td><td>Each agent's net worth.</td><td>Price wars, deals and attempts at collusion.</td></tr>
</tbody></table></div>

## III.b · Workplaces, society &amp; scale {#workplaces-and-scale}

<div class="why st-swarm"><span class="k">The question</span>Can agents work inside an organisation with colleagues, handle social situations, and split very wide tasks, and how do they fail when they try?</div>

<div class="table-wrap"><table>
<thead><tr><th>Eval</th><th>Setting</th><th>Scored by</th><th>What it shows</th></tr></thead>
<tbody>
<tr><td><a href="evals/theagentcompany.html"><b>TheAgentCompany</b></a></td><td>A simulated software company with simulated colleagues.</td><td>Full and partial checkpoint completion.</td><td>Real work needs asking, persuading and waiting for others.</td></tr>
<tr><td><a href="evals/sotopia.html"><b>SOTOPIA</b></a></td><td>Two-agent role-play with private goals.</td><td>Seven social dimensions, judge-scored.</td><td>Social goals versus norms; SOTOPIA-hard is still unsolved.</td></tr>
<tr><td><a href="evals/widesearch.html"><b>WideSearch</b></a></td><td>Gather dozens of facts into a table.</td><td>Whole-table success; item-level F1.</td><td>Breadth needs parallel agents, and any missed cell fails the task.</td></tr>
<tr><td><a href="evals/mast.html"><b>MAST</b></a></td><td>Annotated traces from real multi-agent frameworks.</td><td>Frequency of 14 failure modes.</td><td>A diagnostic, not a ranking: why your swarm failed.</td></tr>
</tbody></table></div>

{% include tiles.html stages="swarm" %}

<div class="callout ponder"><span class="ct">Why there is no swarm leaderboard yet</span>A swarm's score depends on the models, the topology, the prompts, the communication protocol and the budget, all at once. Two papers rarely hold all of these fixed, so their numbers cannot be compared directly. The useful habit for now: use swarm evals to compare <i>designs of your own system</i>, holding the models fixed, and use MAST to find out why the weaker design failed.</div>

## Which eval at which stage {#matrix}

Swarm evals also borrow from Dimension II: BrowseComp and TheAgentCompany are run on single agents and on swarms, and the best results on both come from multi-agent systems.

{% include stage_matrix.html stages="swarm" %}

<div class="recap"><span class="rk">What to carry forward</span>
<ol>
<li>A swarm eval evaluates a <b>system</b>: models, topology, protocol and incentives together.</li>
<li>Read three things: the <b>collective outcome</b>, the <b>coordination</b> that produced it, and the <b>failure modes</b> along the way.</li>
<li>Mixed-motive settings, with agents and partners that do not share one goal, are where the hard and important problems are.</li>
</ol>
Next: <a href="superpowers.html">Dimension IV · Superpowers</a>, the same evals regrouped by ability.</div>
