---
title: "01 — Wikitext Perplexity"
---

[← Back to Table of Contents](./README.md)

# 01 — Wikitext Perplexity

## Introduction

**Wikitext Perplexity** is one of the most fundamental and widely-reported evaluation metrics for autoregressive language models. It measures how well a language model predicts the next token in a sequence of curated, long-form Wikipedia text. A model that assigns high probability to the correct next token at each step achieves low perplexity; a model that is frequently "surprised" by the actual next token achieves high perplexity.

> **Source lab**: Salesforce Research — Stephen Merity, Caiming Xiong, James Bradbury, and Richard Socher.
>
> **Paper**: *"Pointer Sentinel Mixture Models"* (2016) — introduced the WikiText-2 and WikiText-103 benchmark datasets as replacements for the aging Penn Treebank.

**Primary metric**: **Perplexity (PPL)** — **lower is better**.

**What Perplexity means**: Perplexity is the exponentiated average negative log-likelihood of the test set tokens. Intuitively, a perplexity of $X$ means the model is, on average, as uncertain as if it were choosing uniformly among $X$ tokens at every step.

- When $\text{PPL} = 1$, the model is perfectly confident and always correct — it assigns probability 1.0 to every actual next token.
- When $\text{PPL} = V$ (the vocabulary size), the model is no better than random guessing.
- For WikiText-2, typical state-of-the-art values range from roughly 3 to 30 depending on model size:
  - **GPT-2 Small (124M)**: ~29.4 PPL
  - **LLaMA-3-8B**: ~6.1 PPL
  - **LLaMA-3-70B**: ~3.1 PPL

<div class="diagram">
<div class="diagram-title">Wikitext Perplexity at a Glance</div>
<div class="diagram-grid cols-2">
  <div class="diagram-card accent">
    <div class="card-title">Dataset Source</div>
    <div class="card-desc">WikiText-2 / WikiText-103 — long-form Wikipedia articles curated by Salesforce Research (2016)</div>
  </div>
  <div class="diagram-card green">
    <div class="card-title">Metric</div>
    <div class="card-desc">Perplexity (PPL) — exponentiated average negative log-likelihood per token</div>
  </div>
  <div class="diagram-card purple">
    <div class="card-title">Direction</div>
    <div class="card-desc">Lower is better ↓ — perfect model achieves PPL = 1.0</div>
  </div>
  <div class="diagram-card orange">
    <div class="card-title">Typical Range</div>
    <div class="card-desc">GPT-2 Small: ~29 · 7–8B models: ~5–6 · 70B+ models: ~3–4 on WikiText-2</div>
  </div>
</div>
</div>

---

## Formula & Intuition

### The Core Formula

Given a sequence of $N$ tokens $x_1, x_2, \ldots, x_N$, the perplexity of a language model is:

$$
\text{PPL} = \exp\!\left( -\frac{1}{N} \sum_{i=1}^{N} \log p(x_i \mid x_{<i}) \right)
$$

where $p(x_i \mid x_{<i})$ is the probability the model assigns to token $x_i$ given all preceding tokens $x_1, \ldots, x_{i-1}$.

### Step-by-Step Breakdown

1. **For each token $x_i$**, the model outputs a probability distribution over the entire vocabulary $V$. This distribution is obtained by applying softmax to the raw logits: $p(\cdot \mid x_{<i}) = \text{softmax}(\mathbf{z}_i)$ where $\mathbf{z}_i \in \mathbb{R}^{|V|}$.

2. **We look up the probability** assigned to the *actual* next token $x_i$ in that distribution. This gives us a single scalar $p(x_i \mid x_{<i}) \in (0, 1]$.

3. **Take the logarithm** of that probability. Since $p(x_i \mid x_{<i}) \leq 1$, we have $\log p(x_i \mid x_{<i}) \leq 0$ — it is always non-positive. The negative sign in the formula flips this to a positive quantity (the *negative log-likelihood*, or NLL).

4. **Average over all $N$ tokens**. This gives the mean NLL (or equivalently, the cross-entropy loss):

   $$
   \bar{H} = -\frac{1}{N} \sum_{i=1}^{N} \log p(x_i \mid x_{<i})
   $$

5. **Exponentiate** to get back to a "branching factor" interpretation. The exponentiation converts from log-space back to a multiplicative scale, giving us the effective number of equally-likely choices:

   $$
   \text{PPL} = \exp(\bar{H}) = e^{\bar{H}}
   $$

### Cross-Entropy Equivalence

Perplexity is directly related to the cross-entropy $H(p, q)$ between the true data distribution $p$ and the model distribution $q$:

