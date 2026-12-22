---
title: "Anatomy of an Eval: How One Is Actually Run"
description: "What happens when someone 'runs MMLU' or 'runs SWE-bench': the dataset, the harness, the prompt, the settings that move scores, log-likelihood versus generation, extraction, the six kinds of grader and the two that multimodal evals add, and the metrics you need before reading any eval card: accuracy, perplexity, pass@k, pass^k, Elo and Bradley–Terry, WER, ANLS and click-in-box, confidence intervals, contamination and saturation."
---

# Anatomy of an Eval

> **The one-sentence version:** An eval is a fixed set of tasks, a harness that turns each task into a prompt or an environment, a model run under stated settings, a grader that turns each output into a score, and a formula that turns the scores into one number with an error bar. Change any one of those and the number changes.

Every eval card in this guide follows the same order as this page. Read this once and every card's "How it is run", "The formula", "Metrics" and "Pass/fail gate" sections will use words you already know.

## The pipeline, end to end {#pipeline}

<div class="flow">
<div class="fn" style="--cc:var(--st-pre)"><span class="k">1 · items</span><b>Dataset</b>A frozen test split: questions with answer keys, repositories with hidden tests, or tasks with a checker.</div><div class="fa">→</div>
<div class="fn" style="--cc:var(--st-mid)"><span class="k">2 · harness</span><b>Prompt or environment</b>The harness formats each item: a template and few-shot examples, or a sandbox with tools.</div><div class="fa">→</div>
<div class="fn" style="--cc:var(--st-post)"><span class="k">3 · run</span><b>Model + settings</b>Temperature, token budget, reasoning effort, tool access, number of attempts.</div><div class="fa">→</div>
<div class="fn" style="--cc:var(--st-agent)"><span class="k">4 · grade</span><b>Extract &amp; grade</b>Pull out the final answer, then score it: match, run, judge or inspect the world.</div><div class="fa">→</div>
<div class="fn" style="--cc:var(--st-swarm)"><span class="k">5 · aggregate</span><b>Metric ± CI</b>Average over items, with a confidence interval, and put it on a leaderboard.</div>
</div>

Most arguments about a score are arguments about steps 2 to 4. Two labs can run "the same" eval on the same model and get numbers 5–10 points apart, because one used five examples in the prompt, a different extraction regex, or a lower reasoning effort. That is why this guide separates <span class="bdg ok">verified</span> boards, run by one independent lab under one harness, from <span class="bdg rep">reported</span> ones.

## 1 · The dataset {#dataset}

An eval's dataset is split like a training set, but used the other way around: the model must never have trained on the test split.

