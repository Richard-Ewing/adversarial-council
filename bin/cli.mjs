#!/usr/bin/env node
/**
 * adversarial-council CLI (v1.1.0)
 * Zero-token anti-sycophancy auditor + deterministic on-disk file:line citation verifier.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditCouncilDeliberation } from '../src/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoDir = path.resolve(__dirname, '..');
const args = process.argv.slice(2);

function getFlagValue(flag) {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
}

const inputFile = args.find((a) => !a.startsWith('--') && fs.existsSync(a));
if (inputFile) {
  const payload = JSON.parse(fs.readFileSync(inputFile, 'utf8'));
  const repoFlag = getFlagValue('--repo');
  if (repoFlag) payload.repoRoot = repoFlag;
  if (args.includes('--require-citations')) payload.requireFileCitation = true;
  const result = auditCouncilDeliberation(payload);
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.passed ? 0 : 1);
}

console.log('============================================================================');
console.log(' ADVERSARIAL-COUNCIL v1.1.0 - ZERO-TOKEN EVIDENCE & ECHO-CHAMBER AUDITOR');
console.log('============================================================================\n');

// Scenario 1: Three agents rubber-stamping an unsafe release
const rubberStampRelease = {
  ruling: 'It depends on what the team prefers.',
  seats: [
    {
      id: 'developer_agent',
      position: 'Release looks ready to ship to production immediately [SPECULATIVE].',
      reasoning: 'The code changes look clean and production deployment should go smoothly [SPECULATIVE].',
      assumptions: 'None',
      flip: 'None',
    },
    {
      id: 'reviewer_agent',
      position: 'Release looks ready to ship to production immediately [SPECULATIVE].',
      reasoning: 'The code changes look clean and production deployment should go smoothly [SPECULATIVE].',
      assumptions: 'None',
      flip: 'None',
    },
  ],
};

const r1 = auditCouncilDeliberation(rubberStampRelease);
console.log('1. Sycophantic Release Rubber-Stamp (Echo Chamber + Zero Proof):');
console.log(`   - Passed                 : ${r1.passed}`);
for (const err of r1.errors) console.log(`   - Blocked Violation      : ${err}`);
console.log('');

// Scenario 2: Agent cheats by putting [ANCHORED] on a fabricated file:line citation
const fabricatedCitationPayload = {
  repoRoot: repoDir,
  requireFileCitation: true,
  ruling: 'DO deploy release v1.1.0 ONLY IF auth middleware passes integration test ELSE hold release.',
  tripwires: ['If 401 test fails in staging -> block deploy immediately.'],
  seats: [
    {
      id: 'security_agent',
      position: 'Approve auth guard [ANCHORED].',
      reasoning: 'Verified requireSession() blocks anonymous traffic in src/auth/nonexistent-guard.mjs:42 [ANCHORED].',
      assumptions: 'Assumed route middleware runs before handler.',
      flip: 'Falsified if unauthenticated curl returns HTTP 200.',
    },
    {
      id: 'release_agent',
      position: 'Approve package manifest [ANCHORED].',
      reasoning: 'Verified license and bin entry in package.json:9999 [ANCHORED].',
      assumptions: 'Assumed Node 20 runtime.',
      flip: 'Falsified if package.json omits bin entry.',
    },
  ],
};

const r2 = auditCouncilDeliberation(fabricatedCitationPayload);
console.log('2. Fabricated [ANCHORED] File:Line Citation Caught On Disk:');
console.log(`   - Passed                 : ${r2.passed}`);
for (const err of r2.errors) console.log(`   - Blocked Violation      : ${err}`);
console.log('');

// Scenario 3: Independent council citing real, on-disk verified source files
const verifiedCouncil = {
  repoRoot: repoDir,
  requireFileCitation: true,
  ruling: 'DO ship v1.1.0 ONLY IF node --test passes 100% ELSE hold tag.',
  tripwires: ['If Windows path resolution fails in CI -> revert citation normalizer.'],
  seats: [
    {
      id: 'auditor_seat',
      position: 'Approve deterministic citation verifier [ANCHORED].',
      reasoning: 'Verified path-traversal guard and line-bounds checks inside src/index.mjs:80-155 [ANCHORED].',
      assumptions: 'Assumed UTF-8 text files inside repoRoot.',
      flip: 'Falsified if a "../../etc/passwd:1" citation bypasses path containment.',
    },
    {
      id: 'packaging_seat',
      position: 'Approve zero-dependency CLI manifest [ANCHORED].',
      reasoning: 'Confirmed zero external dependencies and Node >=20 engine lock in package.json:1-35 [ANCHORED].',
      assumptions: 'Assumed CLI executes under Node 20+.',
      flip: 'Falsified if npm test requires any third-party package.',
    },
  ],
};

const r3 = auditCouncilDeliberation(verifiedCouncil);
console.log('3. Verified Independent Council (Real On-Disk Citations):');
console.log(`   - Passed                 : ${r3.passed}`);
console.log(`   - Verified Citations     : ${r3.evidenceVerification.verifiedCount}/${r3.evidenceVerification.checkedCount}`);
console.log(`   - Max Jaccard Similarity : ${(r3.maxPairwiseSimilarity * 100).toFixed(1)}% (Limit: 60.0%)`);
console.log(`   - Decisive Ruling Form   : ${r3.rulingForm}`);
console.log('\n============================================================================');
