---
name: market-reddit-daily-brief
description: "Collect daily stock-market discussion/news signals from Reddit and adjacent sources, write a dated raw key-information brief without judgment, then synthesize two professional investor viewpoints: one bullish opportunity seeker and one historically grounded neutral risk analyst. Use when asked to investigate market discussions, Reddit stock sentiment, daily market narratives, emerging investment opportunities, or produce a market research report from public discussion."
---

# Market Reddit Daily Brief

## Purpose

Use this skill to turn public market chatter into a disciplined daily research artifact:

1. Gather public stock-market discussion and related news signals.
2. Preserve raw key information in a dated document without investment judgment.
3. Run two clearly separated investor analyses.
4. Save both investor memos as documents.
5. Produce and save one final synthesis report.

This workflow is research support, not financial advice. Distinguish facts, public claims, rumors, sentiment, and analyst inference.

## Output Folder

Create one folder per collection date before writing artifacts. Use a stable path chosen by the user when provided; otherwise use a local research folder such as:

`market-briefs/YYYY-MM-DD/`

Every run should leave a complete file set in that folder:

- `YYYY-MM-DD-market-discussion-raw.md`
- `YYYY-MM-DD-bullish-opportunity-memo.md`
- `YYYY-MM-DD-neutral-historical-memo.md`
- `YYYY-MM-DD-daily-market-report.md`

If the user asks for a different naming convention, follow it but keep all four documents together in the same date folder. Link between the files using relative Markdown links.

## Source Collection

Browse current public sources because market discussions change quickly. For Reddit, prefer the Codex Chrome plugin when available. Chrome can use the user's normal browser context and is often better at getting past Reddit login friction, rate limits, or CAPTCHA interstitials than generic unauthenticated fetches. Follow the Chrome skill workflow, avoid inspecting sensitive browser data, and finalize temporary tabs when done.

Prefer Reddit pages that expose visible titles, scores, timestamps, comment counts, post bodies, and comments:

- `r/stocks`
- `r/investing`
- `r/StockMarket`
- `r/wallstreetbets`
- Relevant ticker-specific subreddits only when a ticker repeatedly appears in broader market discussion
- Linked primary or reputable secondary sources when Reddit posts cite news

If the user explicitly asks for another browser/tooling path, follow that request. If Chrome is unavailable or blocked, fall back to public old Reddit pages, Reddit search pages, or web search results, and note the limitation in the raw brief.

For each source, capture:

- Exact date of collection and timezone
- Subreddit/source URL
- Post title
- Visible score/upvotes when available
- Comment count when available
- Approximate age/timestamp shown on page
- Linked source URL when present
- Main tickers, sectors, macro topics, and repeated phrases
- A small set of representative comments paraphrased or briefly quoted within copyright limits

Do not rely on Reddit alone for factual claims that affect interpretation. When a post cites a market-moving event, verify the existence and basic framing of the event with a primary/reputable source where feasible. If verification is not possible, label it as an unverified Reddit claim.

## Daily Raw Document

Create or update a day-level raw brief in the date folder before doing analysis. Use a clear filename such as:

`YYYY-MM-DD-market-discussion-raw.md`

Keep this document neutral and unpolished. It should be a record of what was seen, not what it means.

Recommended structure:

```markdown
# Market Discussion Raw Brief - YYYY-MM-DD

Collection window: HH:MM-HH:MM timezone
Sources checked:
- URL
- URL

## High-Visibility Posts

| Source | Title | Score | Comments | Age | Link |
|---|---:|---:|---:|---:|---|

## Repeated Topics

- Topic: raw observations only; include where it appeared.

## Tickers And Sectors Mentioned

- Ticker/sector: context in which it appeared.

## Macro And Policy Mentions

- Raw claim or article framing; note verification status.

## Representative Public Sentiment

- Paraphrase or short compliant quote; attribute subreddit/thread link.

## Open Verification Items

- Claim that needs checking before being used analytically.
```

Rules for the raw document:

- Do not say "bullish", "bearish", "good idea", "bubble", or "overvalued" unless quoting/paraphrasing participants.
- Do not rank ideas by attractiveness.
- Do not merge conflicting claims into a single conclusion.
- Preserve uncertainty and source context.
- Include links so later analysis can be audited.

## Subagent Analysis

Only launch subagents when the current user request explicitly asks for this skill/report workflow, asks for subagents, or asks for the two-investor analysis phase. If subagents are unavailable, perform the same two perspectives locally and state that limitation.

Start two independent subagents after the raw daily document exists. Give both agents the raw document and ask them not to browse unless necessary for verification. Each subagent's memo must be saved as its own Markdown document in the same date folder.

### Bullish Opportunity Investor

Role: A professional investor with a long-bias mandate. Their job is to find the next opportunity before consensus fully catches it.

Prompt pattern:

```text
You are the Bullish Opportunity Investor. Read the dated raw market discussion brief. Identify emerging opportunity points, misunderstood catalysts, crowded-but-still-powerful trends, and second-order beneficiaries. Be early, but stay disciplined.

Separate facts from inference. For each idea, provide:
- The raw signal that triggered it
- The possible investment thesis
- Why the market might not fully price it yet
- What would invalidate the thesis
- What evidence to monitor next

Do not produce generic optimism. Do not give financial advice. Return a concise memo that can be saved as YYYY-MM-DD-bullish-opportunity-memo.md.
```

Save the completed memo to:

`YYYY-MM-DD-bullish-opportunity-memo.md`

### Neutral Historical Market Analyst

Role: A historically grounded investor who knows many past crashes, melt-ups, rotations, bubbles, panics, and soft landings. Their stance is steady, neutral, and risk-aware.

Prompt pattern:

```text
You are the Neutral Historical Market Analyst. Read the dated raw market discussion brief. Compare today's narratives and positioning signals with historical market episodes without forcing an analogy.

Focus on:
- Sentiment extremes and crowding
- Macro contradictions
- Rotation or concentration risk
- Historical precedents that rhyme, and where they do not
- Scenarios for trend continuation, reversal, and sideways digestion
- Risk controls and evidence that would change your view

Do not be reflexively bearish. Do not give financial advice. Return a concise memo that can be saved as YYYY-MM-DD-neutral-historical-memo.md.
```

Save the completed memo to:

`YYYY-MM-DD-neutral-historical-memo.md`

## Final Report

Merge the raw brief and both investor memos into a final report saved in the same date folder. Keep the raw observations and interpretations visibly separate.

Recommended structure:

```markdown
# Daily Market Discussion Report - YYYY-MM-DD

## Executive Summary

## Raw Signals Observed

## Bullish Opportunity View

## Neutral Historical View

## Where The Two Views Agree

## Where They Disagree

## Watchlist

## Verification Gaps And Caveats
```

The final report should:

- Link back to the raw daily document and both investor memo documents.
- Identify the strongest repeated narratives without endorsing them.
- Highlight investable hypotheses as hypotheses, not recommendations.
- Include falsification criteria and next evidence to watch.
- State when information is Reddit sentiment, reported news, or analyst inference.
- Be saved as `YYYY-MM-DD-daily-market-report.md`.

## Quality Bar

Before finalizing, check:

- Dates are concrete and include timezone when relevant.
- Source links are present.
- All four files are present in the same date folder.
- Raw document is neutral.
- The two investor perspectives are meaningfully different.
- No Reddit rumor is treated as verified fact.
- The final report avoids personalized financial advice.
