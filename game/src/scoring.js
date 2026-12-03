// Judging a fusion: does the typed word start like the first source word, end like the second,
// and is it a real word? Points are the letters borrowed from each side, plus a bonus for the
// house fusion. The verdict always says exactly why a guess failed, so the player can fix it.

import { HOUSE_BONUS, MIN_TAKE } from './config.js';
import { isRealWord } from './words.js';

/** The longest opening of `a` that `word` starts with, or 0 when it does not start like `a`. */
function longestPrefix(word, a) {
  let take = 0;
  const limit = Math.min(word.length - MIN_TAKE, a.length);
  for (let n = MIN_TAKE; n <= limit; n += 1) {
    if (word.startsWith(a.slice(0, n))) take = n;
    else break;
  }
  return take;
}

/** The longest ending of `b` that `word` ends with, using at most `maxLen` letters, or 0. */
function longestSuffix(word, b, maxLen) {
  let take = 0;
  const limit = Math.min(maxLen, b.length);
  for (let n = MIN_TAKE; n <= limit; n += 1) {
    if (word.endsWith(b.slice(-n))) take = n;
    else break;
  }
  return take;
}

/**
 * The best splice of `word` from `a` and `b`: the split (prefix taken, suffix taken) that borrows
 * the most letters in total, preferring a longer prefix on a tie, with at least MIN_TAKE letters
 * from each side and no overlap. Returns { prefix: 0, suffix: 0 } when no such split exists.
 * A greedy longest-prefix-first split would short-change words like SPORK (SPO + ORK, not
 * SPO + RK), so the search runs over totals, largest first.
 */
export function bestSplice(word, a, b) {
  const maxPrefix = Math.min(a.length, word.length - MIN_TAKE);
  const maxSuffix = Math.min(b.length, word.length - MIN_TAKE);
  for (let total = word.length; total >= MIN_TAKE * 2; total -= 1) {
    for (let prefix = Math.min(maxPrefix, total - MIN_TAKE); prefix >= MIN_TAKE; prefix -= 1) {
      const suffix = total - prefix;
      if (suffix < MIN_TAKE || suffix > maxSuffix) continue;
      if (word.startsWith(a.slice(0, prefix)) && word.endsWith(b.slice(-suffix))) {
        return { prefix, suffix };
      }
    }
  }
  return { prefix: 0, suffix: 0 };
}

/**
 * Judge `guess` against the round's two words. Returns { ok, prefix, suffix, points, isHouse,
 * isPerfect, reason }: on a miss, `reason` is the one thing to fix; on a hit, `prefix`/`suffix`
 * are the borrowed letter counts and `isPerfect` means the word is exactly the two borrowed
 * pieces joined, nothing left over.
 */
export function judgeFusion(guess, round) {
  const word = guess.toUpperCase();
  if (word.length < MIN_TAKE * 2) {
    return { ok: false, prefix: 0, suffix: 0, points: 0, isHouse: false, isPerfect: false, reason: 'TOO SHORT — borrow at least 2 letters from each word.' };
  }
  if (longestPrefix(word, round.a) < MIN_TAKE) {
    return { ok: false, prefix: 0, suffix: 0, points: 0, isHouse: false, isPerfect: false, reason: `Must START like ${round.a} — take its first letters.` };
  }
  if (longestSuffix(word, round.b, word.length - MIN_TAKE) < MIN_TAKE) {
    return { ok: false, prefix: 0, suffix: 0, points: 0, isHouse: false, isPerfect: false, reason: `Must END like ${round.b} — take its last letters.` };
  }
  if (!isRealWord(word)) {
    return { ok: false, prefix: 0, suffix: 0, points: 0, isHouse: false, isPerfect: false, reason: 'Not a real word — check the spelling.' };
  }
  const { prefix, suffix } = bestSplice(word, round.a, round.b);
  const isHouse = word === round.house;
  const isPerfect = prefix + suffix === word.length;
  const points = prefix + suffix + (isHouse ? HOUSE_BONUS : 0);
  return { ok: true, prefix, suffix, points, isHouse, isPerfect, reason: '' };
}
