#!/usr/bin/env node
/**
 * adversarial-council CLI
 * Demonstrates zero-token anti-sycophancy auditing across 4-Seat Hiring & Architecture Councils.
 */
import fs from 'node:fs';
import { auditCouncilDeliberation } from '../src/index.mjs';

const args = process.argv.slice(2);

if (args[0] && !args[0].startsWith('--') && fs.existsSync(args[0])) {
  const payload = JSON.parse(fs.readFileSync(args[0], 'utf8'));
  const result = auditCouncilDeliberation(payload);
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.passed ? 0 : 1);
}

console.log('============================================================================');
console.log(' ADVERSARIAL-COUNCIL v1.0.0 — ZERO-TOKEN ANTI-SYCOPHANCY AUDITOR');
console.log(' Extracted from CareerWin Hiring Committee Engine (https://careerwin.ai)');
console.log('============================================================================\n');

const validHiringCommittee = {
  ruling: 'DO APPLY ONLY IF candidate surfaces active WA DOH RN license number in header ELSE route to Clinical Informatics Analyst.',
  tripwires: [
    'If ATS statutory gate rejects application within 48h -> verify license string in header block.',
  ],
  dissent: 'Bar Raiser notes 12-bed charge nurse span is slightly below 24-bed target unit.',
  seats: [
    {
      id: 'recruiter_gatekeeper',
      position: 'CONDITIONAL PASS on statutory screen [ANCHORED].',
      reasoning: 'Candidate holds active CCRN and ACLS [ANCHORED] with 7 years Level I Trauma ICU history, but state license number is omitted from top contact line [ANCHORED].',
      assumptions: 'Assumed candidate holds compact or WA state RN license.',
      flip: 'Falsified if candidate lacks an active state RN license in Nursys registry.',
    },
    {
      id: 'hiring_manager',
      position: 'STRONG HIRE on clinical acuity and ventilator titration [ANCHORED].',
      reasoning: 'Direct ownership of CRRT, ECMO weaning, and vasoactive drip protocols across 1:1 high-acuity trauma beds [ANCHORED], reducing unit CLABSI by 38% over 14 months [ANCHORED].',
      assumptions: 'Assumed Epic EMR ICU flowsheet proficiency transfers directly.',
      flip: 'Falsified if CLABSI reduction was hospital-wide policy rather than unit-led protocol.',
    },
    {
      id: 'bar_raiser',
      position: 'HOLD pending charge shift scope verification [INFERRED].',
      reasoning: 'Evidence confirms precepting 14 new graduate nurses [ANCHORED], whereas target role requires relief charge nurse coverage for a 24-bed unit [INFERRED].',
      assumptions: 'Assumed relief charge duties occurred during night rotations.',
      flip: 'Falsified if candidate confirms 12+ relief charge shifts on 20+ bed floor.',
    },
    {
      id: 'compensation_chair',
      position: 'APPROVE at $64/hr base + night differential ($138,500 annualized) [ANCHORED].',
      reasoning: 'Seattle acute care union step scale places 7-year BSN, RN, CCRN at Step 8 ($64.10/hr) plus $4.50/hr CCRN & night differential [ANCHORED].',
      assumptions: 'Assumed full-time 3x12hr shift schedule.',
      flip: 'Falsified if candidate requires per-diem agency rate above $92/hr.',
    },
  ],
};

const result = auditCouncilDeliberation(validHiringCommittee);
console.log('1. Valid 4-Seat Adversarial Hiring Committee Audit:');
console.log(`   - Passed                 : ${result.passed}`);
console.log(`   - Anchored Seats         : ${result.anchoredSeatCount}/${result.seatCount}`);
console.log(`   - Max Jaccard Similarity : ${(result.maxPairwiseSimilarity * 100).toFixed(1)}% (Limit: 60.0%)`);
console.log(`   - Decisive Ruling Form   : ${result.rulingForm}\n`);

const echoChamberPayload = {
  ruling: 'It depends on what the team prefers.',
  seats: [
    {
      id: 'agent_1',
      position: 'We should definitely adopt microservices architecture immediately [SPECULATIVE].',
      reasoning: 'Microservices architecture scales engineering velocity and deployment modularity for every growing organization [SPECULATIVE].',
      assumptions: 'None',
      flip: 'None',
    },
    {
      id: 'agent_2',
      position: 'We should definitely adopt microservices architecture immediately [SPECULATIVE].',
      reasoning: 'Microservices architecture scales engineering velocity and deployment modularity for every growing organization [SPECULATIVE].',
      assumptions: 'None',
      flip: 'None',
    },
  ],
};

const badResult = auditCouncilDeliberation(echoChamberPayload);
console.log('2. Sycophantic Multi-Agent Echo-Chamber Trap Detection:');
console.log(`   - Passed                 : ${badResult.passed}`);
for (const err of badResult.errors) {
  console.log(`   - Blocked Violation      : ${err}`);
}
console.log('\n============================================================================');
