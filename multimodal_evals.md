---
title: "Multimodal Evals: See, Read, Watch, Hear, Make"
description: "Dimension II. Where the multimodal stream forks from the text stream (separate encoders, bolt-on adapters, native early fusion, any-to-any and acting), what is trained and measured for the senses in each phase, the three clocks (training, test-time and deployment metrics), what an image costs in tokens, and the evals for images, documents, screens, video, speech, generation and robots."
wide: true
---
{%- assign D = site.data.derived -%}
{%- assign bba = site.data.aa_boards["big-bench-audio"] -%}

# Dimension II · Multimodal evals

> **The one-sentence version:** A model that can see and hear is still a language model at its core, but its senses are trained in their own ways and scored with their own metrics, at three different moments: on checkpoints while it trains, on the finished model at a fixed test-time budget, and on the live system in deployment.

This dimension covers the {{ D.by_dim.mm.size }} evals in this guide that need **an image, a page, a screen, a video or a sound** to answer, or that grade images and actions the model makes. [Dimension I](llm_evals.md) followed the text model through its three training stages. This page follows the senses through the same stages, and then one step further, into deployment, where the metrics are latency, cost and people's votes.

<div class="life life-wide" style="grid-template-columns:repeat(5,1fr)">
<span class="st-pre main"><b>encoders · native</b>Pre-training</span><span class="st-mid main"><b>adapters · resolution · video</b>Mid-training</span><span class="st-post main"><b>reasoning · grounding · making</b>Post-training</span><span class="st-agent main"><b>screens · robots</b>Agent</span><span class="main" style="--ec:var(--ink-3)"><b>arenas · latency · cost</b>Deployment</span>
</div>

<div class="callout ml" id="why-separate"><span class="ct">Why a separate dimension, if frontier models are natively multimodal?</span>Because being native changes <i>where</i> the fork happens, not <i>whether</i> it happens. In 2022 the senses were bolted onto a finished language model, so multimodal evals began in mid-training. Since the end of 2023, frontier models have been trained on text, images and audio together instead of having senses attached afterwards (Gemini, Chameleon, GPT-4o; Chameleon describes training this way "from inception"), so the senses now fork off at <b>pre-training</b>. Three things still keep them apart from Dimension I. <b>Different evidence:</b> the answer is in pixels or sound, and the metrics are different (word error rate, edit-distance similarity, click-in-box, detector checks, arena Elo). <b>Different training work:</b> encoders, resolution, frame sampling and generation have their own phases and their own failure modes. <b>Different costs:</b> a 4K screenshot can be over 10,000 <span class="term" data-t="visual-tokens">visual tokens</span>, and a voice reply is judged by how fast its first sound arrives. And every sense added has to be checked against the text skills it might damage.</div>

## Where the stream forks {#fork}

