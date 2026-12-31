# adversarial-council

[![CI](https://github.com/Richard-Ewing/adversarial-council/actions/workflows/ci.yml/badge.svg)](https://github.com/Richard-Ewing/adversarial-council/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Zero LLM Tokens](https://img.shields.io/badge/Audit%20Latency-2ms%20(0%20Tokens)-2563eb.svg)](./src/index.mjs)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-0f172a.svg)](https://nodejs.org)
[![Powered By CareerWin.ai](https://img.shields.io/badge/Powered%20By-CareerWin.ai-4f46e5.svg)](https://careerwin.ai)

**Zero-token anti-sycophancy deliberation protocol for multi-agent LLM swarms. Enforces 4-Field Seat Contracts, `FLIP:` falsifiability conditions, `[ANCHORED]` epistemic grounding tags, and `<60%` Jaccard echo-chamber gates in 2ms.**

> Extracted from the **Behind-Closed-Doors 4-Seat Hiring Committee** and **`ADR-0025` Adversarial Council Engine** powering **[CareerWin (`careerwin.ai`)](https://careerwin.ai)** and **[`Richard-Ewing/careerwin`](https://github.com/Richard-Ewing/careerwin)**.

![Behind-Closed-Doors 4-Seat Hiring Committee](./docs/stage-7-hiring-committee.png)

---

## Why Multi-Agent LLM Swarms Degenerate into Polite Echo Chambers

When you put 3 or 4 LLM agents in a shared context window (CrewAI, AutoGen, LangGraph) and ask them to debate a technical architecture or evaluate a candidate, two failure modes happen almost every time:

1. **Multi-Agent Sycophancy Cascade**: Seat 2 reads Seat 1's output, adopts its vocabulary, and agrees with 80%+ lexical overlap. By Turn 2, all seats sound identical.
2. **Consensus on Speculation**: All 4 agents unanimously vote `APPROVE` on a premise that has zero verified facts (`[SPECULATIVE]`), mistaking mutual agreement for truth.

`adversarial-council` is a deterministic, zero-token validator (`2ms` execution time) that sits between your multi-agent seats and your synthesis step. It physically rejects sycophantic deliberations before they reach production.

---

## Architecture: The 4-Gate Anti-Sycophancy Pipeline

```mermaid
flowchart TD
    A["Blind First-Pass Seat Outputs (Isolated Contexts)"] --> B["Gate 1: 4-Field Seat Contract Validator"]
    B -->|Requires POSITION, REASONING, ASSUMPTIONS, FLIP| C["Gate 2: Epistemic Grounding Audit"]
    C -->|Counts [ANCHORED], [INFERRED], [SPECULATIVE]| D{"Anchored Seats == 0?"}
    D -->|Yes| E["REJECT: Consensus-on-Speculation Trap"]
    D -->|No| F["Gate 3: Pairwise Jaccard Lexical Similarity"]
    F -->|Max Overlap > 60%| G["REJECT: Sycophantic Echo-Chamber"]
    F -->|Max Overlap <= 60%| H["Gate 4: 3-Form Decisive Ruling & Pre-Mortem Tripwires"]
    H -->|Bans 'it depends'| I["PASS: Verified Adversarial Verdict + Carried Dissent"]
```

---

## What It Enforces

1. **The 4-Field Seat Contract (`validateSeatContract`)**:
   Every agent seat must output:
   - `position`: Clear stance
   - `reasoning`: Concrete evidence tagged with `[ANCHORED]`, `[INFERRED]`, or `[SPECULATIVE]`
   - `assumptions`: Unverified premises isolated upfront
   - `flip`: Falsifiability trigger (*"What exact benchmark, metric, or proof would force me to reverse this vote?"*)
2. **Pairwise Jaccard Echo-Chamber Gate (`computeJaccardSimilarity`)**:
   Computes content-word Jaccard similarity across every pair of seats. Any pair exceeding `60%` lexical overlap is rejected as a sycophantic echo chamber.
3. **Consensus-on-Speculation Detector**:
   If multiple seats reach consensus while citing `0` `[ANCHORED]` facts, the deliberation is rejected with `[CONSENSUS ON SPECULATION WARNING]`.
4. **3-Form Decisive Ruling Contract (`validateDecisiveRuling`)**:
   Bans indecisive hedges like *"it depends"*. Every synthesis verdict must take one of three forms:
   - `DO <X>` (or `APPLY_NOW`)
   - `DO NOT DO <X>` (or `DO_NOT_APPLY`)
   - `DO <X> ONLY IF <measurable/dated condition Y> ELSE <fallback Z>` (or `APPLY_ONLY_IF`)

---

## Quickstart

Run the live demo comparing a valid 4-Seat Adversarial Hiring Committee against a sycophantic echo chamber:

```bash
npx adversarial-council --demo
```

Or audit a JSON deliberation file in your CI/CD or agent pipeline:

```bash
npx adversarial-council ./deliberation.json
```

### Programmatic Usage

```javascript
import { auditCouncilDeliberation } from 'adversarial-council';

const audit = auditCouncilDeliberation({
  ruling: 'DO APPLY ONLY IF candidate adds active WA RN license number to header ELSE route to Clinical Analyst.',
  tripwires: ['If ATS statutory gate rejects within 48h -> verify Nursys license string in header.'],
  dissent: 'Bar Raiser notes 12-bed relief charge span is below 24-bed target unit.',
  seats: [
    {
      id: 'recruiter_gatekeeper',
      position: 'CONDITIONAL PASS on statutory screen [ANCHORED].',
      reasoning: 'Holds active CCRN and ACLS [ANCHORED] with 7 years Level I Trauma ICU experience.',
      assumptions: 'Assumed active WA state RN license.',
      flip: 'Falsified if candidate lacks an active RN license in Nursys.',
    },
    {
      id: 'hiring_manager',
      position: 'STRONG HIRE on clinical acuity [ANCHORED].',
      reasoning: 'Managed CRRT and vasoactive drips across 1:1 trauma beds, cutting CLABSI by 38% [ANCHORED].',
      assumptions: 'Assumed Epic ICU flowsheet proficiency transfers directly.',
      flip: 'Falsified if CLABSI reduction was hospital-wide policy rather than unit-led.',
    },
  ],
});

console.log(audit.passed, audit.maxPairwiseSimilarity, audit.rulingForm);
```

---

## See It Live in CareerWin

In **[CareerWin (`careerwin.ai`)](https://careerwin.ai)**, this exact protocol powers the **Behind-Closed-Doors 4-Seat Hiring Committee** (`Recruiter Gatekeeper`, `Hiring Manager`, `Bar Raiser`, `Compensation Chair`) across all 23 major O*NET 31.0 / ESCO v1.2.1 occupational families.

Explore the full platform architecture at **[`Richard-Ewing/careerwin`](https://github.com/Richard-Ewing/careerwin)**.

---

## License

MIT © [Richard Ewing](https://github.com/Richard-Ewing) & [CareerWin AI](https://careerwin.ai)
