---
title: "Sources & Further Reading"
description: "Every source this guide uses: the Artificial Analysis methodology and evaluation pages behind the verified leaderboards, the papers behind the methods explained on the guide pages, and every paper, repository, dataset and leaderboard cited on the 61 eval cards."
---
{%- assign D = site.data.derived -%}

# Sources &amp; Further Reading

Every number on this site carries a date and a source. <span class="bdg ok">verified · Artificial Analysis</span> leaderboards come from Artificial Analysis's evaluation pages, fetched on {{ site.aa_fetched }}. <span class="bdg rep">reported · verify</span> leaderboards come from the papers, official leaderboards, vendor announcements and aggregators listed under each eval below. Check the source before quoting a reported number: they are run under each submitter's own harness.

## Independent leaderboards and methodology {#leaderboards}

<div class="src-grid">
<div class="src c1"><span class="sk">verified boards</span><b>Artificial Analysis — Intelligence Benchmarking methodology</b>The v5.1 index composition, weights, settings, judge panels and the version changelog from v1 to v5.1.<br><a href="https://artificialanalysis.ai/methodology/intelligence-benchmarking" rel="noopener">artificialanalysis.ai/methodology/intelligence-benchmarking</a></div>
<div class="src c1"><span class="sk">verified boards</span><b>Artificial Analysis — Evaluations</b>Per-eval leaderboards with release dates and model sizes, the source of every verified tier and scatter chart.<br><a href="https://artificialanalysis.ai/evaluations" rel="noopener">artificialanalysis.ai/evaluations</a></div>
<div class="src c2"><span class="sk">independent runs</span><b>Epoch AI — Benchmarking hub</b>Independent runs and analysis of frontier benchmarks, including FrontierMath and audits of benchmark quality.<br><a href="https://epoch.ai/benchmarks" rel="noopener">epoch.ai/benchmarks</a></div>
<div class="src c2"><span class="sk">independent runs</span><b>HAL — Holistic Agent Leaderboard</b>Agent evals re-run under common scaffolds, with cost per task.<br><a href="https://hal.cs.princeton.edu/" rel="noopener">hal.cs.princeton.edu</a></div>
<div class="src c4"><span class="sk">human preference</span><b>LMArena</b>Crowd-sourced pairwise votes and Bradley–Terry ratings for text, vision and image models.<br><a href="https://lmarena.ai/leaderboard" rel="noopener">lmarena.ai/leaderboard</a></div>
<div class="src c6"><span class="sk">autonomy</span><b>METR — Measuring AI Ability to Complete Long Tasks</b>The time-horizon method and trend.<br><a href="https://arxiv.org/abs/2503.14499" rel="noopener">arxiv.org/abs/2503.14499</a></div>
</div>

## Methods explained on the guide pages {#methods}

The [Big Picture](big_picture.md), [Anatomy of an Eval](anatomy.md) and the four dimension pages draw on these.