$$
\text{PPL} = \exp\!\big(H(p, q)\big) \quad \text{(using natural log)}
$$

$$
\text{PPL} = 2^{H(p, q)} \quad \text{(using log base 2)}
$$

Both formulations are equivalent — the choice of log base only changes the numeric value of $H$, not the final PPL:

$$
\exp(H_{\text{nat}}) = 2^{H_{\text{bit}}} = b^{H_{\log_b}}
$$

### Bits-per-Character (BPC) vs. Bits-per-Word vs. Nats-per-Token

These are all different ways to express the same underlying quantity — the average information content of a prediction:

| Measure | Log Base | Unit | Conversion |
|---------|----------|------|------------|
| **Nats-per-token** | $e$ (natural log) | nats | This is $\bar{H}$ as defined above. $\text{PPL} = \exp(\bar{H})$ |
| **Bits-per-token** (or bits-per-word) | $2$ | bits | $\bar{H}_{\text{bits}} = \bar{H}_{\text{nats}} / \ln 2$. $\text{PPL} = 2^{\bar{H}_{\text{bits}}}$ |
| **Bits-per-character (BPC)** | $2$ | bits/char | Bits-per-token divided by average characters per token. Used for character-level models. |

> **Key insight**: When comparing models, nats-per-token or bits-per-token are additive and comparable; perplexity is multiplicative. A drop from 10 PPL to 5 PPL is *much* more significant than a drop from 100 PPL to 95 PPL, even though the absolute difference is larger in the second case.

### Tensor Shapes at the Formula Level

For a concrete model like LLaMA-3-8B (vocab size 128,256):

- **Logits**: `(batch_size, seq_len, vocab_size)` — e.g., `(1, 2048, 128256)`
- **Log-probabilities** = `log_softmax(logits)`: same shape `(1, 2048, 128256)`
- **Per-token log-prob**: for each position $i$, we index `log_probs[0, i, target_token_id]` to extract a single scalar $\log p(x_i \mid x_{<i})$
- **Sum** of $N$ scalars → single scalar (total NLL)
- **Mean** → single scalar (average NLL)
- **Exponentiate** → single scalar (PPL)

---

## Dataset Details

### Quantitative Overview

| Variant | Train Tokens | Valid Tokens | Test Tokens | Articles | Vocab Size |
|---------|-------------|-------------|-------------|----------|-----------|
| WikiText-2 | 2.09M | 217K | 245K | 720 | 33K |
| WikiText-103 | 103.2M | 217K | 245K | 28,595 | 267K |

> **Note**: WikiText-2 and WikiText-103 share the **same** validation and test sets. WikiText-103 simply has a much larger training set (more Wikipedia articles). For evaluation purposes, both give the same PPL when using the test split.

### Dataset Variants

There are four configurations available on Hugging Face:

| Config Name | Type | Description |
|------------|------|-------------|
| `wikitext-2-raw-v1` | Raw (untokenized) | Preserves original case, punctuation, and formatting. **Recommended for modern LLMs.** |
| `wikitext-103-raw-v1` | Raw (untokenized) | Same as above, larger training set. |
| `wikitext-2-v1` | Word-level tokenized | Pre-tokenized with `<unk>` for rare words. **Not recommended for modern models.** |
| `wikitext-103-v1` | Word-level tokenized | Same as above, larger training set. |

**Always use the "raw" versions** (`wikitext-2-raw-v1` or `wikitext-103-raw-v1`) for modern subword tokenizers (BPE, SentencePiece, Unigram). The word-level "v1" versions replace rare tokens with `<unk>`, which modern BPE tokenizers do not produce — leading to artificially deflated perplexity because the model never has to predict rare words.

### Qualitative Characteristics

WikiText articles are long-form Wikipedia articles that preserve:

- **Paragraph structure**: full paragraphs with natural sentence boundaries
- **Section headers**: marked with `=` signs (e.g., `= = Section Title = =`)
- **Lists and formatting**: bulleted lists, numbered items
- **Rare words and entities**: proper nouns, technical terms, foreign words — a major advantage over Penn Treebank which was limited to Wall Street Journal text
- **Natural language**: more diverse and representative of general English than PTB

### Loading the Dataset

```python
from datasets import load_dataset

# Recommended: raw version for modern tokenizers
dataset = load_dataset("wikitext", "wikitext-2-raw-v1", split="test")

# Each example is a text string (a line from the articles)
print(dataset[0])  # {'text': ''}
print(dataset[1])  # {'text': ' = Valkyria Chronicles III = \n'}
```

