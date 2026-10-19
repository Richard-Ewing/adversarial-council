import test from 'node:test';
import assert from 'node:assert/strict';
import {
  auditCouncilDeliberation,
  computeJaccardSimilarity,
  validateDecisiveRuling,
  validateSeatContract,
} from '../src/index.mjs';

test('auditCouncilDeliberation passes anchored, independent 4-seat deliberation', () => {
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