- **Dev / few-shot split.** A handful of solved examples, used only to show the model the format (MMLU has 5 per subject).
- **Validation split.** For tuning prompts and harness settings without touching the test set.
- **Test split.** The scored items. Some evals keep it **private** (HLE, FrontierMath, ARC-AGI's semi-private set), so a model can only be scored by the maintainers.
- **Canary string.** A unique random string printed inside the dataset files. If a model can complete it, the dataset leaked into its training data.

Size matters more than it looks. A 30-question exam like AIME moves by about 3.3 points per question. The [confidence-interval chart](#confidence-intervals) below shows how much noise each dataset size carries.

## 2 · The harness {#harness}

The **harness** is the program that turns dataset items into model calls and model outputs into scores. For agent evals, the part that gives the model its tools and loop is called the **scaffold** or **agent harness**.

<div class="cards">
<div class="card c1"><span class="k">question evals</span><h4>lm-evaluation-harness</h4><p>EleutherAI's harness, behind most pre-training and open-model numbers. It handles log-likelihood scoring and few-shot prompts.</p></div>
<div class="card c2"><span class="k">question &amp; agent evals</span><h4>Inspect, simple-evals, HELM</h4><p>Inspect (UK AISI), OpenAI's simple-evals and Stanford's HELM. They run chat models zero-shot, with chain-of-thought and model judges.</p></div>
<div class="card c4"><span class="k">agent scaffolds</span><h4>Terminus, mini-swe-agent, OpenHands</h4><p>The loop that lets a model read files, run commands and stop. Terminal-Bench 4.1 in the AA index uses mini-swe-agent; vendors often report with their own scaffold.</p></div>
<div class="card c6"><span class="k">independent indexes</span><h4>Artificial Analysis, Epoch, HAL</h4><p>Re-run every model under one fixed harness and publish the settings, so models can be compared fairly. See <a href="aa_index.html">the AA index</a>.</p></div>
</div>

## 3 · Prompting: zero-shot, few-shot, chain-of-thought {#few-shot-and-zero-shot}

- **Zero-shot**: the question alone, with an instruction such as "Answer with the letter of the correct option."
- **Few-shot** (for example **5-shot**): *k* solved examples come before the question. They teach the format to base models, which have never seen a chat template.
- **Chain-of-thought (CoT)**: the model writes its reasoning before the answer. Reasoning models do this internally, and the **reasoning effort** setting controls how much.
- **Chat template**: the special tokens that mark system, user and assistant turns. Using the wrong template quietly lowers scores.

Pre-training evals are almost always few-shot and scored by log-likelihood, because a base model cannot yet follow instructions. Post-training evals are zero-shot with CoT. A single eval like MMLU can be reported both ways, and the two numbers are not comparable.

## 4 · Settings that move the score {#reasoning-effort}

<div class="table-wrap">
<table>
<thead><tr><th>Setting</th><th>What it does</th><th>Typical effect</th></tr></thead>
<tbody>
<tr><td><b>Reasoning effort</b> (low · medium · high · xhigh · max)</td><td>How many thinking tokens a reasoning model may spend before answering.</td><td>Often the largest single lever: tens of points on maths and agent evals. Leaderboards list it in brackets, e.g. "(max)".</td></tr>
<tr><td><b>Temperature</b></td><td>How random sampling is. 0 = always the most likely token.</td><td>Low for single-answer evals; around 0.6–1.0 when sampling many attempts for pass@k.</td></tr>
<tr><td><b>Token / time budget</b></td><td>Maximum output tokens, or wall-clock time per task.</td><td>Answers cut off mid-reasoning are scored wrong. AA raised SciCode's timeout from 60 s to 300 s in v4.2 for exactly this reason.</td></tr>
<tr><td><b>Attempts</b></td><td>How many independent tries per item (k), and how they combine.</td><td>Decides between pass@1, pass@k and pass^k (below).</td></tr>
<tr><td><b>Tools</b></td><td>Search, code execution, a browser, a terminal.</td><td>"With tools" and "no tools" scores on HLE or GAIA are different evals in practice.</td></tr>
<tr><td><b>Resolution and frames</b> (multimodal)</td><td>How many <span class="term" data-t="visual-tokens">visual tokens</span> an image becomes; how many frames of a video the model sees.</td><td>Small text and screen targets vanish at low resolution; Video-MME results range from 4 to 1,024 frames. See <a href="multimodal_evals.html#token-cost">what a picture costs</a>.</td></tr>
</tbody>
</table>
</div>

## 5 · Two ways to get an answer {#log-likelihood-scoring}

**Log-likelihood scoring** asks the model how likely each answer option is, without generating anything. For each option $$a_j$$ the harness sums the log-probabilities of its tokens after the question $$q$$, and picks the highest:

$$
\hat{a} = \arg\max_j \sum_{t} \log P_\theta\!\left(a_{j,t} \mid q, a_{j,<t}\right)
$$

Longer options collect more negative log-probability just by being long. So harnesses also report **acc_norm**, which divides by the option's length (in characters or bytes) first. HellaSwag and ARC are usually quoted as acc_norm.

**Generation + extraction** lets the model write freely, then pulls the final answer out. The extraction can be a regex for "Answer: C", the last number in the text, a `\boxed{}` expression, or an LLM that reads the response and returns the answer. Extraction failures count as wrong answers. They are a common reason two harnesses disagree.

## 6 · Perplexity {#perplexity}

The oldest eval reads the raw model directly. **Perplexity** is the exponential of the average negative log-likelihood per token on held-out text:

$$
\mathrm{PPL} = \exp\!\left(-\frac{1}{N}\sum_{i=1}^{N}\log P_\theta(x_i \mid x_{<i})\right)
$$

A perplexity of 8 means the model is, on average, as uncertain as if it were choosing uniformly among 8 tokens. Lower is better. Perplexity only compares models that share a tokenizer, so it is used to monitor a training run or a quantised model, not to rank different models. The [WikiText card](evals/wikitext.md) works through it in full.

## 7 · The graders {#graders}

Once there is an output, something has to decide whether it is right. There are six kinds of grader, and each fails in its own way. Multimodal evals add two more (the last two rows): one for answers that are close rather than exact, and one for outputs that are pictures or positions.

<div class="table-wrap">
<table>
<thead><tr><th>Grader</th><th>How it decides</th><th>Used by</th><th>How it fails</th></tr></thead>
<tbody>
<tr><td><b>Exact / normalised match</b></td><td>Extracted answer equals the key, after normalising case, spaces and number format.</td><td>MMLU, GPQA, AIME, GSM8K</td><td>Correct answers in an unexpected format; wrong keys in the dataset.</td></tr>
<tr><td><b>Execution</b></td><td>Run the code against hidden unit tests.</td><td>HumanEval, LiveCodeBench, SciCode</td><td>Weak tests pass wrong code; flaky tests fail right code.</td></tr>
<tr><td><b>LLM-as-judge</b></td><td>A strong model compares the answer with the key, or applies a rubric.</td><td>HLE, AA-Omniscience, HealthBench, GDP.pdf</td><td>Judge bias toward its own style, length and family. AA refreshes its judge panels for this reason.</td></tr>
<tr><td><b>Human preference</b></td><td>People see two anonymous answers and vote.</td><td>LMArena, Image Arena, GDPval</td><td>Rewards style and confidence; voters are not experts in every field.</td></tr>
<tr><td><b>Environment state</b></td><td>After the agent stops, a checker inspects the sandbox: tests, files, database rows.</td><td>SWE-bench, Terminal-Bench, OSWorld, τ³</td><td>Checkers that accept a shortcut, and agents that find it (reward hacking).</td></tr>
<tr><td><b>Collective outcome</b></td><td>Score what a group of agents achieved: total reward, welfare, profit.</td><td>Melting Pot, Vending-Bench Arena</td><td>A high group score can hide one agent exploiting the rest.</td></tr>
<tr><td><b>Edit distance</b> <small>multimodal</small></td><td>Count the character or word edits between the output and the reference: <span class="term" data-t="wer">WER</span> for transcripts, <span class="term" data-t="anls">ANLS</span> for text read off a page.</td><td>Word error rate, DocVQA</td><td>Depends on the text normaliser; partial credit for a near-miss that is really a wrong answer.</td></tr>
<tr><td><b>Perception check</b> <small>multimodal</small></td><td>A fixed vision model or a geometry rule checks the output: an object detector counts what a generated image contains; a click is right if it lands in the target box.</td><td>GenEval, ScreenSpot-Pro</td><td>The detector has its own errors, and a generator can be trained to please it (<span class="term" data-t="detector-graded">detector-graded</span> RL).</td></tr>
</tbody>
</table>
</div>

## 8 · The metrics

### Accuracy, and when it is not enough {#accuracy}

**Accuracy** is the share of items scored correct: $$\mathrm{acc} = \frac{1}{n}\sum_i s_i$$ with $$s_i \in \{0,1\}$$. Two common variants:

- **Macro average**: average per category, then across categories, so small subjects count as much as big ones. MMLU's headline is a micro average over all questions; some papers report macro.
- **Penalised accuracy**: wrong answers cost points, so guessing stops paying. AA-Omniscience scores +1 for correct, −1 for incorrect and 0 for "I don't know", which is why its scores can be negative.

### pass@k {#pass-at-k}

For code and agent tasks the model gets **k** attempts, and the task counts as solved if *any* attempt passes. Generating exactly k samples gives a noisy estimate, so the standard method (from the HumanEval paper) samples $$n \ge k$$ attempts, counts the $$c$$ that pass, and computes the unbiased estimator:

$$
\text{pass@}k = \mathbb{E}_{\text{tasks}}\left[1 - \frac{\binom{n-c}{k}}{\binom{n}{k}}\right]
$$

**pass@1** is just the expected success rate of a single try, and it is the headline on nearly every modern board.

### pass^k {#pass-hat-k}

τ-bench introduced the opposite question: does the agent succeed on **all k** of k independent tries? A support agent that solves a ticket 60% of the time will annoy most customers. pass^k measures **reliability**, and it falls quickly as k grows:

$$
\text{pass}^k = \mathbb{E}_{\text{tasks}}\left[\frac{\binom{c}{k}}{\binom{n}{k}}\right] \approx p^k
$$

<figure class="plate">
<div class="chart" data-chart="passk"></div>
<div class="fig-note"></div>
<figcaption><b>Same model, two stories.</b> For one task the model solves with probability p per try: pass@k (at least one of k works) climbs toward 100%, while pass^k (all k work) falls toward zero. Drag the slider.</figcaption>
</figure>

### Elo and Bradley–Terry {#elo-and-bradley-terry}

When there is no answer key, as in "which essay is better?", evals collect **pairwise preferences** and fit a rating to each model. The **Bradley–Terry** model says the chance that model A beats model B depends only on the gap between their ratings:

$$
P(A \succ B) = \frac{1}{1 + 10^{(R_B - R_A)/400}}
$$

With this scale, a 100-point gap means the higher-rated model wins about 64% of the time, and 400 points about 91%. LMArena fits these ratings to millions of human votes and reports them with confidence intervals. GDPval-AA and AA-Briefcase have LLM judges compare model deliverables in pairs. They use **Crowd-BT**, a Bradley–Terry variant that also estimates how reliable each judge is. Ratings are only meaningful relative to an **anchor**: AA pins one named model to a fixed score (for example 1000), and every other rating is read against it.

### Time horizon {#time-horizon}

METR measures how long a task, timed by how long it takes a skilled human, an agent can complete with 50% reliability. They fit a logistic curve of success probability against the log of human task length, and read off where it crosses 50%:

$$
P(\text{success} \mid t) = \sigma\!\big(\beta\,(\log_2 h_{50} - \log_2 t)\big)
$$

The 50% horizon $$h_{50}$$ has doubled about every few months since 2019. See the [METR time-horizon card](evals/metr-time-horizon.md).

### Multimodal scores: WER, ANLS, click-in-box {#multimodal-scores}

Senses bring their own metrics. Three cover most multimodal cards. **Word error rate** counts the substitutions $$S$$, deletions $$D$$ and insertions $$I$$ needed to turn the transcript into the reference of $$N$$ words; lower is better, and it can pass 100%. **ANLS** gives each answer one minus its normalised Levenshtein distance $$\mathrm{NL}$$ to the closest of its reference answers, and zero once that distance reaches $$\tau = 0.5$$. **Click-in-box accuracy** is the share of predicted points that land inside the target's bounding box $$B_i$$.

$$
\mathrm{WER} = \frac{S + D + I}{N}
\qquad
\mathrm{ANLS} = \frac{1}{n}\sum_{i} \max_j \begin{cases} 1 - \mathrm{NL}(a_{ij}, o_i) & \mathrm{NL} < \tau \\ 0 & \text{otherwise} \end{cases}
\qquad
\mathrm{acc} = \frac{1}{n}\sum_i \mathbb{1}\big[(x_i, y_i) \in B_i\big]
$$

Each is read on three clocks: on checkpoints while training, on the finished model at a stated resolution and frame count, and on the live system with latency and cost beside it. See [Dimension II](multimodal_evals.md#three-clocks) and the cards for [word error rate](evals/speech-wer.html), [DocVQA](evals/docvqa.html) and [ScreenSpot-Pro](evals/screenspot-pro.html).

## 9 · Error bars {#confidence-intervals}

A score on n items is an estimate. If the model's true accuracy is $$p$$, the standard error of the measured accuracy is $$\sqrt{p(1-p)/n}$$, and a 95% confidence interval is about $$\pm 1.96$$ standard errors:

$$
\mathrm{CI}_{95\%} \approx \hat{p} \pm 1.96\sqrt{\frac{\hat{p}(1-\hat{p})}{n}}
$$

<figure class="plate">
<div class="chart" data-chart="ci"></div>
<figcaption><b>How much of a lead is real?</b> The half-width of a 95% confidence interval, in accuracy points, against the number of items in the test set. Blue dots are real evals from this guide. A 2-point lead on GPQA Diamond's 198 questions is noise; on MMLU-Pro's 12,032 it is not. Drag the slider to change the true accuracy.</figcaption>
</figure>

Two practical rules follow. Re-run small evals several times and report the mean; AA repeats its small sets for this reason. And when comparing two models on the *same* items, use a **paired** test, which is much tighter than comparing two separate intervals.

## 10 · Contamination {#contamination}

If test items, or their answers, were in the training data, the score measures memory and not ability. This is **contamination**. Defences, roughly from weakest to strongest:

1. **Canary strings** and crawl filters that try to keep public test sets out of training data.
2. **Perturbation checks**: rewrite the numbers or reorder the options. A large drop suggests memorisation.
3. **Live or rolling sets**: add new problems after each model's training cutoff (LiveCodeBench, AIME by year, the "Pro" refreshes).
4. **Private test sets** held by the maintainers (HLE, FrontierMath, ARC-AGI semi-private, SWE-Bench Pro's commercial subset).

## 11 · Saturation and ceilings {#saturation}

An eval is **saturated** when the best models score so close to its ceiling that the differences between them are within noise. The ceiling is usually *below* 100%. Every dataset has wrong or ambiguous keys, so the true maximum is 100% minus the label-error rate. Audits found errors in several percent of MMLU questions, and in a larger share of a few subjects. Above about 90%, a model can only gain by matching the dataset's mistakes.

The gate on each eval card shows where chance, human experts and the state of the art sit, so you can see at a glance how much room is left.

<div class="recap"><span class="rk">Reading any eval number: a checklist</span>
<ol>
<li><b>Which split and how many items?</b> Small sets carry several points of noise.</li>
<li><b>Which harness, prompt and extraction?</b> Few-shot log-likelihood and zero-shot CoT are different evals.</li>
<li><b>Which settings?</b> Reasoning effort, tools, attempts and budget.</li>
<li><b>Which grader?</b> Exact match, tests, a judge (which one?) or the state of a sandbox.</li>
<li><b>Which metric?</b> pass@1, pass@k or pass^k; Elo relative to which anchor.</li>
<li><b>Verified or reported?</b> Independent re-runs beat launch-day tables.</li>
<li><b>Is it saturated or contaminated?</b> Check the gate and the eval's status.</li>
</ol></div>