> **Hugging Face dataset identifier**: `wikitext` with configs `wikitext-2-raw-v1`, `wikitext-103-raw-v1`, `wikitext-2-v1`, `wikitext-103-v1`.

---

## Tensor Shapes at Every Stage

This section walks through the **complete evaluation pipeline** with concrete tensor shapes at every step. Understanding these shapes is essential for implementing and debugging perplexity evaluation correctly.

```
Step 1: Load text
  raw_text: str  # e.g., len = 287,646 characters for WikiText-2 test

Step 2: Tokenize
  input_ids: (1, total_tokens)  # e.g., (1, 245000) — but too long for one forward pass

Step 3: Chunk into windows
  For stride-based evaluation with max_length=2048, stride=2048:
    chunk_0: input_ids[:, 0:2048]       → (1, 2048)
    chunk_1: input_ids[:, 2048:4096]    → (1, 2048)
    ...
    chunk_k: input_ids[:, k*2048:(k+1)*2048] → (1, 2048) or smaller for last chunk

Step 4: Forward pass (per chunk)
  Input:  input_ids  → (1, seq_len)  e.g., (1, 2048)

  Embedding layer:
    token_embeds: (1, 2048, hidden_dim)  e.g., (1, 2048, 4096) for LLaMA-3-8B

  Through transformer layers:
    hidden_states: (1, 2048, 4096)  — same shape through all 32 layers

  LM head (linear projection to vocabulary):
    logits: (1, 2048, vocab_size)  e.g., (1, 2048, 128256)

Step 5: Compute loss
  Shift logits and labels (causal LM convention):
    shift_logits: (1, 2047, 128256)   # positions 0..2046 predict tokens at 1..2047
    shift_labels: (1, 2047)            # ground truth tokens at positions 1..2047

  Cross-entropy per token:
    token_losses: (2047,)              # one loss value per predicted token

  Mean loss for this chunk:
    chunk_loss: scalar (float)         # mean of the 2047 per-token losses

Step 6: Aggregate across all chunks
  total_nll: scalar  = sum of all (chunk_loss × num_tokens_in_chunk)
  total_tokens: int  = total number of tokens evaluated across all chunks
  avg_nll: scalar    = total_nll / total_tokens

  PPL = exp(avg_nll): scalar (float)
```

### Shape Transformation Walkthrough

**Step 1 → 2 (Tokenization)**: The raw text string is converted to integer token IDs via the model's tokenizer. A string of ~288K characters becomes ~245K token IDs (the ratio depends on the tokenizer — LLaMA-3's BPE averages ~1.17 characters per token for English Wikipedia text). The result is a 1D tensor of shape `(1, T)` where `T` ≈ 245,000.

**Step 2 → 3 (Chunking)**: The full sequence is too long for a single forward pass (most models have a max context of 2048–8192 tokens, and even if they support longer contexts, memory is a constraint). We split the sequence into overlapping or non-overlapping windows of size `max_length`. Each chunk has shape `(1, max_length)` except possibly the last chunk which may be shorter.

**Step 3 → 4 (Forward pass)**: Each chunk goes through the full transformer. The embedding layer maps each token ID to a dense vector of dimension `hidden_dim` (4096 for LLaMA-3-8B). This shape is maintained through all transformer layers (attention + FFN). Finally, the LM head projects from `hidden_dim` back to `vocab_size`, producing logits of shape `(1, seq_len, vocab_size)`.

**Step 4 → 5 (Loss computation)**: For causal language modeling, position $i$ predicts position $i+1$. We "shift" the logits and labels: `shift_logits = logits[:, :-1, :]` and `shift_labels = labels[:, 1:]`. This removes one position, giving shapes `(1, 2047, 128256)` and `(1, 2047)`. Cross-entropy loss is computed per token, yielding a vector of 2047 loss values, which is then averaged to a scalar.

**Step 5 → 6 (Aggregation)**: We weight each chunk's mean loss by the number of tokens it evaluated (to handle stride overlap masking and the last shorter chunk correctly), then divide by total tokens to get the overall mean NLL. A single `exp()` call converts to PPL.

---

## Evaluation Procedure (Pseudocode)

The following pseudocode details the standard sliding-window perplexity evaluation procedure. This is the approach used by HuggingFace Transformers and most evaluation frameworks.

