---
title: "LLM Evals: Pre-, Mid- and Post-Training"
description: "Dimension I. What happens to a language model in pre-training, mid-training and post-training, the kinds of training inside each stage, and which evals check each one: perplexity and cloze probes, knowledge and maths suites, long-context checks, instruction following, preference arenas and frontier exams. Multimodal evals fork off into Dimension II."
---
{%- assign D = site.data.derived -%}

# Dimension I · LLM evals

> **The one-sentence version:** A language model is built in three stages: pre-training (learn the language and the world), mid-training (sharpen and extend), and post-training (become a helpful, honest assistant that reasons). Each stage has its own evals, because each stage changes something different, and a test that is perfect for one stage is useless for the next.

This dimension covers the {{ D.by_dim.llm.size }} evals that score **the text model on its own**: no tools, no loop, just a question and an answer. Evals that need an image, a video or a sound have their own stream, [Dimension II · Multimodal](multimodal_evals.md), which forks off here and runs through the same stages. The [Big Picture](big_picture.md) placed them on a model's life; this page opens each stage up into the kinds of training that happen inside it, and pairs each kind with the evals that check it.

<div class="life life-wide">
<span class="st-pre main"><b>Stage I.a</b>Pre-training</span><span class="st-mid main"><b>Stage I.b</b>Mid-training</span><span class="st-post main"><b>Stage I.c</b>Post-training</span><span class="dim-mm" style="--ec:var(--dim-mm)"><b>Dimension II</b>Multimodal</span><span class="st-agent"><b>Dimension III</b>Agents</span><span class="st-swarm"><b>Dimension IV</b>Swarms</span><span><b>after release</b>Deployment</span>
</div>

## I.a · Pre-training {#pre-training}

<div class="why st-pre"><span class="k">The question</span>Is the base model soaking up language, facts and patterns, and is this training run healthy?</div>

Pre-training is next-token prediction on trillions of tokens: web pages, books, code, papers. It uses most of a model's training compute. Nothing here produces an assistant. The output is a <span class="term" data-t="base-model">base model</span> that continues text, and the evals must be able to read a model that cannot yet follow instructions. That is why pre-training evals use **perplexity** and **log-likelihood scoring** with few-shot prompts ([Anatomy §5–6](anatomy.md#log-likelihood-scoring)).

<div class="table-wrap"><table>
<thead><tr><th>Kind of pre-training work</th><th>What it changes</th><th>What the evals check</th><th>Evals</th></tr></thead>
<tbody>
<tr><td><b>The main run</b></td><td>Everything: the model learns grammar, facts, code and patterns of reasoning.</td><td>Loss is falling smoothly; no divergence or loss spikes; benchmark curves rise with compute.</td><td><a href="evals/wikitext.html">WikiText</a>, <a href="evals/lambada.html">LAMBADA</a>, <a href="evals/hellaswag.html">HellaSwag</a></td></tr>
<tr><td><b>Data-mix ablations</b></td><td>Small proxy models trained on different blends of web, code, maths and books, to choose the recipe.</td><td>Which mix gives the best downstream score per token. These need evals that are smooth and sensitive even at small scale.</td><td><a href="evals/hellaswag.html">HellaSwag</a>, <a href="evals/arc.html">ARC</a>, <a href="evals/mmlu.html">MMLU</a> (as cloze)</td></tr>
<tr><td><b>Scaling-law runs</b></td><td>A ladder of model sizes, to predict how the big run will turn out.</td><td>Whether loss and benchmark scores follow the predicted curve.</td><td><a href="evals/wikitext.html">WikiText</a> loss, <a href="evals/mmlu.html">MMLU</a></td></tr>
<tr><td><b>Early capability probes</b></td><td>Checks that reasoning and code ability are starting to appear.</td><td>Few-shot maths and code, scored by exact match and unit tests.</td><td><a href="evals/gsm8k.html">GSM8K</a>, <a href="evals/humaneval.html">HumanEval</a></td></tr>
</tbody></table></div>

