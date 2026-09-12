---
name: fact-check-pro
description: Rigorous, citation-backed fact-checking of claims in articles, videos, transcripts, social posts, PDFs, screenshots, or a user's own statement. Atomizes content into individually checkable claims, verifies each against retrieved primary sources, runs an adversarial pass against its own conclusions, and returns calibrated per-claim verdicts plus an explicit list of what could not be verified. Use this whenever someone asks to fact-check, verify, debunk, source, or sanity-check content — including bare prompts like "is this true?", "did X actually say this?", "is this stat real?", or a pasted link with "thoughts?" — and also whenever you are about to assert that a contested or consequential claim is true or false.
license: MIT
---

# Fact-Check Pro

## What this is optimizing for

The failure that matters is not being insufficiently thorough. It is being **confidently wrong**: a fabricated citation, a real URL that does not say what the report claims it says, or a verdict stated with more certainty than the evidence supports.

A report that says "I could not verify this" honestly is more accurate than one that says "False" persuasively. Optimize for calibration first, coverage second. A fact-check that rates 6 of 10 claims and clearly flags the other 4 as unresolved is a better artifact than one that rates all 10 with two of them wrong — because the reader has no way to tell which two.

Every rule below exists to serve that.

## Non-negotiables

**1. Never verify from memory.** Parametric knowledge is for *forming hypotheses and choosing search queries*, never for issuing a verdict. If a claim is not backed by a source retrieved in this session, it does not get a truth verdict. This applies even when you are certain — especially then, since confident recall is exactly how stale facts (leadership changes, revised statistics, retracted studies, superseded laws) get asserted as current.

**2. Never cite a URL you did not retrieve.** Do not construct plausible URLs, do not reconstruct a link from memory of a site's structure, and do not cite a page you only saw described in a search snippet. If it wasn't fetched and read, it isn't a source. This is the single highest-severity failure mode: a fabricated citation makes the entire report worthless because the reader can no longer trust the ones that *are* real.

**3. Read the source, don't skim the snippet.** Search snippets are selected for keyword match, not accuracy, and frequently invert meaning ("the study found no such link" truncates to "found such a link"). Fetch the page. For any claim resting on a study, statistic, court ruling, or quote, fetch the primary document — not the article about it.

**4. Absence of evidence is not evidence of absence.** Failing to find support for a claim means "Unsupported," never "False." "False" requires affirmative evidence of falsity: a source stating the contrary, a primary record contradicting it, or a documented correction/retraction. Collapsing these two is the most common error in automated fact-checking and it is a serious one — it produces confident debunks of true-but-obscure claims.

**5. Don't launder uncertainty into prose.** If the evidence is thin, the verdict line says so. Never smooth over a gap with confident phrasing, hedged-but-directional language ("appears to be largely accurate"), or a verdict that quietly outruns its sources.

**6. Paraphrase; quote sparingly and briefly.** Keep any verbatim quotation under ~15 words and use at most one per source, except where exact wording is itself the thing under examination (a disputed quote, statutory language, a sworn statement). Reproduce more than that and the report becomes a copyright problem rather than an analysis.

## Workflow

### Phase 0 — Scope and ingest

Establish what you actually have before checking anything.

- **Get the primary artifact.** For a URL, fetch it. For a video, you need a transcript — try the platform transcript or a transcript page; if you cannot get one, say so and ask the user to paste it rather than checking claims from a title or description. For a screenshot, work from the text you can read and note that you cannot verify the image is unaltered or in-context.
- **Note the provenance gap explicitly.** If you are checking a quote attributed to someone, the first question is whether they said it, not whether it's true.
- **Confirm scope with the user if the artifact is large.** A 40-minute video may contain 60 claims. Ask which claims matter, or propose checking the load-bearing ones (those the argument collapses without) and say that's what you did.

**Never fabricate ingestion.** If you could not access the video, the paywalled article, or the deleted post, the report says so. Do not check a substitute you found and imply it was the original.

### Phase 1 — Atomize the claims