<figure class="plate life-plate">
<div class="fig">
<svg viewBox="0 0 960 400" role="img" aria-labelledby="fkT fkD" class="life-svg fork-svg">
<title id="fkT">Where the senses enter a model's life, by architecture</title>
<desc id="fkD">Five rows, oldest architecture at the top, against five phases left to right: pre-training, mid-training, post-training, agent and deployment. Row 1: encoders trained apart (CLIP 2021, Whisper 2022), evaluated alone by ImageNet zero-shot and word error rate. Row 2: bolt-on adapters (Flamingo 2022, BLIP-2 and LLaVA 2023), where the encoder joins the text model in mid-training and DocVQA, MMMU and MMMU-Pro are read. Row 3: native early fusion (Gemini 2023, Chameleon and GPT-4o 2024), where text, image and audio share one stream from the first step and Video-MME, Big Bench Audio and Video-MMMU are read. Row 4: making images, video and speech, which branches off in post-training, read by GenEval and then by the Image Arena in deployment. Row 5: acting, which branches into the agent phase, read by ScreenSpot-Pro, MKA and LIBERO, and continues into Dimension III.</desc>
<defs><marker id="fkArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--dim-agent)"/></marker></defs>
<g class="fk-col">
<rect x="210" y="14" width="170" height="24" rx="4" style="--ec:var(--st-pre)"/><text x="295" y="30">Pre-training</text>
<rect x="384" y="14" width="136" height="24" rx="4" style="--ec:var(--st-mid)"/><text x="452" y="30">Mid-training</text>
<rect x="524" y="14" width="156" height="24" rx="4" style="--ec:var(--st-post)"/><text x="602" y="30">Post-training</text>
<rect x="684" y="14" width="134" height="24" rx="4" style="--ec:var(--st-agent)"/><text x="751" y="30">Agent</text>
<rect x="822" y="14" width="126" height="24" rx="4" style="--ec:var(--ink-3)"/><text x="885" y="30">Deployment</text>
</g>
<g class="fk-grid"><line x1="382" y1="40" x2="382" y2="368"/><line x1="522" y1="40" x2="522" y2="368"/><line x1="682" y1="40" x2="682" y2="368"/><line x1="820" y1="40" x2="820" y2="368"/></g>
<g class="fk-row">
<text class="rt" x="12" y="66">1 · Encoders trained apart</text><text class="rs" x="12" y="80">CLIP 2021 · Whisper 2022</text>
<text class="rt" x="12" y="130">2 · Bolt-on adapters</text><text class="rs" x="12" y="144">Flamingo 2022 · BLIP-2, LLaVA 2023</text>
<text class="rt" x="12" y="194">3 · Native, early fusion</text><text class="rs" x="12" y="208">Gemini 2023 · Chameleon, GPT-4o 2024</text>
<text class="rt" x="12" y="258">4 · Making images, sound</text><text class="rs" x="12" y="272">generators and any-to-any models</text>
<text class="rt" x="12" y="322">5 · Acting on what it sees</text><text class="rs" x="12" y="336">screens, documents, robots</text>
</g>
<!-- row 1 -->
<path class="txt" d="M212 60 H946" opacity=".45"/>
<path class="sen" d="M212 80 H376"/><circle class="fk-mark" cx="378" cy="80" r="4.5"/>
<text class="fk-note" x="390" y="84">the encoder is evaluated alone, then reused as a part</text>
<!-- row 2 -->
<path class="txt" d="M212 124 H946"/>
<path class="sen" d="M212 144 H360 C 392 144, 402 124, 432 124"/><circle class="fk-mark" cx="432" cy="124" r="4.5"/>
<text class="fk-note" x="398" y="112">adapter joins here</text>
<!-- row 3 -->
<path class="txt" d="M212 186 H946"/><path class="sen" d="M212 193 H946"/>
<text class="fk-note" x="216" y="212">one token stream from the first step: senses are evaluated from pre-training on</text>
<!-- row 4 -->
<path class="txt" d="M212 250 H946"/><path class="sen" d="M212 257 H946"/>
<path class="out" d="M560 257 C 592 257, 604 276, 636 276 H946"/>
<text class="fk-note" x="700" y="294">images, video and speech out</text>
<!-- row 5 -->
<path class="txt" d="M212 314 H946"/><path class="sen" d="M212 321 H946"/>
<path class="act" d="M600 321 C 640 321, 650 340, 690 340 H808" marker-end="url(#fkArr)"/>
<text class="fk-note" x="826" y="344">→ Dimension III</text>
<g class="lf-tags">
<a href="evals/imagenet-zs.html"><rect x="248" y="70" width="28" height="20" rx="4" style="--ec:var(--st-pre)"/><text x="262" y="84">Zs</text></a>
<a href="evals/speech-wer.html"><rect x="304" y="70" width="28" height="20" rx="4" style="--ec:var(--st-pre)"/><text x="318" y="84">Wr</text></a>
<a href="evals/docvqa.html"><rect x="446" y="114" width="28" height="20" rx="4" style="--ec:var(--st-mid)"/><text x="460" y="128">Dq</text></a>
<a href="evals/mmmu.html"><rect x="482" y="114" width="28" height="20" rx="4" style="--ec:var(--st-mid)"/><text x="496" y="128">Mu</text></a>
<a href="evals/mmmu-pro.html"><rect x="588" y="114" width="28" height="20" rx="4" style="--ec:var(--st-post)"/><text x="602" y="128">Mx</text></a>
<a href="evals/imagenet-zs.html"><rect x="262" y="180" width="28" height="20" rx="4" style="--ec:var(--st-pre)"/><text x="276" y="194">Zs</text></a>
<a href="evals/video-mme.html"><rect x="438" y="180" width="28" height="20" rx="4" style="--ec:var(--st-mid)"/><text x="452" y="194">Vm</text></a>
<a href="evals/big-bench-audio.html"><rect x="566" y="180" width="28" height="20" rx="4" style="--ec:var(--st-post)"/><text x="580" y="194">Au</text></a>
<a href="evals/video-mmmu.html"><rect x="610" y="180" width="28" height="20" rx="4" style="--ec:var(--st-post)"/><text x="624" y="194">Vu</text></a>
<a href="evals/big-bench-audio.html"><rect x="871" y="180" width="28" height="20" rx="4" style="--ec:var(--st-post)"/><text x="885" y="194">Au</text></a>
<a href="evals/geneval.html"><rect x="652" y="266" width="28" height="20" rx="4" style="--ec:var(--st-post)"/><text x="666" y="280">Ge</text></a>
<a href="evals/image-arena.html"><rect x="871" y="266" width="28" height="20" rx="4" style="--ec:var(--st-post)"/><text x="885" y="280">Ia</text></a>
<a href="evals/screenspot-pro.html"><rect x="588" y="306" width="28" height="20" rx="4" style="--ec:var(--st-post)"/><text x="602" y="320">Ss</text></a>
<a href="evals/mka.html"><rect x="716" y="330" width="28" height="20" rx="4" style="--ec:var(--st-agent)"/><text x="730" y="344">Mk</text></a>
<a href="evals/libero.html"><rect x="756" y="330" width="28" height="20" rx="4" style="--ec:var(--st-agent)"/><text x="770" y="344">Lb</text></a>
</g>
<g class="fk-key">
<path class="txt" d="M212 382 H240"/><text x="246" y="386">text (Dimension I)</text>
<path class="sen" d="M360 382 H388"/><text x="394" y="386">senses in (Dimension II)</text>
<path class="out" d="M530 382 H558"/><text x="564" y="386">senses out</text>
<path class="act" d="M650 382 H678"/><text x="684" y="386">actions (Dimension III)</text>
</g>
</svg>
</div>
<figcaption><b>Where the senses enter.</b> Each row is a way of building a multimodal model, oldest at the top; each tag is an eval card, placed in the phase where it is mainly read. Moving down the rows, the fork moves left: from a separate encoder, to an adapter in mid-training, to one stream from the first step. Native models did not make multimodal evals unnecessary; they moved them earlier and added new ones at the end, for what the model makes and does.</figcaption>
</figure>