{% include tiles.html stages="pre" dim="llm" %}

<div class="callout ml"><span class="ct">Why these evals, and not harder ones?</span>A pre-training checkpoint scores near chance on GPQA or AIME, so those evals give no signal about whether this checkpoint is better than the last one. Pre-training teams pick evals whose score <i>moves smoothly</i> with compute, such as HellaSwag, ARC and MMLU in cloze form, even after those evals are saturated for finished models. "Saturated" on a leaderboard and "useful" in a training run are different things.</div>

## I.b · Mid-training {#mid-training}

<div class="why st-mid"><span class="k">The question</span>Did the new skill arrive, and did the old ones survive?</div>

Mid-training is the shorter phase between pre-training and post-training, and it has become a separate stage since 2024. The learning rate is annealed while high-quality data is up-weighted. Then the model is given abilities that pre-training did not cover. Every one of these is a risk: stretching the context window can damage short-context skills, and attaching a vision encoder can make the text model worse. So mid-training evals come in pairs: one for the new skill, and one for **regression** on the old ones.

<div class="table-wrap"><table>
<thead><tr><th>Kind of mid-training</th><th>What it changes</th><th>The eval for the new skill</th><th>The regression check</th></tr></thead>
<tbody>
<tr><td><b>Annealing on high-quality data</b></td><td>The learning rate decays while curated maths, code and reasoning data is up-weighted.</td><td><a href="evals/mmlu-pro.html">MMLU-Pro</a>, <a href="evals/math-500.html">MATH-500</a>, <a href="evals/gsm8k.html">GSM8K</a></td><td><a href="evals/mmlu.html">MMLU</a>, <a href="evals/hellaswag.html">HellaSwag</a></td></tr>
<tr><td><b>Long-context extension</b></td><td>The context window grows from a few thousand tokens to 128k–1M+ (by rescaling position encodings and training on long documents).</td><td><a href="evals/ruler.html">RULER</a> at 4k → 128k+</td><td>Short-context suites and <a href="evals/wikitext.html">perplexity</a></td></tr>
<tr><td><b>Vision and other senses</b> <small>→ Dimension II</small></td><td>On the bolt-on path, an image or audio encoder is attached and aligned here; native models already saw images in pre-training. Either way the senses are scored in <a href="multimodal_evals.html#phases">Dimension II</a>.</td><td><a href="evals/mmmu.html">MMMU</a>, <a href="evals/docvqa.html">DocVQA</a>, <a href="evals/video-mme.html">Video-MME</a></td><td>Text-only <a href="evals/mmlu-pro.html">MMLU-Pro</a>: the text skills must survive</td></tr>
<tr><td><b>Multilingual data</b></td><td>More non-English data, to spread knowledge across languages.</td><td><a href="evals/global-mmlu-lite.html">Global-MMLU-Lite</a></td><td>English <a href="evals/mmlu.html">MMLU</a></td></tr>
<tr><td><b>Reasoning traces</b></td><td>Long chain-of-thought data mixed in, to prepare the model for RL in post-training.</td><td><a href="evals/math-500.html">MATH-500</a>, <a href="evals/gsm8k.html">GSM8K</a> with CoT</td><td>Knowledge suites</td></tr>
</tbody></table></div>

{% include tiles.html stages="mid" dim="llm" %}

## I.c · Post-training {#post-training}

<div class="why st-post"><span class="k">The question</span>Does the assistant follow instructions, reason through hard problems, tell the truth, and do people prefer it?</div>

Post-training turns the base model into the assistant people use. It is now several stages, each with its own training signal, so it has the largest share of LLM evals. Evals here **generate** answers zero-shot, often with long reasoning, and grade them by exact match, code execution, model judges or human votes.