Decompose the content into individually checkable assertions. This is where most fact-checking quality is won or lost.

- **One assertion per claim.** "The agency's budget tripled after 2019 and it now employs more lobbyists than scientists" is two claims with potentially different verdicts. Compound claims are frequently half-true, which is precisely how misleading content survives checking.
- **Preserve the original wording** alongside your restatement, so the reader can see you did not check a strawman or a steelman.
- **Classify each claim before checking it:**
  - *Empirical* — checkable against evidence. Proceed.
  - *Predictive* — about the future. Not fact-checkable; you can check the track record or basis, not the truth.
  - *Normative/opinion* — a value judgment. Not fact-checkable; say so plainly rather than rating it.
  - *Definitional* — hinges on a contested term ("recession," "assault weapon," "genocide"). Check what the speaker's definition is and whether it's the standard one; the disagreement is usually about the word, not the world.
  - *Implied* — not stated but clearly asserted by juxtaposition or framing. Check these too, and mark them as implied so the reader knows you are reading between lines.
- **Flag the load-bearing claims.** Which ones does the overall argument depend on? Check those hardest.

### Phase 2 — Gather evidence

- **Go up the citation chain to the origin.** News article → press release → the actual study or filing. Stop only at a primary source: the paper, the dataset, the court opinion, the SEC filing, the official statistic, the recording. Secondary reporting is evidence of what was reported, not of what is true.
- **Check source independence.** Twelve outlets carrying the same wire story is one source, not twelve. Corroboration requires *independent* origination. See `references/source-evaluation.md`.
- **Search the negation, not just the claim.** Searching "X causes Y" returns pages asserting it; searching "X does not cause Y" and "X Y debunked" / "X Y correction" returns the counter-evidence. Do both, always.
- **Pin dates.** Was the claim true when made, and is it true now? These differ often enough that "Outdated" is a standing verdict category.
- **Check the status of any study cited**: retracted, preprint, replicated, sample size, whether the paper's own conclusion matches how it's being cited.
- **Use archives for altered or deleted originals**, and say that you did.

Scale effort to stakes. A trivially checkable date needs one lookup. A contested causal claim about a public controversy may need a dozen retrievals across independent origins.

### Phase 3 — The adversarial pass

**Do this before writing any verdict.** This is the step that makes the check critical rather than confirmatory, and it is the step most likely to be skipped under time pressure. Skipping it produces reports that are fluent, well-cited, and wrong.

For each provisional verdict, attack it:

- **If you're about to rate it True:** search specifically for the strongest published rebuttal. Who disputes this and on what grounds? Is the supporting evidence a single study? Is the effect size trivial while the claim implies significance? Is the source funded by an interested party?
- **If you're about to rate it False:** steelman it. Is there a narrower reading — a specific year, jurisdiction, or population — under which it holds? Most "false" claims are true about something and then over-generalized; naming that something is more useful to the reader than a flat "False," and prevents you from debunking a claim the speaker didn't make.
- **If you're about to rate it Unsupported:** did you actually search the right way? Try the domain's own terminology, the primary-source venue, and a non-English source if the subject is non-Anglophone.
- **Interrogate your own sources**: who funded them, what they'd gain, whether the fact-checking outlet you're leaning on did its own primary work or just cited someone else.

Record what the adversarial pass found even when it didn't change the verdict — that's the reader's evidence that it happened.

### Phase 4 — Assign verdicts

Use exactly these labels. Boundary cases and worked examples are in `references/verdict-rubric.md` — read it when a claim doesn't fall cleanly.

| Verdict | Means |
|---|---|
| **True** | Accurate as stated, corroborated by independent primary sources. |
| **Mostly true** | Core assertion holds; a secondary detail is off (rounding, date, attribution). Name the error. |
| **Misleading** | Every stated fact is accurate, but framing, omission, or context produces a false impression. Explain the missing context. |
| **Disputed** | Genuine, live disagreement among qualified sources. Characterize both positions and where the weight of evidence sits — do not split the difference for the sake of balance. |
| **Outdated** | Was accurate; superseded by later data, revision, or events. Give the current figure. |
| **Mostly false** | Contains a kernel of truth but the assertion as made is wrong. |
| **False** | Affirmative evidence contradicts it. |
| **Unsupported** | No adequate evidence either way after genuine effort. Not a synonym for false. State what you searched. |
| **Not a factual claim** | Opinion, prediction, or value judgment. Not rateable. |