The four steps in the figure, with the papers that mark them:

1. **Encoders trained apart.** <span class="term" data-t="contrastive-pretraining">Contrastive pre-training</span> (CLIP, 2021) produced image encoders that know the names of things, tested by <span class="term" data-t="zero-shot-classification">zero-shot classification</span>. Whisper (2022) did the same for speech with 680,000 hours of transcribed audio, tested by <span class="term" data-t="wer">word error rate</span>. These encoders are still evaluated on their own before anyone builds on them.
2. **Bolt-on adapters.** Flamingo (April 2022) bridged "powerful pretrained vision-only and language-only models"; BLIP-2 (January 2023) did it with frozen encoders and frozen LLMs and a small Querying Transformer between them; LLaVA (April 2023) connected a vision encoder to an LLM and tuned the whole thing on generated visual instructions. In this design the <span class="term" data-t="adapter">adapter</span> is trained in what is now called mid-training, so that is where the first vision evals are read.
3. **Native, early fusion.** Gemini (December 2023) introduced a family of models for "image, audio, video, and text understanding". Chameleon (May 2024) described itself as "early-fusion token-based mixed-modal" and trained that way "from inception". The GPT-4o system card (2024) says it is "trained end-to-end across text, vision, and audio". With <span class="term" data-t="early-fusion">early fusion</span>, the senses share the token stream from the start of training, so their evals start in pre-training too.
4. **Making and acting.** The same models now output images and speech (Chameleon generates images; GPT-4o "generates any combination of text, audio, and image outputs"), and they use what they see to act: clicking on screens, working through drawings, moving robot arms (<span class="term" data-t="vla">VLAs</span>). Their evals reach into post-training, deployment and the agent phase of Dimension III.