<div class="table-wrap"><table>
<thead><tr><th>Kind of post-training</th><th>What it changes</th><th>Evals that check it</th></tr></thead>
<tbody>
<tr><td><b>Supervised fine-tuning (SFT)</b></td><td>Imitating curated conversations: the chat format, following instructions, refusing harmful requests.</td><td><a href="evals/ifeval.html">IFEval</a>, <a href="evals/ifbench.html">IFBench</a></td></tr>
<tr><td><b>Preference tuning</b> (<span class="term" data-t="rlhf">RLHF, DPO</span>)</td><td>A reward model or pairwise preferences push the model toward answers people like.</td><td><a href="evals/lmarena.html">LMArena</a> Elo; style-controlled win rates</td></tr>
<tr><td><b>RL with verifiable rewards</b> (<span class="term" data-t="rlvr">RLVR</span>)</td><td>Reinforcement learning on problems with checkable answers: maths, code, science. This is what creates "reasoning models".</td><td><a href="evals/aime-2025.html">AIME</a>, <a href="evals/frontiermath.html">FrontierMath</a>, <a href="evals/livecodebench.html">LiveCodeBench</a>, <a href="evals/scicode.html">SciCode</a>, <a href="evals/gpqa.html">GPQA</a>, <a href="evals/critpt.html">CritPt</a></td></tr>
<tr><td><b>Frontier exams</b></td><td>No single training method. These test whether the whole recipe has reached expert level on questions written to resist it.</td><td><a href="evals/hle.html">HLE</a>, <a href="evals/hle-diamond.html">HLE-Diamond</a>, <a href="evals/arc-agi.html">ARC-AGI</a></td></tr>
<tr><td><b>Truthfulness &amp; calibration</b></td><td>Training to say "I don't know" instead of guessing, and to stay accurate in high-stakes domains.</td><td><a href="evals/aa-omniscience.html">AA-Omniscience</a>, <a href="evals/healthbench.html">HealthBench</a></td></tr>
<tr><td><b>Long-context reasoning</b></td><td>Reasoning over very long inputs, beyond simple retrieval.</td><td><a href="evals/aa-lcr.html">AA-LCR</a></td></tr>
<tr><td><b>Multimodal reasoning</b> <small>→ Dimension II</small></td><td>Thinking about images, not just describing them; RL on checkable visual answers.</td><td><a href="evals/mmmu-pro.html">MMMU-Pro</a>, <a href="evals/vials-aa.html">VIALS-AA</a>, <a href="evals/video-mmmu.html">Video-MMMU</a></td></tr>
</tbody></table></div>

{% include tiles.html stages="post" dim="llm" %}

<div class="callout pitfall"><span class="ct">Post-training can game its own evals</span>When a training signal and an eval measure the same thing, training on one inflates the other. Instruction-following scores rise when the training data contains IFEval-like constraints, which is why IFBench introduced 58 new constraint types. Arena scores rise with longer, friendlier answers, which is why LMArena added style control. Treat a post-training eval as trustworthy only if the training team could not easily optimise for it.</div>

## Which eval at which stage {#matrix}

Every LLM eval in this guide, against the six phases. Many are run in more than one phase: MMLU is a pre-training probe, a mid-training regression check and a post-training baseline.

{% include stage_matrix.html dim="llm" %}

<div class="recap"><span class="rk">What to carry forward</span>
<ol>
<li><b>Pre-training</b> evals read probabilities, so they can score a base model. Choose them for smoothness, not difficulty.</li>
<li><b>Mid-training</b> evals come in pairs: the new skill, and a regression check on the old ones.</li>
<li><b>Post-training</b> evals grade generated answers. Each kind of training (SFT, preference, RLVR, calibration) has its own eval, and its own way of gaming it.</li>
</ol>
Next: <a href="multimodal_evals.html">Dimension II · Multimodal evals</a>, where the stream forks: the same stages, for a model that sees and hears.</div>