<div class="table-wrap refs"><table>
<thead><tr><th>Topic</th><th>Source</th></tr></thead>
<tbody>
<tr><td>Few-shot log-likelihood evaluation, acc_norm</td><td><a href="https://github.com/EleutherAI/lm-evaluation-harness" rel="noopener">EleutherAI lm-evaluation-harness</a></td></tr>
<tr><td>Zero-shot chat evaluation and judges</td><td><a href="https://github.com/openai/simple-evals" rel="noopener">OpenAI simple-evals</a> · <a href="https://inspect.aisi.org.uk/" rel="noopener">UK AISI Inspect</a> · <a href="https://crfm.stanford.edu/helm/" rel="noopener">Stanford HELM</a></td></tr>
<tr><td>Agent scaffolds</td><td><a href="https://github.com/SWE-agent/mini-swe-agent" rel="noopener">mini-swe-agent</a> · <a href="https://github.com/All-Hands-AI/OpenHands" rel="noopener">OpenHands</a> · <a href="https://www.tbench.ai/" rel="noopener">Terminal-Bench and Terminus</a></td></tr>
<tr><td>pass@k and its unbiased estimator</td><td>Chen et al., <a href="https://arxiv.org/abs/2107.03374" rel="noopener">Evaluating Large Language Models Trained on Code</a> (2021)</td></tr>
<tr><td>pass^k</td><td>Yao et al., <a href="https://arxiv.org/abs/2406.12045" rel="noopener">τ-bench</a> (2024)</td></tr>
<tr><td>Bradley–Terry ratings from pairwise votes</td><td>Chiang et al., <a href="https://arxiv.org/abs/2403.04132" rel="noopener">Chatbot Arena</a> (2024) · <a href="https://lmsys.org/blog/2024-08-28-style-control/" rel="noopener">style control</a> (2024)</td></tr>
<tr><td>Crowd-BT</td><td>Chen et al., <a href="https://doi.org/10.1145/2433396.2433420" rel="noopener">Pairwise Ranking Aggregation in a Crowdsourced Setting</a> (WSDM 2013)</td></tr>
<tr><td>Error bars, paired comparisons</td><td>Miller, <a href="https://arxiv.org/abs/2411.00640" rel="noopener">Adding Error Bars to Evals</a> (2024)</td></tr>
<tr><td>Label errors and ceilings</td><td>Gema et al., <a href="https://arxiv.org/abs/2406.04127" rel="noopener">Are We Done with MMLU?</a> (MMLU-Redux, 2024)</td></tr>
<tr><td>Canary strings</td><td><a href="https://github.com/google/BIG-bench" rel="noopener">BIG-bench</a> (2022)</td></tr>
<tr><td>Mid-training as a stage</td><td>OLMo team, <a href="https://arxiv.org/abs/2501.00656" rel="noopener">2 OLMo 2 Furious</a> (2025)</td></tr>
<tr><td>Long-context extension</td><td>Peng et al., <a href="https://arxiv.org/abs/2309.00071" rel="noopener">YaRN</a> (2023)</td></tr>
<tr><td>SFT and RLHF</td><td>Ouyang et al., <a href="https://arxiv.org/abs/2203.02155" rel="noopener">InstructGPT</a> (2022)</td></tr>
<tr><td>DPO</td><td>Rafailov et al., <a href="https://arxiv.org/abs/2305.18290" rel="noopener">Direct Preference Optimization</a> (2023)</td></tr>
<tr><td>RLVR</td><td>Lambert et al., <a href="https://arxiv.org/abs/2411.15124" rel="noopener">Tülu 3</a> (2024)</td></tr>
<tr><td>New instruction constraints</td><td>Pyatkin et al., <a href="https://arxiv.org/abs/2507.02833" rel="noopener">IFBench</a> (2025)</td></tr>
<tr><td>Multimodal fork · encoders trained apart</td><td>Radford et al., <a href="https://arxiv.org/abs/2103.00020" rel="noopener">Learning Transferable Visual Models From Natural Language Supervision</a> (CLIP, 2021) · Radford et al., <a href="https://arxiv.org/abs/2212.04356" rel="noopener">Robust Speech Recognition via Large-Scale Weak Supervision</a> (Whisper, 2022)</td></tr>
<tr><td>Multimodal fork · bolt-on adapters</td><td>Alayrac et al., <a href="https://arxiv.org/abs/2204.14198" rel="noopener">Flamingo</a> (2022) · Li et al., <a href="https://arxiv.org/abs/2301.12597" rel="noopener">BLIP-2</a> (2023) · Liu et al., <a href="https://arxiv.org/abs/2304.08485" rel="noopener">Visual Instruction Tuning</a> (LLaVA, 2023)</td></tr>
<tr><td>Multimodal fork · native early fusion</td><td>Gemini Team, <a href="https://arxiv.org/abs/2312.11805" rel="noopener">Gemini: A Family of Highly Capable Multimodal Models</a> (2023) · Chameleon Team, <a href="https://arxiv.org/abs/2405.09818" rel="noopener">Chameleon: Mixed-Modal Early-Fusion Foundation Models</a> (2024) · OpenAI, <a href="https://arxiv.org/abs/2410.21276" rel="noopener">GPT-4o System Card</a> (2024; 232 ms / 320 ms audio latency)</td></tr>
<tr><td>Visual tokens per image and video</td><td>Liu et al., <a href="https://arxiv.org/abs/2310.03744" rel="noopener">Improved Baselines with Visual Instruction Tuning</a> (LLaVA-1.5, 2023) · Li et al., <a href="https://arxiv.org/abs/2408.03326" rel="noopener">LLaVA-OneVision</a> (2024) · Wang et al., <a href="https://arxiv.org/abs/2409.12191" rel="noopener">Qwen2-VL</a> (2024)</td></tr>
<tr><td>Detector-graded RL and reward hacking</td><td>Liu et al., <a href="https://arxiv.org/abs/2505.05470" rel="noopener">Flow-GRPO</a> (2025)</td></tr>
<tr><td>Generation evals that render code</td><td>Artificial Analysis, <a href="https://artificialanalysis.ai/evaluations/code2video-aa" rel="noopener">Code2Video-AA</a> and <a href="https://artificialanalysis.ai/evaluations/aa-3d" rel="noopener">AA-3D v2</a> (fetched 22 Dec 2026)</td></tr>
<tr><td>Speech boards (WER, speech-to-speech, latency)</td><td>Artificial Analysis, <a href="https://artificialanalysis.ai/speech-to-text" rel="noopener">Speech to Text</a> and <a href="https://artificialanalysis.ai/speech-to-speech" rel="noopener">Speech to Speech</a> (fetched 22 Dec 2026)</td></tr>
<tr><td>Image and video arenas</td><td>Artificial Analysis, <a href="https://artificialanalysis.ai/image/arena" rel="noopener">Image Arena</a> and <a href="https://artificialanalysis.ai/video/arena" rel="noopener">Video Arena</a> (fetched 22 Dec 2026)</td></tr>
</tbody></table></div>

## Every eval, every reference {#per-eval}

The references cited on each of the {{ D.counts.total }} eval cards, in element order. Each card's own References section has the same list, with notes.

<div class="src-grid">
{%- for s in D.order %}{% assign x = site.data.evals[s] %}{% assign st = site.data.stages | where: "id", x.stage | first %}
{% assign dm = site.data.dims | where: "id", D.dim_of[s] | first %}<div class="src st-{{ x.stage }}" style="--cc:var(--st-{{ x.stage }})"><span class="sk">№{{ x.n }} · {{ dm.roman }} · {{ st.short }}</span><b><a class="src-ev" href="evals/{{ x.slug }}.html">{{ x.name }}</a></b>
<ul class="src-refs">{% for r in x.refs %}<li><a href="{{ r[1] }}" rel="noopener">{{ r[0] }}</a></li>{% endfor %}</ul></div>
{%- endfor %}
</div>

## Related guides {#related}

<div class="src-grid">
<div class="src c3"><span class="sk">companion</span><b>The timeline guide</b>The fourteen superpowers and their levels, used on the <a href="superpowers.html">Superpowers</a> page.<br><a href="https://divine-benevolence.github.io/timeline/" rel="noopener">divine-benevolence.github.io/timeline</a></div>
<div class="src c3"><span class="sk">companion</span><b>Hardware Engineering — A Field Guide for ML Engineers</b>The design system this site is built on, and the hardware side of the same models.<br><a href="https://divine-benevolence.github.io/hardware/" rel="noopener">divine-benevolence.github.io/hardware</a></div>
</div>