## What is trained, and what is measured, in each phase {#phases}

The phases are the ones in [the Big Picture](big_picture.md). What changes for a multimodal model is what each phase does to the senses, and so which metric is read.

<div class="table-wrap"><table>
<thead><tr><th>Phase</th><th>What is trained for the senses</th><th>What is measured</th><th>Metric</th><th>Evals</th></tr></thead>
<tbody>
<tr><td><b>Pre-training · encoders</b></td><td>A <span class="term" data-t="vision-encoder">vision encoder</span> on image–caption pairs; a speech encoder on transcribed audio.</td><td>Does the encoder know things, and match them to words?</td><td>Zero-shot top-1; WER on a dev set</td><td><a href="evals/imagenet-zs.html">ImageNet zero-shot</a>, <a href="evals/speech-wer.html">Word error rate</a></td></tr>
<tr><td><b>Pre-training · native</b></td><td>The whole model on interleaved text, image and audio tokens.</td><td>Is each modality learning, and is text still on track?</td><td>Loss per modality; small captioning, VQA and WER probes; text benchmarks</td><td>Probes drawn from <a href="evals/docvqa.html">DocVQA</a>, <a href="evals/speech-wer.html">WER</a>; text suites from Dimension I</td></tr>
<tr><td><b>Mid-training · alignment</b></td><td>On the bolt-on path, the adapter between encoder and LLM, then the two together.</td><td>Can the language model use what the encoder sees? Did text skills survive?</td><td>Multiple-choice accuracy; text regression</td><td><a href="evals/mmmu.html">MMMU</a>, <a href="evals/realworldqa.html">RealWorldQA</a>; text <a href="evals/mmlu-pro.html">MMLU-Pro</a></td></tr>
<tr><td><b>Mid-training · resolution, documents, video</b></td><td>More visual tokens per image, OCR and document data, video frames, longer context.</td><td>Can it read small text? Can it follow a long video?</td><td><span class="term" data-t="anls">ANLS</span>; accuracy by video length</td><td><a href="evals/docvqa.html">DocVQA</a>, <a href="evals/video-mme.html">Video-MME</a></td></tr>
<tr><td><b>Post-training</b></td><td>Multimodal instruction data; RL on checkable visual answers; <span class="term" data-t="grounding">grounding</span> data; RL for generators.</td><td>Reasoning about figures; learning from video; finding the button; following an image prompt; reasoning by voice.</td><td>Accuracy; pass^3; click-in-box; detector pass rate</td><td><a href="evals/mmmu-pro.html">MMMU-Pro</a>, <a href="evals/vials-aa.html">VIALS-AA</a>, <a href="evals/video-mmmu.html">Video-MMMU</a>, <a href="evals/screenspot-pro.html">ScreenSpot-Pro</a>, <a href="evals/geneval.html">GenEval</a>, <a href="evals/big-bench-audio.html">Big Bench Audio</a></td></tr>
<tr><td><b>Agent</b></td><td>The model acts on screens, files and robots, in a loop.</td><td>Does the job get done when the facts are visual?</td><td>Weighted rubric (WSR); success rate</td><td><a href="evals/mka.html">MKA</a>, <a href="evals/libero.html">LIBERO</a>; <a href="evals/osworld.html">OSWorld</a> in Dimension III</td></tr>
<tr><td><b>Deployment</b></td><td>Nothing: the live system is measured as it is served.</td><td>Do people prefer it? Is it fast and cheap enough?</td><td>Elo; WER per provider; <span class="term" data-t="time-to-first-audio">time to first audio</span>; $ per hour</td><td><a href="evals/image-arena.html">Image Arena</a>, <a href="evals/speech-wer.html">AA-WER</a>, <a href="evals/big-bench-audio.html">Big Bench Audio</a></td></tr>
</tbody></table></div>

