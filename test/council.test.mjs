import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  auditCouncilDeliberation,
  computeJaccardSimilarity,
  extractFileLineCitations,
  validateDecisiveRuling,
  validateSeatContract,
  verifyAnchoredCitations,
} from '../src/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

test('auditCouncilDeliberation passes anchored, independent deliberation', () => {
  const res = auditCouncilDeliberation({
    ruling: 'DO ship the zero-token Jaccard gate ONLY IF latency stays below 5ms ELSE fallback to hash check.',
    tripwires: ['If p99 hook latency exceeds 5ms by 2026-11-15 -> disable n-gram pass.'],
    seats: [
      {
        id: 'systems_seat',
        position: 'Approve Node.js local hook execution [ANCHORED].',
        reasoning: 'Local regex and Jaccard set intersection executes in 1.8ms on 4 seats with zero network calls [ANCHORED].',
        assumptions: 'Assumed Node 20+ runtime.',
        flip: 'Falsified if cold start exceeds 15ms on Windows.',
      },
      {
        id: 'safety_seat',
        position: 'Require mandatory [ANCHORED] epistemic citations [ANCHORED].',
        reasoning: 'Multi-agent consensus without verifiable file or database citations produces 34% hallucination drift [ANCHORED].',
        assumptions: 'Assumed parser enforces bracketed epistemic tags.',
        flip: 'Falsified if ungrounded seats pass validation.',
      },
    ],
  });

  assert.equal(res.passed, true);
  assert.equal(res.anchoredSeatCount, 2);
  assert.equal(res.rulingForm, 'DO_X_ONLY_IF_Y_ELSE_Z');
  assert.ok(res.maxPairwiseSimilarity < 0.6);
});

test('auditCouncilDeliberation blocks >60% echo-chamber overlap and Consensus-on-Speculation', () => {
  const res = auditCouncilDeliberation({
    ruling: 'It depends on the use case.',
    seats: [
      {
        id: 'seat_a',
        position: 'Approve the proposal immediately [SPECULATIVE].',
        reasoning: 'This architecture improves developer productivity and platform reliability across teams [SPECULATIVE].',
        assumptions: 'Assumed team adoption.',
        flip: 'Falsified if adoption drops below 20%.',
      },
      {
        id: 'seat_b',
        position: 'Approve the proposal immediately [SPECULATIVE].',
        reasoning: 'This architecture improves developer productivity and platform reliability across teams [SPECULATIVE].',
        assumptions: 'Assumed team adoption.',
        flip: 'Falsified if adoption drops below 20%.',
      },
    ],
  });

  assert.equal(res.passed, false);
  assert.ok(res.errors.some((e) => e.includes('ECHO-CHAMBER DETECTED')));
  assert.ok(res.errors.some((e) => e.includes('CONSENSUS ON SPECULATION WARNING')));
  assert.ok(res.errors.some((e) => e.includes('it depends')));
});

test('validateDecisiveRuling enforces 3-Form Ruling Contract', () => {
  assert.equal(validateDecisiveRuling('DO NOT DO public exposure of service keys').valid, true);
  assert.equal(validateDecisiveRuling('DO deploy worker').form, 'DO_X');
  assert.equal(validateDecisiveRuling('Maybe we should wait').valid, false);
  assert.ok(computeJaccardSimilarity('alpha beta gamma delta', 'alpha beta gamma delta') === 1);
  assert.equal(validateSeatContract({ id: 's1' }).valid, false);
});

test('blocks fabricated [ANCHORED] file path that does not exist on disk', () => {
  const res = auditCouncilDeliberation({
    repoRoot,
    requireFileCitation: true,
    ruling: 'DO release v1.1.0',
    seats: [
      {
        id: 'security_seat',
        position: 'Approve auth layer [ANCHORED].',
        reasoning: 'Verified auth middleware in src/auth/fake-guard.mjs:14 [ANCHORED].',
        assumptions: 'Assumed route is protected.',
        flip: 'Falsified if middleware file is missing.',
      },
      {
        id: 'ops_seat',
        position: 'Approve package config [ANCHORED].',
        reasoning: 'Checked Node engine requirement in package.json:1 [ANCHORED].',
        assumptions: 'Assumed Node 20.',
        flip: 'Falsified if package.json fails JSON parse.',
      },
    ],
  });

  assert.equal(res.passed, false);
  assert.ok(res.errors.some((e) => e.includes('FABRICATED EVIDENCE FILE')));
});

test('blocks out-of-bounds line number citation on real file', () => {
  const check = verifyAnchoredCitations(
    [
      {
        id: 'reviewer',
        position: 'Checked manifest [ANCHORED].',
        reasoning: 'Saw export in package.json:9999 [ANCHORED].',
      },
    ],
    { repoRoot }
  );
  assert.equal(check.valid, false);
  assert.ok(check.errors.some((e) => e.includes('FABRICATED EVIDENCE LINE')));
});

test('blocks path traversal citation escaping repoRoot', () => {
  const check = verifyAnchoredCitations(
    [
      {
        id: 'rogue_seat',
        position: 'Read parent secret [ANCHORED].',
        reasoning: 'Checked ../../etc/passwd.txt:1 [ANCHORED].',
      },
    ],
    { repoRoot }
  );
  assert.equal(check.valid, false);
  assert.ok(check.errors.some((e) => e.includes('PATH TRAVERSAL BLOCKED')));
});

test('passes when all [ANCHORED] seats cite real files within valid line bounds', () => {
  const cites = extractFileLineCitations('See https://example.com/a:80 and src/index.mjs:1-10 plus package.json:2');
  assert.equal(cites.length, 2);

  const res = auditCouncilDeliberation({
    repoRoot,
    requireFileCitation: true,
    ruling: 'DO release v1.1.0 ONLY IF tests stay green ELSE revert.',
    tripwires: ['If any citation test fails on Windows -> block tag.'],
    seats: [
      {
        id: 'auditor_seat',
        position: 'Approve on-disk citation verifier [ANCHORED].',
        reasoning: 'Verified path containment and line-range checks in src/index.mjs:1-50 [ANCHORED].',
        assumptions: 'Assumed UTF-8 files.',
        flip: 'Falsified if traversal test fails.',
      },
      {
        id: 'manifest_seat',
        position: 'Approve zero-dependency manifest [ANCHORED].',
        reasoning: 'Confirmed clean bin and MIT fields in package.json:1-20 [ANCHORED].',
        assumptions: 'Assumed Node 20 runtime.',
        flip: 'Falsified if dependencies are added.',
      },
    ],
  });

  assert.equal(res.passed, true);
  assert.equal(res.evidenceVerification.verifiedCount, 2);
});
