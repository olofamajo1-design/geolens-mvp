# GeoLens — Where AI could genuinely help (not built)

Assignment 8, Task 3, Option B. Nothing here is built. GeoLens launches its Phase 0 MVP without AI: the
Russia–Ukraine explainer is written and checked by me, and my PRD says AI may draft but can never publish (§8).
These are the places AI could help later, and roughly what each would cost.

## Cost basis

Prices from the Gemini API pricing page (ai.google.dev/gemini-api/docs/pricing), checked 6 December 2026, for the
cheapest current model, **Gemini 2.5 Flash-Lite**: **$0.10 per 1 million input tokens** and **$0.40 per 1 million
output tokens** (paid tier; a free tier also exists with limited access). One token is about ¾ of a word.
Token counts below are my estimates; prices change, so I will check again before building.

## Ideas, most useful first

| # | Idea | Who it helps | Estimated cost |
|---|---|---|---|
| 1 | **Ask GeoLens** (PRD FR-40): a reader asks a follow-up question about the story, and the AI answers **only from that story's own text and sources**, citing them. | Readers (the Context Seeker persona) who still have a "why?" after reading | About 3,100 tokens in + 300 out ≈ **$0.0004 per question** → about **$0.43 per 1,000 questions** |
| 2 | **Draft helper for the editor**: paste a source article, get a draft Quick Brief point or timeline entry to check and edit. It never saves anything by itself. | Me as the editor: faster writing | About 5,400 in + 400 out ≈ **$0.0007 per source** → about **$0.04 for 50 sources a month** |
| 3 | **Missing-source checker**: before I mark a story reviewed, the AI lists claims with no source or with a status that does not match the sources. | Me as the editor: fewer mistakes (PRD goal G4: no unsourced claims) | About 3,000 in + 300 out ≈ **$0.0004 per check** → under **$0.01 for 20 checks** |
| 4 | **Translations** into Nigerian Pidgin, Hausa, Yoruba and Igbo, each checked by a human before publishing. | Readers more comfortable in another language | About 3,000 in + 3,500 out ≈ **$0.0017 per language per story** → about **$0.14 for 4 languages × 20 stories** |

## Safety rules if I build any of these (from the course's AI checklist)

- The call is made from a **server-side route**; the key lives in `GEMINI_API_KEY` and never reaches the browser.
- **Input is limited** (for example 500 characters for a reader's question) and **output is limited**.
- **Each user has a daily limit** (for example 10 questions), tracked in the database.
- A failed call shows a **friendly message**, and nothing the AI writes is published without my approval.

## Verdict

Even at 1,000 reader questions a month, idea 1 costs well under $1, far inside my $50-a-month development budget
(PRD NFR-07). The real cost is **trust**: a wrong AI answer about a war would damage the product's main promise.
So AI waits until Phase 3, after the human-checked explainer has proved itself with readers.
