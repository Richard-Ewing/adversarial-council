# adversarial-council

**Stop multi-agent LLM panels from rubber-stamping guesses or fabricating `[ANCHORED]` file citations (~2ms deterministic gate, 0 dependencies, $0 LLM tokens).**

[![CI](https://github.com/Richard-Ewing/adversarial-council/actions/workflows/ci.yml/badge.svg)](https://github.com/Richard-Ewing/adversarial-council/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Audit Latency](https://img.shields.io/badge/Latency-2ms_(0_Tokens)-2563eb.svg)](./src/index.mjs)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-0f172a.svg)](https://nodejs.org)

<p align="center">
  <img src="./docs/demo.webp" alt="adversarial-council detecting echo chambers and fabricated citations in 2ms" width="100%" />
</p>

## Why Multi-Agent LLM Panels Fail in Production

Put three or four LLM agents in a Claude Code, Cursor, LangGraph, or CrewAI workflow and two things happen fast:

1. **Rubber-stamp echo chambers:** Agent 1 guesses, Agents 2 and 3 reword Agent 1 ("Great point, I agree"), and the coordinator emits a confident unanimous approval backed by zero verified facts.
2. **Fake `[ANCHORED]` citations:** An agent labels a hallucinated file path (`src/auth/nonexistent-guard.mjs:42`) or out-of-bounds line number (`package.json:9999`) as `[ANCHORED]`, and label-only checks let it pass.

`adversarial-council` (`v1.1.0`) runs a **deterministic, zero-token verification gate** before any multi-agent ruling ships:

- **On-Disk `file:line` Evidence Verification (`verifyAnchoredCitations`):** Physically checks inside `repoRoot` (with strict path-traversal containment) that cited files actually exist and cited line numbers fall within real file bounds.
- **Echo-Chamber Cap (`< 60%` Jaccard similarity):** Flags seats that parrot the same prose instead of arguing from distinct perspectives.
- **Consensus-on-Speculation Block:** Rejects unanimous votes backed only by `[INFERRED]` or `[SPECULATIVE]` claims with zero `[ANCHORED]` evidence.
- **Mandatory `FLIP:` Falsifiability Trigger:** Every agent seat must state the exact concrete condition that would reverse its vote.
- **3-Form Decisive Ruling Gate:** Blocks hedge-word cop-outs ("it depends") and enforces an explicit executable decision.

---

## Try the 3-Scenario Demo in 10 Seconds (Zero API Keys)

```bash
# Run directly from GitHub (Node 20+, zero install)
npx --yes github:Richard-Ewing/adversarial-council --demo

# Or clone and run locally
git clone https://github.com/Richard-Ewing/adversarial-council.git
cd adversarial-council
node ./bin/cli.mjs --demo

# Audit any JSON council transcript against a local repo (exit code 1 on violations)
node ./bin/cli.mjs ./council-output.json --repo . --require-citations
```

Or import directly into any Node 20+ / TypeScript agent orchestrator:

```js
import { auditCouncilDeliberation } from './src/index.mjs';

const audit = auditCouncilDeliberation({
  repoRoot: process.cwd(),
  requireFileCitation: true,
  ruling: 'DO deploy release ONLY IF /api/export enforces 401 auth ELSE hold release.',
  tripwires: ['If staging curl without token returns 200 -> halt rollout.'],
  seats: [
    {
      id: 'security_reviewer',
      position: 'Approve auth check [ANCHORED].',
      reasoning: 'Verified path containment and bounds check in src/index.mjs:80-155 [ANCHORED].',
      assumptions: 'Assumed UTF-8 files inside repoRoot.',
      flip: 'Falsified if a "../../etc/passwd" path escapes repoRoot.',
    },
    {
      id: 'release_engineer',
      position: 'Approve manifest [ANCHORED].',
      reasoning: 'Confirmed zero external dependencies in package.json:1-35 [ANCHORED].',
      assumptions: 'Assumed Node 20+ runtime.',
      flip: 'Falsified if npm test fails on Node 20 or Node 22.',
    },
  ],
});

console.log(audit.passed, audit.evidenceVerification, audit.errors);
```

---

## Scope, Limitations & Origin

- **What this package verifies (`src/index.mjs`, verified by `test/council.test.mjs`):**
  1. On-disk existence and real line-number bounds for `file:line` citations inside `repoRoot` (blocking fabricated paths, out-of-bounds line numbers, and `../` path traversal).
  2. Lexical echo-chamber overlap (`> 60%` Jaccard), ungrounded speculative unanimity, missing `FLIP:` conditions, and vague rulings.
- **What it does not do:** It does not call an LLM or semantically prove that the code at `file:line` logically entails the agent's claim -- pair it with unit tests or an optional semantic check for deep logic verification.
- AI coding agents can read [`llms.txt`](./llms.txt) for exact exports and CLI flags.
- Originally extracted from the 4-seat hiring panel engine behind [CareerWin.ai](https://careerwin.ai). MIT licensed. See [CONTRIBUTING.md](./CONTRIBUTING.md) and [SECURITY.md](./SECURITY.md).
