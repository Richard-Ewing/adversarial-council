/**
 * adversarial-council
 * Zero-token anti-sycophancy deliberation protocol & epistemic auditor for multi-agent LLM systems.
 *
 * Extracted from the Behind-Closed-Doors 4-Seat Hiring Committee & ADR-0025 Council Engine
 * powering CareerWin (https://careerwin.ai).
 * License: MIT
 */

export const EPISTEMIC_TAGS = Object.freeze(['ANCHORED', 'INFERRED', 'SPECULATIVE']);

const STOPWORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'have', 'has', 'had',
  'are', 'was', 'were', 'will', 'would', 'should', 'could', 'into', 'about',
  'their', 'there', 'which', 'when', 'where', 'while', 'what', 'who', 'whom',
]);

/**
 * Extracts normalized content tokens for Jaccard similarity comparison.
 * @param {string} text
 * @returns {Set<string>}
 */
export function tokenizeForSimilarity(text = '') {
  const words = String(text)
    .toLowerCase()
    .replace(/\[(anchored|inferred|speculative)\]/gi, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOPWORDS.has(w));
  return new Set(words);
}

/**
 * Computes Jaccard similarity between two strings in [0, 1].
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
export function computeJaccardSimilarity(a = '', b = '') {
  const setA = tokenizeForSimilarity(a);
  const setB = tokenizeForSimilarity(b);
  if (setA.size === 0 && setB.size === 0) return 0;
  let intersection = 0;
  for (const tok of setA) {
    if (setB.has(tok)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : Number((intersection / union).toFixed(4));
}

/**
 * Validates a single agent seat against the 4-Field Seat Contract:
 *   1. position (decisive stance)
 *   2. reasoning (concrete evidence tagged with [ANCHORED], [INFERRED], or [SPECULATIVE])
 *   3. assumptions (explicit unverified premises)
 *   4. flip (falsifiability condition: what concrete metric/test reverses this seat's vote)
 *
 * @param {object} seat
 * @returns {{ valid: boolean, seatId: string, epistemicCounts: { ANCHORED: number, INFERRED: number, SPECULATIVE: number }, errors: string[] }}
 */
export function validateSeatContract(seat = {}) {
  const errors = [];
  const seatId = String(seat.id || seat.role || 'unknown_seat');
  const position = String(seat.position || '').trim();
  const reasoning = String(seat.reasoning || '').trim();
  const assumptions = String(seat.assumptions || '').trim();
  const flip = String(seat.flip || '').trim();

  if (!position) errors.push(`Seat "${seatId}" is missing required field: position.`);
  if (!reasoning) errors.push(`Seat "${seatId}" is missing required field: reasoning.`);
  if (!assumptions) errors.push(`Seat "${seatId}" is missing required field: assumptions.`);
  if (!flip || flip.length < 12) {
    errors.push(`Seat "${seatId}" is missing a concrete FLIP falsifiability condition.`);
  }

  const combined = `${position} ${reasoning} ${assumptions}`;
  const epistemicCounts = {
    ANCHORED: (combined.match(/\[ANCHORED\]/gi) || []).length,
    INFERRED: (combined.match(/\[INFERRED\]/gi) || []).length,
    SPECULATIVE: (combined.match(/\[SPECULATIVE\]/gi) || []).length,
  };

  const totalTags = epistemicCounts.ANCHORED + epistemicCounts.INFERRED + epistemicCounts.SPECULATIVE;
  if (totalTags === 0) {
    errors.push(`Seat "${seatId}" contains zero epistemic tags ([ANCHORED], [INFERRED], or [SPECULATIVE]).`);
  }

  return {
    valid: errors.length === 0,
    seatId,
    epistemicCounts,
    errors,
  };
}

/**
 * Validates that a council ruling strictly obeys the 3-Form Decisive Ruling Contract:
 *   - Form 1: DO <action>
 *   - Form 2: DO NOT DO <action> (or DO_NOT_APPLY)
 *   - Form 3: DO <action> ONLY IF <measurable/dated condition> ELSE <fallback> (or APPLY_ONLY_IF)
 * Rejects indecisive hedges like "it depends".
 *
 * @param {string} ruling
 * @returns {{ valid: boolean, form: string|null, reason: string }}
 */