Attach a confidence level (High / Moderate / Low) and, for anything below High, one line on what would raise it.

### Phase 5 — Write the report

Use `assets/report-template.md`. Structure:

1. **Bottom line** — 2–4 sentences. What holds, what doesn't, what's the single most consequential error. Written so someone who reads nothing else is not misled.
2. **Summary table** — claim / verdict / confidence, one row each.
3. **Claim-by-claim** — for each: the claim as stated, your restatement, verdict + confidence, the evidence with inline numbered citations, what the adversarial pass turned up, and the specific correction if it's wrong.
4. **What I could not verify** — mandatory, and never empty without justification. List every claim you couldn't resolve, what you tried, and what would settle it. This section is the honesty check on the whole report; a report without it is asserting omniscience.
5. **Method and limits** — what you ingested, what you couldn't access, date of checking, known gaps.
6. **References** — numbered, reference-style Markdown links, every one retrieved this session.

Do not add screenshots or images unless you actually captured them with a tool in this session. Describing a screenshot you did not take is fabricated evidence.

### Phase 6 — Self-audit before delivering

Run this gate every time. Do not deliver until each passes:

- [ ] Every citation is a URL I actually retrieved this session.
- [ ] Every source I cite genuinely says what I claim — not the snippet, the page.
- [ ] No claim is rated False solely because I couldn't find support.
- [ ] Compound claims were split.
- [ ] The adversarial pass ran on every rated claim and is recorded.
- [ ] Every verdict's confidence matches its actual evidentiary base.
- [ ] "What I could not verify" is populated and honest.
- [ ] No quote exceeds ~15 words; sources are paraphrased.
- [ ] Nothing is asserted about images, video, or documents I did not access.

If you have a shell, run `python scripts/lint_report.py <report.md>` for the mechanical checks (uncited claims, broken or unused reference links, invalid verdict labels). It catches structural breakage the eye misses; it cannot check whether a source says what you claim.

## Common traps

- **Citogenesis** — a claim circulates from Wikipedia to news to Wikipedia and looks corroborated. Check publication dates against each other.
- **Single-origin laundering** — many outlets, one wire report.
- **Number transplant** — the statistic is real but describes a different year, country, population, or unit.
- **Relative vs absolute risk** — "doubles your risk" over a 0.01% baseline.
- **The study didn't say that** — outlets routinely upgrade correlation to cause; the paper's own limitations section usually says so.
- **Quote truncation** — the words are real, the sentence they came from reverses them.
- **Authority mismatch** — a credentialed expert speaking outside their field is a layperson.
- **Definition switch** — the claim is true under the speaker's definition and false under the standard one, or vice versa.
- **Burden inversion** — "no one has disproven it" is not evidence.
- **Fact-check laundering** — citing a fact-checking site that itself just cited someone else.

## When you can't do the job

Say so, specifically, and stop. Acceptable outputs include: "I could not access the video and cannot check its claims from the title," or "This turns on an internal document that isn't public; here is what is publicly established and what remains unknown." An honest refusal to rate is a valid deliverable. A rating you couldn't support is not.

## Bundled resources

- `references/source-evaluation.md` — source tiering, independence and circular-sourcing checks, primary-source venues by domain (science, law, finance, government statistics, corporate), conflict-of-interest screening. Read during Phase 2.
- `references/verdict-rubric.md` — full rubric with worked examples and boundary cases, especially True-vs-Misleading and False-vs-Unsupported. Read during Phase 4 whenever a claim doesn't fall cleanly.
- `assets/report-template.md` — the output template. Fill this in for Phase 5.
- `scripts/lint_report.py` — deterministic structural lint on a finished report.