```
function compute_wikitext_perplexity(model, tokenizer, dataset, max_length, stride):
    # Step 1: Concatenate all test examples into a single string.
    # WikiText test set contains ~4,358 lines (some empty). Joining them
    # produces a single long document for evaluation.
    text = concatenate all test examples (joining with "\n\n")
    
    # Step 2: Tokenize the full text into a single long sequence.
    input_ids = tokenizer.encode(text)  # shape: (1, T)
    T = input_ids.shape[1]
    
    total_nll = 0.0
    total_tokens = 0
    prev_end_loc = 0
    
    # Step 3: Slide a window of size max_length across the token sequence.
    for begin_loc in range(0, T, stride):
        end_loc = min(begin_loc + max_length, T)
        
        # The number of NEW tokens to evaluate in this window.
        # For the first window, trg_len = end_loc (all tokens are new).
        # For subsequent windows with overlap, trg_len = stride.
        trg_len = end_loc - prev_end_loc
        
        input_chunk = input_ids[:, begin_loc:end_loc]  # (1, chunk_len)
        target_chunk = input_chunk.clone()
        
        # Mask tokens in the overlap region that were already evaluated
        # in the previous window. Setting to -100 tells CrossEntropyLoss
        # to ignore these positions.
        target_chunk[:, :-trg_len] = -100  # ignore already-evaluated tokens
        
        with no_grad():
            outputs = model(input_chunk, labels=target_chunk)
            # outputs.loss: scalar — mean NLL over non-masked tokens
            # outputs.logits: (1, chunk_len, vocab_size)
            neg_log_likelihood = outputs.loss
        
        # Accumulate: loss × number of valid (non-masked) tokens
        num_valid = (target_chunk != -100).sum()
        total_nll += neg_log_likelihood * num_valid
        total_tokens += num_valid
        
        prev_end_loc = end_loc
        if end_loc == T:
            break
    
    # Step 4: Compute final perplexity
    avg_nll = total_nll / total_tokens
    ppl = exp(avg_nll)
    return ppl
```

> **Why the overlap masking matters**: When `stride < max_length`, the beginning of each window overlaps with the end of the previous window. Without masking, those overlapping tokens would be counted twice — once with less context (at the start of the previous window) and once with more context (at the start of the current window). The masking ensures each token is evaluated exactly once, and specifically with the *maximum available* context.

---

## Reference Implementation

### HuggingFace Transformers — Sliding Window Perplexity

