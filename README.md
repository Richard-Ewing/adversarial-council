# adversarial-council

**Stop multi-agent LLM swarms from politely rubber-stamping each other's hallucinations (2ms deterministic echo-chamber gate, 0 dependencies, $0 LLM tokens).**

[![CI](https://github.com/Richard-Ewing/adversarial-council/actions/workflows/ci.yml/badge.svg)](https://github.com/Richard-Ewing/adversarial-council/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Audit Latency](https://img.shields.io/badge/Latency-2ms_(0_Tokens)-2563eb.svg)](./src/index.mjs)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-0f172a.svg)](https://nodejs.org)

<p align="center">
  <img src="./docs/demo.webp" alt="adversarial-council detecting 100% multi-agent echo-chamber overlap and Consensus-on-Speculation in 2ms" width="100%" />
</p>

## Why Multi-Agent LLM Panels Fail in Production

Put four LLM agents in a Claude Code, LangGraph, CrewAI, or AutoGen workflow and watch what happens: Agent 1 guesses, Agents 2 through 4 reword Agent 1's guess ("Great insight! I fully agree!"), and the coordinator emits a confident unanimous vote built on zero verified facts.

Adding a 5th "LLM-as-a-Judge" slows the turn down, doubles token spend, and still nods along.

`adversarial-council` runs a **2ms, zero-token deterministic audit** before any multi-agent ruling ships:

- **Echo-Chamber Cap (`< 60%` Jaccard similarity):** Flags seats that parrot the same prose instead of arguing from distinct perspectives.
- **Consensus-on-Speculation Block:** Rejects unanimous votes backed only by `[INFERRED]` or `[SPECULATIVE]` claims with zero `[ANCHORED]` evidence.
- **Mandatory `FLIP:` Falsifiability Trigger:** Every agent seat must state the exact concrete fact that would change its vote.
- **3-Form Decisive Ruling Gate:** Blocks hedge-word cop-outs ("it depends", "consider both") and enforces an explicit executable decision.

---

## Try the Before vs. After Demo in 10 Seconds (Zero API Keys)

```bash
npx adversarial-council --demo
```

Or drop into any Node 20+ / TypeScript agent orchestrator:

```js
import { auditCouncilDeliberation, validateDecisiveRuling } from 'adversarial-council';

const audit = auditCouncilDeliberation({
  seats: [
    {
      role: 'security_reviewer',
      verdict: 'BLOCK',
      claims: ['[ANCHORED] /api/export lacks auth middleware in route.ts:14'],
      flipCondition: 'FLIP: approve only if requireSession() returns 401 on unauthenticated curl.',
    },
    {
      role: 'release_engineer',
      verdict: 'CONDITIONAL',
      claims: ['[ANCHORED] Build passed 42/42 tests in 1.8s'],
      flipCondition: 'FLIP: block release if security_reviewer auth gap stays open.',
    },
  ],
  ruling: 'DO_X_ONLY_IF_Y_ELSE_Z: Deploy only if /api/export enforces 401 auth else hold release.',
});

console.log(audit.passed, audit.maxJaccardSimilarity, audit.violations);
```

---

## Agent-Readable Spec & Origin

- AI coding agents can read [`llms.txt`](./llms.txt) for exact contract fields and audit exports.
- Extracted from the production 4-seat hiring committee engine powering [CareerWin.ai](https://careerwin.ai). MIT licensed. See [CONTRIBUTING.md](./CONTRIBUTING.md) and [SECURITY.md](./SECURITY.md).
