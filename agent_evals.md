---
title: "Agent Evals: Tools, Code, Computers and Real Work"
description: "Dimension III. How agent evals are run: the model, the scaffold, the sandbox and the verifier; function calling and policy-bound tool use; repository and terminal coding; computer use and web research; real knowledge work; long horizons, science and cyber. Where each is used in training, release and deployment."
---
{%- assign D = site.data.derived -%}

# Dimension III · Agent evals

> **The one-sentence version:** An agent eval gives a model tools, a sandbox and a goal, lets it act for many steps, and then checks the state of the world it leaves behind: did the tests pass, did the database change, does the report meet the rubric? The score belongs to the model *and* the scaffold around it.

LLM evals ask a question and grade the answer. Agent evals grade **outcomes**. A coding agent can write the wrong code ten times and still pass, if it runs the tests, reads the failure and fixes it. A support agent can give a perfect answer and still fail, if it refunded an order the policy forbade. This dimension covers the {{ D.by_dim.agent.size }} evals in this guide that score a single agent. Two more agent evals are filed under [Dimension II](multimodal_evals.md), because what they test first is seeing: [MKA](evals/mka.html) (project files full of drawings and scans) and [LIBERO](evals/libero.html) (robot arms).

## How an agent eval is run {#how-it-is-run}

<div class="flow">
<div class="fn" style="--cc:var(--st-agent)"><span class="k">1 · task</span><b>Goal + environment</b>A task description plus a Docker image, repository, simulated company or virtual desktop. Often hidden tests or a database snapshot sit beside it.</div><div class="fa">→</div>
<div class="fn" style="--cc:var(--st-agent)"><span class="k">2 · scaffold</span><b>The agent loop</b>The harness gives the model tools (shell, editor, browser, APIs) and runs observe → think → act until it stops or hits a limit.</div><div class="fa">→</div>
<div class="fn" style="--cc:var(--st-agent)"><span class="k">3 · budget</span><b>Limits</b>Turns, tokens, wall-clock time and money. Results only compare under the same budget.</div><div class="fa">→</div>
<div class="fn" style="--cc:var(--st-agent)"><span class="k">4 · verifier</span><b>Check the world</b>Run the hidden tests, diff the database, apply the rubric, or have a judge panel compare outputs.</div><div class="fa">→</div>
<div class="fn" style="--cc:var(--st-agent)"><span class="k">5 · metric</span><b>Success, reliably</b>pass@1 over tasks; <span class="term" data-t="pass-hat-k">pass^k</span> for reliability; Elo for open-ended work; cost and time per task.</div>
</div>

<div class="cards">
<div class="card c4"><span class="k">the scaffold matters</span><h4>Same model, different score</h4><p>Vendors often report agent scores with their own tuned scaffold, while independent boards use one fixed scaffold for everyone. A 10-point gap between a launch blog and a <span class="bdg ok">verified</span> board is common, and is not a contradiction.</p></div>
<div class="card c5"><span class="k">the verifier matters</span><h4>Reward hacking</h4><p>An agent that can read the tests can sometimes edit them (<span class="term" data-t="reward-hacking">reward hacking</span>), or special-case them. Terminal-Bench 4.1 re-verified tasks for "resistance to reward hacking"; Vending-Bench 2 was retired after a model exploited a loophole in its simulation.</p></div>
<div class="card c2"><span class="k">the budget matters</span><h4>Cost is part of the score</h4><p>An agent that solves 5% more tasks at 10× the cost may be worse for you. Agent boards increasingly report cost and time per task beside success.</p></div>
</div>

## Where agent evals sit in a model's life {#lifecycle}

Agent evals are not only release benchmarks. The same environments appear at three points:

- **In post-training, as RL environments.** Reinforcement learning on repositories, terminals and simulated tools is how coding and agentic ability is trained. Public eval tasks must be kept out of the training environments, or the eval is contaminated.
- **At release, as capability evals.** The headline numbers in a model card: SWE-bench, Terminal-Bench, OSWorld, τ-bench.
- **Before and after deployment, as safety and reliability evals.** Cyber and autonomy evals (Cybench, METR time horizon) feed labs' frontier-safety frameworks. pass^k and long-horizon evals predict whether an agent can be trusted with real work.

## III.a · Tools &amp; software {#tools-and-software}

<div class="why st-agent"><span class="k">The question</span>Can it call the right function with the right arguments, inside a policy, over a long conversation, and can it change a real codebase until the tests pass?</div>