## Three clocks: training, test time, deployment {#three-clocks}

The same ability is measured at three moments, for three purposes, and the numbers are not interchangeable. This guide calls them the three <span class="term" data-t="eval-clocks">clocks</span>.

- **Training clock.** Read on checkpoints, thousands of times, to make decisions: keep this data mix, stop this run, raise the resolution. It must be cheap and move smoothly, so it uses small, saturated-but-sensitive sets.
- **Test clock.** Read once on the finished model for the report or a leaderboard, at a stated <span class="term" data-t="test-time-compute">test-time budget</span>: reasoning effort, tools, image resolution, frames per video. Change the budget and the score changes.
- **Deployment clock.** Read on the live system, continuously: what people prefer, how long they wait, what it costs. Accuracy alone is no longer the measure.

<div class="table-wrap"><table class="clocks">
<thead><tr><th>Sense</th><th class="ck ck-train">Training clock · on checkpoints</th><th class="ck ck-test">Test clock · finished model, fixed budget</th><th class="ck ck-deploy">Deployment clock · live system</th></tr></thead>
<tbody>
<tr><td>Seeing</td><td>Zero-shot ImageNet top-1 on encoder checkpoints<small>CLIP 76.2% → best open encoder 85.4%</small></td><td>MMMU-Pro, VIALS-AA (pass^3, with Python to zoom)<small>VIALS-AA best 67.1%</small></td><td>MKA, with cost per task beside the score<small>cheapest on AA's board: GPT-6 Luna (max), $0.23 a task</small></td></tr>
<tr><td>Reading &amp; screens</td><td>DocVQA validation ANLS while document data is mixed in<small>launch 66.5 → ~96, human 98.1</small></td><td>ScreenSpot-Pro, with or without a zoom tool<small>tools are worth 8–11 points on its board</small></td><td>Computer-use agents in Dimension III<small>success per task, per dollar</small></td></tr>
<tr><td>Video</td><td>Video-MME on a fixed frame budget<small>a cheap check that long-video data helps</small></td><td>Video-MME and Video-MMMU at the model's frame count<small>4 frames and 1,024 frames are different tests</small></td><td>Tokens and latency per video<small>at 2 fps, an hour is 7,200 frames</small></td></tr>
<tr><td>Hearing</td><td>WER on LibriSpeech dev-clean<small>saturated at ~2–3%, still the loss-like signal</small></td><td>WER across harder test sets<small>Whisper large-v2: 2.7% on LibriSpeech test-clean, 12.8% averaged over other sets</small></td><td>AA-WER per provider, with price and speed<small>best 1.67%; Whisper large-v2 4.0%</small></td></tr>
<tr><td>Speaking</td><td>Spoken-question accuracy on held-out audio</td><td>Big Bench Audio accuracy<small>top systems 98–99.8%</small></td><td>Time to first audio, cost per hour of audio<small>GPT-4o's card: 232 ms at best, 320 ms on average</small></td></tr>
<tr><td>Making images</td><td>GenEval (detector-graded) during RL<small>a reward and an eval at once: watch for hacking</small></td><td>GenEval, prompt-following suites<small>Qwen-Image 0.87; RL-tuned models 0.91 and 0.95</small></td><td>Image and video arena Elo<small>best image model 1266 against an anchor at 1000</small></td></tr>
</tbody></table></div>