This implementation is based on the [official HuggingFace perplexity guide](https://huggingface.co/docs/transformers/perplexity):

```python
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from datasets import load_dataset


def compute_perplexity(
    model_id: str = "meta-llama/Llama-3.1-8B",
    dataset_name: str = "wikitext",
    dataset_config: str = "wikitext-2-raw-v1",
    split: str = "test",
    max_length: int = 2048,
    stride: int = 512,
    device: str = "cuda",
    dtype: torch.dtype = torch.bfloat16,
) -> float:
    """
    Compute perplexity on WikiText using sliding window evaluation.

    Based on HuggingFace's perplexity evaluation guide:
    https://huggingface.co/docs/transformers/perplexity
    """
    # Load model and tokenizer
    tokenizer = AutoTokenizer.from_pretrained(model_id)
    model = AutoModelForCausalLM.from_pretrained(
        model_id, torch_dtype=dtype, device_map=device
    )
    model.eval()

    # Load and concatenate dataset
    dataset = load_dataset(dataset_name, dataset_config, split=split)
    text = "\n\n".join(dataset["text"])
    encodings = tokenizer(text, return_tensors="pt")
    input_ids = encodings.input_ids.to(device)  # (1, total_tokens)

    seq_len = input_ids.size(1)
    print(f"Total tokens: {seq_len}")

    nlls = []
    prev_end_loc = 0

    for begin_loc in range(0, seq_len, stride):
        end_loc = min(begin_loc + max_length, seq_len)
        trg_len = end_loc - prev_end_loc  # number of new tokens to evaluate

        input_chunk = input_ids[:, begin_loc:end_loc]  # (1, chunk_len)
        target_ids = input_chunk.clone()
        target_ids[:, :-trg_len] = -100  # mask already-evaluated tokens

        with torch.no_grad():
            outputs = model(input_chunk, labels=target_ids)
            # outputs.loss: scalar — mean NLL over non-masked tokens
            # outputs.logits: (1, chunk_len, vocab_size)
            neg_log_likelihood = outputs.loss

        nlls.append(neg_log_likelihood * trg_len)

        prev_end_loc = end_loc
        if end_loc == seq_len:
            break

    ppl = torch.exp(torch.stack(nlls).sum() / end_loc)
    return ppl.item()


if __name__ == "__main__":
    ppl = compute_perplexity()
    print(f"Perplexity: {ppl:.2f}")
```

### lm-eval-harness (EleutherAI) — CLI

The [lm-evaluation-harness](https://github.com/EleutherAI/lm-evaluation-harness) is the most widely-used standardized framework. Running WikiText perplexity is a single command:

```bash
# Using lm-eval-harness
lm_eval --model hf \
    --model_args pretrained=meta-llama/Llama-3.1-8B,dtype=bfloat16 \
    --tasks wikitext \
    --batch_size 1 \
    --output_path results/
```

This runs the `wikitext` task group, which evaluates word-level and byte-level perplexity on WikiText. The output includes `word_perplexity` and `byte_perplexity` metrics.

> **Tip**: For reproducible comparisons, always pin the `lm-eval` version and report the exact command used. Different versions may use slightly different stride or preprocessing settings.

---

## Caveats & Pitfalls

This is the most critical section for understanding perplexity evaluation. Subtle implementation choices can swing PPL by 0.5–2.0 points — enough to completely change model rankings.

### 1. Token-by-Token vs. Chunked (Strided) Evaluation

<div class="compare">
<div class="compare-side left">

**Token-by-Token (Full Context)**

- For each token position $i$, the model sees **all** previous tokens $x_0, \ldots, x_{i-1}$
- This is the **theoretical gold standard** — every token gets maximum context
- Requires $T$ forward passes (one per token) or one enormous forward pass over the full sequence
- Computationally infeasible: $O(T^2)$ attention for the full sequence, or $O(T)$ forward passes each costing $O(T)$ — either way, extremely slow
- Even in a single full-context pass, the very first tokens see almost no context and may inflate PPL

</div>
<div class="compare-side right">

**Chunked (Strided Window)**

- Split text into chunks of `max_length` (e.g., 2048 tokens)
- With `stride = max_length` (non-overlapping): each token sees at most `max_length - 1` prior tokens
- Tokens at the **start** of each chunk have very little context → higher loss → **inflated PPL**
- With `stride < max_length` (overlapping): tokens in the overlap region benefit from prior context, and only the **new** tokens contribute to loss
- More accurate but slower (more forward passes needed)

</div>
</div>

**Quantitative Impact**: Using `stride = max_length` gives PPL approximately 0.5–1.0 higher than `stride = 1` on WikiText-2 for 7B-class models. A stride of 512 with `max_length = 2048` is a widely used practical compromise.

| Strategy | Stride | Forward Passes (T=100K, max_len=2048) | PPL Accuracy | Speed |
|----------|--------|----------------------------------------|-------------|-------|
| Full context | 1 | ~100,000 | Best (gold standard) | Extremely slow |
| Overlapping | 512 | ~195 | Very good | Moderate |
| Non-overlapping | 2048 | ~49 | Good (slightly inflated) | Fast |

### 2. Prefill vs. Decode — Is It Applicable?

- PPL evaluation is **entirely prefill** — you are **NOT** doing autoregressive decoding or text generation.
- The model processes each chunk in a single forward pass (prefill mode), computing logits for all positions simultaneously via parallelized self-attention.
- This means PPL benchmarks **do not use the KV-cache**. There is no sequential token-by-token generation happening.
- PPL evaluation is therefore **much faster per-token** than autoregressive generation, because all positions in a chunk are computed in parallel.
- **Implication**: Perplexity does not measure "generation quality." A model with excellent PPL could still generate poorly if the sampling strategy (temperature, top-k, top-p) is misconfigured. PPL measures the model's *probability assignments*, not its *generated outputs*.

### 3. Sequence Length (seq_len / max_length)

- The `max_length` parameter **must** be ≤ the model's maximum context length (positional encoding range).
- Using `max_length` > model's trained context → **positional encoding errors**, producing garbage results (nonsensical logits).
- Using `max_length` < model's context → the model **cannot leverage its full context window**, which **will inflate PPL** because predictions have less conditioning information.
- Common choices: 1024 (GPT-2), 2048, 4096, 8192 (modern models).
- **Critical for fair comparisons**: always use the **same** `max_length` and `stride` when comparing models. Using `max_length=4096` for one model and `max_length=2048` for another is an apples-to-oranges comparison.
- LLaMA-3 supports 8192 (base) and up to 128K (extended); evaluating it with `max_length=2048` disadvantages it relative to shorter-context models that were specifically optimized for that window size.

### 4. Speed of Execution

- **WikiText-2 test set**: ~245K tokens — a relatively small dataset by modern standards.
- With `max_length=2048, stride=2048`: approximately 120 forward passes. Takes **30–60 seconds** on a single A100 for a 7B model.
- With `max_length=2048, stride=512`: approximately 480 forward passes. Takes **2–4 minutes** on a single A100 for a 7B model.
- WikiText-103 test set is the **same** as WikiText-2 test set (~245K tokens), so evaluation speed is identical.
- This is one of the **fastest** evals to run — considerably faster than MMLU (~14K questions requiring few-shot prompts), HumanEval (164 code generation problems), or MMMU (multimodal reasoning).
- **Bottleneck**: purely GPU compute in prefill mode. No generation overhead, no sampling, no multi-turn interaction.

### 5. Common Time Taken

| Model Size | Device | max_len=2048, stride=2048 | max_len=2048, stride=512 |
|-----------|--------|---------------------------|-------------------------|
| 1–3B | A100 80GB | ~15–30s | ~1–2 min |
| 7–8B | A100 80GB | ~30–60s | ~2–4 min |
| 13B | A100 80GB | ~1–2 min | ~4–8 min |
| 70B | 2×A100 80GB | ~3–5 min | ~10–20 min |

### 6. Other Important Caveats

<div class="diagram">
<div class="diagram-title">Common Pitfalls Checklist</div>
<div class="diagram-grid cols-3">
  <div class="diagram-card orange">
    <div class="card-title">Tokenizer Dependence</div>
    <div class="card-desc">PPL values are ONLY comparable between models using the same tokenizer. Different tokenizers produce different numbers of tokens for the same text, making PPL values fundamentally incomparable across tokenizer families.</div>
  </div>
  <div class="diagram-card cyan">
    <div class="card-title">Dataset Version</div>
    <div class="card-desc">Always use "raw" versions (wikitext-2-raw-v1) for modern models. The word-level versions use &lt;unk&gt; for rare tokens, which modern BPE tokenizers never produce.</div>
  </div>
  <div class="diagram-card teal">
    <div class="card-title">Empty Lines</div>
    <div class="card-desc">WikiText contains empty lines between articles. Some implementations strip these, others preserve them. This affects token count and therefore PPL.</div>
  </div>
  <div class="diagram-card pink">
    <div class="card-title">BOS Token</div>
    <div class="card-desc">Some tokenizers prepend a beginning-of-sequence token. Whether it is included or excluded from evaluation affects the total token count and PPL.</div>
  </div>
  <div class="diagram-card yellow">
    <div class="card-title">Float Precision</div>
    <div class="card-desc">FP16 vs BF16 vs FP32 can affect PPL by ~0.01–0.1 due to numerical precision differences in softmax and log computations.</div>
  </div>
  <div class="diagram-card green">
    <div class="card-title">Batch Size</div>
    <div class="card-desc">For PPL evaluation, batch_size should be 1 to avoid padding effects. If batching is used, padding tokens must be properly masked in both inputs and targets.</div>
  </div>
</div>
</div>

**Tokenizer dependence in detail**: Consider two models — Model A with a 32K BPE vocabulary and Model B with a 128K BPE vocabulary. For the same WikiText-2 test text, Model A might tokenize it into 260K tokens while Model B produces 230K tokens. Even if both models achieve the same bits-per-character, their per-token PPL values will differ because they are averaging over a different number of (differently-sized) tokens. To make a truly fair comparison, use **bits-per-byte** or **bits-per-character** instead of raw PPL.

**Empty lines**: The WikiText dataset contains many empty lines (separating sections and articles). These tokenize to just a newline character. Whether you join examples with `"\n\n"` or `""` or strip empty lines can shift the token count by several hundred, leading to small but measurable PPL differences.

**BOS token**: LLaMA tokenizers prepend `<s>` (token ID 1) by default. GPT-2 tokenizers do not add a BOS token. This single-token difference changes the denominator of the PPL calculation and slightly alters the conditioning for the first real token.

**Float precision**: The softmax operation is numerically sensitive. BF16 has less mantissa precision than FP32, which can cause slight differences in the probability distribution and therefore in the log-likelihood computation. For rigorous comparisons, use the same dtype across all models.

---

## Leaderboard Reference

The following tables provide representative WikiText-2 perplexity scores from published results and community benchmarks. All values are **approximate** and depend on exact evaluation settings (stride, max_length, dataset version, float precision, tokenizer).

### Small Models (<7B)

| Model | Params | WikiText-2 PPL | max_len | Notes |
|-------|--------|---------------|---------|-------|
| GPT-2 Small | 124M | 29.41 | 1024 | Original paper |
| GPT-2 Medium | 355M | 22.76 | 1024 | Original paper |
| GPT-2 Large | 774M | 19.93 | 1024 | Original paper |
| GPT-2 XL | 1.5B | 18.34 | 1024 | Original paper |
| Phi-2 | 2.7B | ~9.7 | 2048 | Microsoft |
| Gemma-2-2B | 2.6B | ~10.1 | 2048 | Google |
| LLaMA-2-7B | 7B | ~5.5 | 4096 | Meta |
| LLaMA-3-8B | 8B | ~6.1 | 2048 | Meta (reported) |
| Mistral-7B | 7.2B | ~5.3 | 2048 | Mistral AI |

### Medium Models (<30B)

| Model | Params | WikiText-2 PPL | max_len | Notes |
|-------|--------|---------------|---------|-------|
| LLaMA-2-13B | 13B | ~5.0 | 4096 | Meta |
| Mistral-Small (22B) | 22B | ~4.2 | 2048 | Mistral AI |

### Large Models (30B+)

| Model | Params | WikiText-2 PPL | max_len | Notes |
|-------|--------|---------------|---------|-------|
| LLaMA-2-70B | 70B | ~3.3 | 4096 | Meta |
| LLaMA-3-70B | 70B | ~3.1 | 2048 | Meta |
| Qwen-2.5-72B | 72B | ~3.4 | 2048 | Alibaba |

> **Important**: These values should not be compared directly across rows if the `max_len` or stride differ. The GPT-2 results use `max_len=1024` (the model's maximum), while LLaMA results use 2048 or 4096. Re-running all models with identical settings is necessary for apples-to-apples comparison.

---

## Configurability

### Key Configuration Options

| Parameter | Typical Values | Impact on PPL | Impact on Speed |
|-----------|---------------|---------------|-----------------|
| `max_length` | 512, 1024, 2048, 4096 | Lower max_length → higher (worse) PPL | Lower → faster per chunk |
| `stride` | 1, 512, 1024, max_length | Lower stride → lower (better) PPL | Lower → more chunks → slower |
| `dtype` | float32, bfloat16, float16 | Minimal impact (~0.01–0.1 PPL) | float16/bf16 faster on GPU |
| `dataset_config` | wikitext-2-raw-v1, wikitext-103-raw-v1 | Different datasets → different PPL values | Both have same test set size |
| `batch_size` | 1 | Should always be 1 for PPL | Larger batch not beneficial for sequential PPL |

### How `max_length` Affects Results

- **Longer `max_length` = more context for each prediction = lower PPL.** The model can condition on more prior tokens, improving its predictions.
- If `max_length` **exceeds** the model's positional encoding range → **catastrophic failure**. The model will produce meaningless logits for positions beyond its trained range. For RoPE-based models (LLaMA, Mistral), this manifests as rapidly degrading quality beyond the trained context length.
- **Diminishing returns**: going from `max_length=512` to `max_length=2048` helps substantially (PPL drops by 1–3 points for 7B models). Going from 2048 to 8192 helps only marginally (~0.1–0.3 PPL improvement), because most useful context for next-token prediction is in the recent few hundred tokens.

### How `stride` Affects Results

- **`stride = max_length`** (non-overlapping chunks): Fastest. Tokens at the beginning of each chunk have minimal context, slightly inflating PPL.
- **`stride = 1`**: Every token (except those in the first window) gets the full `max_length` of prior context. Gold-standard accuracy, but extremely slow — about `max_length` times more forward passes than non-overlapping.
- **`stride = max_length // 4`** (e.g., 512 for `max_length=2048`): A widely-used practical compromise. The overlap region (`max_length - stride` = 1536 tokens) provides substantial context for tokens at the start of each new window.
- **Rule of thumb**: the overlap region (`max_length - stride`) gives "free" context — it is processed by the model but does not contribute to the loss. Only the last `stride` tokens of each window are counted.

<div class="diagram">
<div class="diagram-title">Stride vs. Accuracy vs. Speed Trade-Off</div>
<div class="diagram-grid cols-3">
  <div class="diagram-card green">
    <div class="card-title">stride = max_length</div>
    <div class="card-desc">Non-overlapping. Fastest execution (~49 passes for 100K tokens). Slightly inflated PPL. Best for quick iteration.</div>
  </div>
  <div class="diagram-card accent">
    <div class="card-title">stride = max_length / 4</div>
    <div class="card-desc">Overlapping. Moderate speed (~195 passes). Very accurate PPL. The standard choice for published results.</div>
  </div>
  <div class="diagram-card purple">
    <div class="card-title">stride = 1</div>
    <div class="card-desc">Maximally overlapping. Extremely slow (~100K passes). Gold-standard PPL. Only for definitive measurements.</div>
  </div>
</div>
</div>

---

## Applicability

### When to Use Wikitext Perplexity

<div class="diagram">
<div class="diagram-title">Good Use Cases for WikiText PPL</div>
<div class="diagram-grid cols-2">
  <div class="diagram-card green">
    <div class="card-title">Comparing Base Models</div>
    <div class="card-desc">Comparing pre-trained (non-instruct) models trained on similar data distributions and using similar tokenizers. PPL is an excellent discriminator here.</div>
  </div>
  <div class="diagram-card green">
    <div class="card-title">Pre-Training Progress</div>
    <div class="card-desc">Tracking loss curves during pre-training. PPL on a held-out WikiText set provides a stable, fast signal for whether training is progressing.</div>
  </div>
  <div class="diagram-card green">
    <div class="card-title">Quantization Quality</div>
    <div class="card-desc">Measuring the impact of quantization (GPTQ, AWQ, GGUF) on model quality. PPL degradation is a quick, reliable signal.</div>
  </div>
  <div class="diagram-card green">
    <div class="card-title">Regression Testing</div>
    <div class="card-desc">Sanity-checking fine-tuned models — PPL should not increase dramatically on general text after domain fine-tuning.</div>
  </div>
</div>
</div>

### When NOT to Use Wikitext Perplexity

<div class="diagram">
<div class="diagram-title">Poor Use Cases for WikiText PPL</div>
<div class="diagram-grid cols-2">
  <div class="diagram-card orange">
    <div class="card-title">Instruct / Chat Models</div>
    <div class="card-desc">PPL on raw Wikipedia text does not measure instruction-following ability. Instruct-tuned models may even have higher PPL on WikiText due to distributional shift.</div>
  </div>
  <div class="diagram-card orange">
    <div class="card-title">Cross-Tokenizer Comparison</div>
    <div class="card-desc">Models with different tokenizers produce different token counts for the same text, making PPL values fundamentally incomparable without normalization to bits-per-byte.</div>
  </div>
  <div class="diagram-card orange">
    <div class="card-title">Specialized Domains</div>
    <div class="card-desc">Code models, math models, and medical models should be evaluated on domain-specific text. WikiText PPL measures general English Wikipedia modeling, not domain expertise.</div>
  </div>
  <div class="diagram-card orange">
    <div class="card-title">Sole Quality Metric</div>
    <div class="card-desc">Never rely on PPL alone. Low PPL does not guarantee good downstream task performance. Always combine with task-specific benchmarks like MMLU, HumanEval, etc.</div>
  </div>
</div>
</div>

---

## Common Eval Sources

- **[lm-eval-harness](https://github.com/EleutherAI/lm-evaluation-harness)** (EleutherAI): `lm_eval --tasks wikitext` — the most widely adopted standardized evaluation framework. Supports word-level and byte-level perplexity. Used by the Open LLM Leaderboard.
- **[HuggingFace evaluate](https://huggingface.co/docs/evaluate/)**: `evaluate.load("perplexity")` — a simpler, more Pythonic API for quick perplexity measurement. Wraps the same sliding-window logic.
- **Custom scripts**: Using HuggingFace Transformers directly (as shown in the [Reference Implementation](#reference-implementation) section above). Offers the most control over stride, max_length, and preprocessing.
- **[Open LLM Leaderboard](https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard)**: The original v1 leaderboard included perplexity-based metrics. The v2 leaderboard dropped perplexity in favor of harder reasoning benchmarks (MMLU-Pro, GPQA, etc.), but many model cards still report WikiText PPL from v1.

---

## Links & References

### Papers

- [Pointer Sentinel Mixture Models](https://arxiv.org/abs/1609.07843) — Merity, Xiong, Bradbury, Socher (2016). The paper that introduced the WikiText-2 and WikiText-103 datasets.
- [Language Models are Unsupervised Multitask Learners](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf) — Radford et al. (2019). The GPT-2 paper that established WikiText PPL baselines still widely cited today.

### Dataset

- [WikiText on Hugging Face](https://huggingface.co/datasets/wikitext) — all four configurations available for direct download.
- [Original WikiText page](https://www.salesforce.com/research/datasets/wikitext/) — Salesforce Research's official dataset page.

### Evaluation Frameworks

- [lm-eval-harness](https://github.com/EleutherAI/lm-evaluation-harness) — EleutherAI's comprehensive LLM evaluation framework.
- [HuggingFace Perplexity Guide](https://huggingface.co/docs/transformers/perplexity) — official tutorial on computing perplexity with sliding windows.

### Leaderboards

- [Open LLM Leaderboard](https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard) — HuggingFace's community leaderboard for open-source LLMs.

---

[← Back to Table of Contents](./README.md) · **Next: [02 — MMLU →](./02_mmlu.md)**

---

*Last updated: April 2026*