export function validateDecisiveRuling(ruling = '') {
  const text = String(ruling || '').trim();
  if (!text) {
    return { valid: false, form: null, reason: 'Ruling is empty.' };
  }
  if (/\bit depends\b/i.test(text)) {
    return { valid: false, form: null, reason: 'Ruling contains prohibited hedge ("it depends").' };
  }
  if (/^(DO\s+NOT\s+DO\b|DO_NOT_APPLY\b)/i.test(text)) {
    return { valid: true, form: 'DO_NOT_DO_X', reason: 'Valid Form 2 negative ruling.' };
  }
  if (/^(DO\b.+?\bONLY\s+IF\b.+?\bELSE\b|APPLY_ONLY_IF\b)/i.test(text)) {
    return { valid: true, form: 'DO_X_ONLY_IF_Y_ELSE_Z', reason: 'Valid Form 3 conditional ruling.' };
  }
  if (/^(DO\b|APPLY_NOW\b)/i.test(text)) {
    return { valid: true, form: 'DO_X', reason: 'Valid Form 1 affirmative ruling.' };
  }
  return {
    valid: false,
    form: null,
    reason: 'Ruling must start with "DO <X>", "DO NOT DO <X>", or "DO <X> ONLY IF <Y> ELSE <Z>".',
  };
}

/**
 * Runs the full zero-token Adversarial Council Audit across all seats and the synthesis verdict.
 *
 * @param {object} payload
 * @param {Array<object>} payload.seats - Array of 4-field seat objects
 * @param {string} payload.ruling - 3-Form synthesis ruling
 * @param {Array<string>} [payload.tripwires] - Dated/measurable pre-mortem tripwires
 * @param {string} [payload.dissent] - Carried minority dissent on record
 * @param {number} [payload.similarityThreshold=0.6] - Max allowed pairwise Jaccard similarity
 */
export function auditCouncilDeliberation(payload = {}) {
  const seats = Array.isArray(payload.seats) ? payload.seats : [];
  const threshold = typeof payload.similarityThreshold === 'number' ? payload.similarityThreshold : 0.6;
  const errors = [];
  const warnings = [];

  if (seats.length < 2) {
    errors.push('Council deliberation requires at least 2 independent seats.');
  }

  const seatResults = seats.map((s) => validateSeatContract(s));
  let anchoredSeatCount = 0;
  for (const sr of seatResults) {
    if (!sr.valid) errors.push(...sr.errors);
    if (sr.epistemicCounts.ANCHORED > 0) anchoredSeatCount += 1;
  }

  // Pairwise Jaccard echo-chamber check
  let maxPairwiseSimilarity = 0;
  const pairwiseScores = [];
  for (let i = 0; i < seats.length; i += 1) {
    for (let j = i + 1; j < seats.length; j += 1) {
      const textA = `${seats[i].position || ''} ${seats[i].reasoning || ''}`;
      const textB = `${seats[j].position || ''} ${seats[j].reasoning || ''}`;
      const sim = computeJaccardSimilarity(textA, textB);
      pairwiseScores.push({
        seatA: seats[i].id || seats[i].role || `seat_${i}`,
        seatB: seats[j].id || seats[j].role || `seat_${j}`,
        similarity: sim,
      });
      if (sim > maxPairwiseSimilarity) maxPairwiseSimilarity = sim;
      if (sim > threshold) {
        errors.push(
          `[ECHO-CHAMBER DETECTED] Seats "${seats[i].id || i}" and "${seats[j].id || j}" have ${(sim * 100).toFixed(1)}% lexical overlap (> ${(threshold * 100).toFixed(0)}% limit).`
        );
      }
    }
  }

  // Consensus-on-Speculation Trap check
  if (seats.length >= 2 && anchoredSeatCount === 0) {
    errors.push(
      '[CONSENSUS ON SPECULATION WARNING] Zero seats cite [ANCHORED] facts. Unanimous or majority agreement built purely on [INFERRED]/[SPECULATIVE] claims is rejected.'
    );
  }

  const rulingCheck = validateDecisiveRuling(payload.ruling);
  if (!rulingCheck.valid) {
    errors.push(rulingCheck.reason);
  }

  const tripwires = Array.isArray(payload.tripwires) ? payload.tripwires.filter(Boolean) : [];
  if (tripwires.length === 0) {
    warnings.push('No dated 90-day Pre-Mortem Tripwires provided.');
  }

  return {
    passed: errors.length === 0,
    seatCount: seats.length,
    anchoredSeatCount,
    maxPairwiseSimilarity,
    rulingForm: rulingCheck.form,
    pairwiseScores,
    errors,
    warnings,
  };
}