The deployment clock is easiest to see in voice. Every point below is a speech-to-speech system on Artificial Analysis's board (fetched {{ bba.fetched }}): its Big Bench Audio accuracy against its median time to first audio. Several systems are within a point of each other in accuracy and an order of magnitude apart in latency, so on this board accuracy no longer separates the leaders.

<figure class="plate"><div class="chart" data-chart="xy"></div><figcaption><b>Accuracy against waiting time.</b> Big Bench Audio score against time to first audio for {{ bba.xy.size }} systems (verified, Artificial Analysis). The line is the best accuracy available at or below each latency. Hover a point for the system's name.</figcaption></figure>
<script type="application/json" id="evData">{"xy": {{ bba.xy | jsonify }}, "xylab": {{ bba.xylab | jsonify }}}</script>

## What a picture costs at test time {#token-cost}

For a text model, test-time compute means reasoning tokens. A multimodal model has a second budget: how many <span class="term" data-t="visual-tokens">visual tokens</span> each image becomes, and how many frames each video becomes. It decides what the model can see, and what each question costs. The chart computes it for one image under three published rules: LLaVA-1.5 squeezes every image to 336 px (576 tokens); LLaVA-OneVision tiles it into 384 px crops of 729 tokens each, up to 9 crops plus an overview (7,290); Qwen2-VL keeps the native resolution, one token per 28 × 28 pixels, from 100 to 16,384 tokens.

<figure class="plate"><div class="chart" data-chart="vtok"></div><figcaption><b>How many tokens is a picture?</b> Visual tokens for one image under three encoder rules, on a log scale. Pick an image size. The token counts follow each paper's stated rule; the tile grid for AnyRes is a simplification (⌈width/384⌉ × ⌈height/384⌉ crops, capped at 9; the paper picks from a set of grids), and the target-size line is this guide's own arithmetic.</figcaption></figure>

Three things follow for evals:

- **Small things vanish at low resolution.** A ScreenSpot-Pro target averages 0.07% of a 4K screen, about 76 × 76 pixels. Squeezed into 336 px, it is under 7 pixels wide, less than one 14 px patch. No language-model reasoning can recover it, which is why the launch-time scores were so low and why zoom tools help.
- **Resolution is part of the setting.** The Qwen2-VL paper reports that upscaling small images past a minimum pixel count raises some scores, and attributes the gains to the extra computation. A score without its resolution is like a reasoning score without its effort level.
- **Video multiplies everything.** Qwen2-VL samples video at 2 frames per second and caps a video at 16,384 tokens; LLaVA-OneVision uses 196 tokens per frame for up to 32 frames (6,272). An hour-long Video-MME video is 7,200 frames at 2 fps, so every long-video score is also a statement about <span class="term" data-t="frame-sampling">frame sampling</span>.

## II.a · Images, documents and screens {#images-documents}

<div class="why st-mid"><span class="k">The question</span>Can it see the picture, read the page, and find the right pixel?</div>

Seeing starts with the encoder and ends with expert figures. ImageNet zero-shot checks the encoder; MMMU and RealWorldQA check that the language model can use it; MMMU-Pro removes the questions a model could answer without looking; VIALS-AA asks about the gels, blots and plasmid maps that life scientists read. Reading has its own line: DocVQA for scanned pages (now saturated), ScreenSpot-Pro for professional screens, and MKA for work where the key facts are in drawings and scans.

{% include tiles.html fams="vi,dc" dim="mm" %}

## II.b · Video and audio {#video-audio}

<div class="why st-mid"><span class="k">The question</span>Can it follow events across an hour, learn from a lecture, transcribe a call and reason by voice?</div>