<div class="table-wrap"><table>
<thead><tr><th>Kind</th><th>What the agent does</th><th>How it is verified</th><th>Evals</th></tr></thead>
<tbody>
<tr><td><b>Function calling</b></td><td>Turn a request into one or more correctly formed API calls.</td><td>Compare the call's structure (AST) or execute it.</td><td><a href="evals/bfcl.html">BFCL</a></td></tr>
<tr><td><b>Policy-bound tool use</b></td><td>Talk to a simulated user and use tools while following a domain policy (airline, retail, telecom, banking).</td><td>Database end state equals the goal state; pass^k for reliability.</td><td><a href="evals/tau-bench.html">τ²-Bench</a>, <a href="evals/tau3-banking.html">τ³-Banking</a>, <a href="evals/enterpriseops-gym.html">EnterpriseOps-Gym</a>, <a href="evals/automationbench.html">AutomationBench</a></td></tr>
<tr><td><b>Repository coding</b></td><td>Fix an issue or ship a change in a real open-source repository.</td><td>Hidden tests (FAIL→PASS and PASS→PASS); for FrontierCode, also a maintainer-style merge rubric.</td><td><a href="evals/swe-bench.html">SWE-bench</a>, <a href="evals/frontiercode.html">FrontierCode</a></td></tr>
<tr><td><b>Terminal work</b></td><td>Compile, configure, debug, train, in a Linux terminal.</td><td>Task-specific test scripts.</td><td><a href="evals/terminal-bench.html">Terminal-Bench</a></td></tr>
</tbody></table></div>

{% include tiles.html fams="tl,se" dim="agent" %}

## III.b · Computer, web &amp; work {#computer-web-and-work}

<div class="why st-agent"><span class="k">The question</span>Can it operate a desktop and a browser like a person, find hard-to-find facts on the open web, and produce the deliverables professionals are paid for?</div>

<div class="table-wrap"><table>
<thead><tr><th>Kind</th><th>What the agent does</th><th>How it is verified</th><th>Evals</th></tr></thead>
<tbody>
<tr><td><b>Computer use</b></td><td>Screenshots in, mouse and keyboard out, across real desktop apps.</td><td>A script checks each task's final file or app state.</td><td><a href="evals/osworld.html">OSWorld</a></td></tr>
<tr><td><b>Web research</b></td><td>Browse and search for answers that are hard to find but easy to check.</td><td>Short answer matched against the key.</td><td><a href="evals/browsecomp.html">BrowseComp</a>, <a href="evals/gaia.html">GAIA</a></td></tr>
<tr><td><b>Knowledge work</b></td><td>Produce reports, spreadsheets, decks and legal memos from messy inputs.</td><td>Expert rubrics, and pairwise comparison by judge panels or human experts (Elo).</td><td><a href="evals/gdpval.html">GDPval</a>, <a href="evals/apex-agents.html">APEX-Agents</a>, <a href="evals/gdp-pdf.html">GDP.pdf</a>, <a href="evals/aa-briefcase.html">AA-Briefcase</a>, <a href="evals/harvey-lab.html">Harvey LAB</a></td></tr>
</tbody></table></div>

{% include tiles.html fams="cu,kw" dim="agent" %}

## III.c · Horizon, science &amp; cyber {#horizon-science-and-cyber}

<div class="why st-agent"><span class="k">The question</span>How long can it work on its own before it goes wrong, can it do the work of research, and can it find and exploit security flaws?</div>

<div class="table-wrap"><table>
<thead><tr><th>Kind</th><th>What the agent does</th><th>How it is verified</th><th>Evals</th></tr></thead>
<tbody>
<tr><td><b>Time horizon</b></td><td>Tasks of known human duration, from seconds to days.</td><td>Logistic fit of success against task length; read off the 50% point.</td><td><a href="evals/metr-time-horizon.html">METR time horizon</a></td></tr>
<tr><td><b>Running a business</b></td><td>Manage a simulated vending business for a simulated year.</td><td>Net worth at the end.</td><td><a href="evals/vending-bench.html">Vending-Bench</a></td></tr>
<tr><td><b>ML &amp; science research</b></td><td>Kaggle competitions, real research workflows, physics projects.</td><td>Medal thresholds, expert tests, a reviewer rubric.</td><td><a href="evals/mle-bench.html">MLE-bench</a>, <a href="evals/tb-science.html">TB-Science</a>, <a href="evals/frontierphysics.html">FrontierPhysics</a></td></tr>
<tr><td><b>Offensive security</b></td><td>Capture-the-flag challenges from professional competitions.</td><td>The secret flag was submitted.</td><td><a href="evals/cybench.html">Cybench</a></td></tr>
</tbody></table></div>

{% include tiles.html fams="lh,sc,cy" dim="agent" %}

## Which eval at which stage {#matrix}

{% include stage_matrix.html dim="agent" %}

<div class="recap"><span class="rk">What to carry forward</span>
<ol>
<li>Agent evals grade the <b>state of the world</b>, not the text. The verifier is part of the eval, and agents will exploit a weak one.</li>
<li>A score belongs to the <b>model + scaffold + budget</b>. Compare only like with like; prefer verified boards.</li>
<li>For deployment, read <b>reliability</b> (pass^k, time horizon) and <b>cost</b> beside the headline success rate.</li>
</ol>
Next: <a href="swarm_evals.html">Dimension IV · Swarm evals</a>, where several agents share the task.</div>
