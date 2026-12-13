import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRE_SAVED_EXAMPLE_RESULT,
  clampRuleScore,
  computeHookScore,
  enforceMaxWords,
  normalizeRuleScores,
  validateHookText,
} from './types.ts';

test('computeHookScore calculates (sum / 8) * 100 accurately', () => {
  assert.equal(computeHookScore({ audience: 0, curiosity: 0, specific: 0, reason: 0 }), 0);
  assert.equal(computeHookScore({ audience: 2, curiosity: 2, specific: 2, reason: 2 }), 100);
  assert.equal(computeHookScore({ audience: 2, curiosity: 1, specific: 2, reason: 1 }), 75);
  assert.equal(computeHookScore({ audience: 2, curiosity: 2, specific: 2, reason: 1 }), 88);
});

test('clampRuleScore and normalizeRuleScores clamp values strictly to 0-2', () => {
  assert.equal(clampRuleScore(-3), 0);
  assert.equal(clampRuleScore(5), 2);
  assert.equal(clampRuleScore(1.6), 2);
  assert.equal(clampRuleScore(Number.NaN), 0);

  assert.deepEqual(
    normalizeRuleScores({ audience: -1, curiosity: 9, specific: 1, reason: undefined }),
    { audience: 0, curiosity: 2, specific: 1, reason: 0 }
  );
});

test('validateHookText rejects empty, short, and gibberish inputs', () => {
  assert.equal(validateHookText('').valid, false);
  assert.equal(validateHookText('too short').valid, false);
  assert.equal(validateHookText('aaaaaaaaaaaa').valid, false);
  assert.equal(validateHookText('asdfghjkl qwer').valid, false);
  assert.equal(validateHookText('1234567890123').valid, false);
});

test('validateHookText accepts English, Hindi, and Hinglish hooks', () => {
  assert.equal(
    validateHookText('B2B marketers: stop letting webinars die in Google Drive.').valid,
    true
  );
  assert.equal(
    validateHookText('SaaS founders: क्या आपका demo follow-up bot जैसा लगता है?').valid,
    true
  );
  assert.equal(
    validateHookText('Bhai, agar aapka reel 2 second me swipe ho raha hai toh ye dekho.').valid,
    true
  );
});

test('enforceMaxWords caps suggestion at 20 words', () => {
  const longText = Array.from({ length: 28 }, (_, i) => `word${i + 1}`).join(' ');
  const capped = enforceMaxWords(longText, 20);
  assert.equal(capped.split(' ').length, 20);
});

test('PRE_SAVED_EXAMPLE_RESULT has consistent code-calculated scores', () => {
  assert.equal(
    PRE_SAVED_EXAMPLE_RESULT.playerScore,
    computeHookScore(PRE_SAVED_EXAMPLE_RESULT.playerRuleScores)
  );
  assert.equal(
    PRE_SAVED_EXAMPLE_RESULT.aiScore,
    computeHookScore(PRE_SAVED_EXAMPLE_RESULT.aiRuleScores)
  );
});