Video-MME is the standard long-video test, split evenly into short, medium and long videos, and scored with and without subtitles. Video-MMMU asks whether watching a lecture helped, with a normalised knowledge-gain score. On the audio side, word error rate runs on all three clocks, from LibriSpeech dev-clean during training to AA-WER on real conversational and financial audio. Big Bench Audio checks reasoning on spoken questions; at the top it is close to saturated, so latency and cost now separate the systems.

{% include tiles.html fams="vd,au" dim="mm" %}

## II.c · Generation and robots {#generation-robots}

<div class="why st-post"><span class="k">The question</span>Does what it makes match the prompt, do people prefer it, and can it act on what it sees?</div>

Generation is graded two ways. During post-training, GenEval's <span class="term" data-t="detector-graded">detector checks</span> count objects, colours and positions. After release, arenas collect pairwise votes. Artificial Analysis also runs two newer generation evals where the model writes code that renders the result: [Code2Video-AA](https://artificialanalysis.ai/evaluations/code2video-aa) (HeyGen's 114 design briefs for short product videos; the model writes one HyperFrames HTML composition, which is rendered to video, and a judge model compares pairs of videos on five axes; Elo anchored at 1000, Claude Opus 5.5 (max) leads at 1536) and [AA-3D](https://artificialanalysis.ai/evaluations/aa-3d) (agents build interactive three.js pages in a GPU sandbox from a written brief, rated by blind pairwise votes; GPT-6.3 Astra (max) leads at 1360). Note the difference: one is judged by a model, the other by people. LIBERO tests VLAs that turn camera images and an instruction into robot-arm actions.

{% include tiles.html fams="gn,em" dim="mm" %}

<div class="callout pitfall" id="pitfalls"><span class="ct">Five ways a multimodal score misleads</span>
<ol>
<li><b>The setting is missing.</b> Resolution, frames, subtitles, audio and tools all move the score. Video-MME results use anything from 4 frames (Qwen-VL in the launch paper) to 1,024 (Gemini 2.5's report), and ScreenSpot-Pro results with and without a Python tool differ by 8–11 points.</li>
<li><b>The question could be answered blind.</b> MMMU-Pro dropped questions that text-only models answered; Video-MME sent back questions Gemini 1.5 Pro could answer from text alone (it then scored under 15% that way).</li>
<li><b>The scorer is not neutral.</b> WER depends on the text normaliser; ANLS forgives small OCR slips but not wrong answers; a detector can be trained against (SD3.5-M went from 0.63 to 0.95 on GenEval with RL on a GenEval-style reward; Flow-GRPO reports that a KL constraint stopped the reward hacking, where the score rises while image quality or diversity falls).</li>
<li><b>The board is self-reported.</b> ScreenSpot-Pro's leaderboard collects results from papers and model cards and marks them unverified; this guide labels such boards <i>reported · verify</i>.</li>
<li><b>Text paid for the senses.</b> Adding a modality can damage text skills, so every sense eval in mid-training should be read next to a text regression check from Dimension I.</li>
</ol></div>

## Which eval at which phase {#matrix}

Every multimodal eval in this guide, against the six phases. Word error rate is read in all four phases it can be; generation evals start in post-training.

{% include stage_matrix.html dim="mm" %}

<div class="recap"><span class="rk">What to carry forward</span>
<ol>
<li><b>Native multimodality moved the fork, not removed it.</b> Senses now enter at pre-training, so their evals start there, and new ones appear at the end for what the model makes and does.</li>
<li><b>Each sense has its own metric:</b> zero-shot top-1 for encoders, WER for speech, ANLS for documents, click-in-box for screens, detector pass rates for generation, Elo for taste, success rates for robots.</li>
<li><b>Read every number on its clock.</b> Training-clock evals are for decisions; test-clock scores need their budget (resolution, frames, tools, effort); deployment-clock metrics are latency, cost and preference.</li>
</ol>
Next: <a href="agent_evals.html">Dimension III · Agent evals</a>, where seeing and reading become acting.</div>
