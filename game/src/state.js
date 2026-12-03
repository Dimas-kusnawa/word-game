// The game state: five rounds, one fusion each, and the score. No drawing here, no input here —
// just the rules moving forward: type letters, submit a fusion, see the verdict, next round.

import { HOUSE_BONUS, RANKS, ROUNDS_PER_GAME } from './config.js';
import { ROUNDS } from './words.js';
import { shuffled } from './random.js';
import { judgeFusion } from './scoring.js';

/** A fresh game that has not started: title screen, no rounds dealt yet. */
export function createGame(random) {
  return {
    random,
    phase: 'title',
    rounds: [],
    roundIndex: 0,
    guess: '',
    verdict: null,
    attempts: 0,
    score: 0,
    best: 0,
    results: [],
  };
}

/** Deal five rounds and start the first one. */
export function startGame(game) {
  game.rounds = shuffled(ROUNDS, game.random).slice(0, ROUNDS_PER_GAME);
  game.roundIndex = 0;
  game.score = 0;
  game.results = [];
  game.phase = 'play';
  beginRound(game);
}

/**
 * Deal a fixed list of rounds (for screenshots): the same order every time, no shuffle.
 * Used only by shots.js; the live game always deals through startGame.
 */
export function stageRounds(game, rounds) {
  game.rounds = rounds.slice();
  game.roundIndex = 0;
  game.score = 0;
  game.results = [];
  game.phase = 'play';
  beginRound(game);
}

/** Set up the current round's blank guess, clear verdict and reset the attempt count. */
function beginRound(game) {
  game.guess = '';
  game.verdict = null;
  game.attempts = 0;
}

/** The round being played now. */
export function currentRound(game) {
  return game.rounds[game.roundIndex];
}

/** Type one letter into the fusion; at most 16 letters, letters only. Typing after a miss clears the miss verdict so the player can fix the word. */
export function typeLetter(game, letter) {
  if (game.phase !== 'play' || (game.verdict !== null && game.verdict.ok)) return;
  if (game.verdict !== null && !game.verdict.ok) game.verdict = null;
  if (/^[A-Z]$/.test(letter) && game.guess.length < 16) game.guess += letter;
}

/** Erase the last typed letter; also clears a miss verdict. */
export function backspace(game) {
  if (game.phase !== 'play' || (game.verdict !== null && game.verdict.ok)) return;
  if (game.verdict !== null && !game.verdict.ok) game.verdict = null;
  game.guess = game.guess.slice(0, -1);
}

/**
 * Submit the typed fusion. A miss is judged, counted as an attempt and shown with its reason,
 * and the player may fix the word and try again; a hit banks the points (the +5 house bonus only
 * on a first try), records the round, and ends it. A round already banked cannot be re-judged.
 */
export function submitGuess(game) {
  if (game.phase !== 'play' || game.guess.length === 0) return null;
  if (game.verdict !== null && game.verdict.ok) return null;
  const round = currentRound(game);
  const verdict = judgeFusion(game.guess, round);
  if (!verdict.ok) {
    game.attempts += 1;
    game.verdict = verdict;
    return verdict;
  }
  if (game.attempts > 0 && verdict.isHouse) verdict.points -= HOUSE_BONUS;
  game.verdict = verdict;
  game.score += verdict.points;
  game.results.push({
    a: round.a,
    b: round.b,
    house: round.house,
    guess: game.guess,
    ok: true,
    points: verdict.points,
  });
  return verdict;
}

/** Move on: next round, or the report when the five rounds are done. Only after a banked hit. */
export function nextRound(game) {
  if (game.phase !== 'play' || game.verdict === null || !game.verdict.ok) return;
  game.roundIndex += 1;
  if (game.roundIndex >= game.rounds.length) game.phase = 'over';
  else beginRound(game);
}

/** The rank title for a final score. */
export function rankFor(score) {
  for (const rank of RANKS) {
    if (score >= rank.min) return rank.title;
  }
  return 'LAB INTERN';
}

/** True when the player may type: mid-round, before the verdict is banked. */
export function canType(game) {
  return game.phase === 'play' && !(game.verdict !== null && game.verdict.ok);
}
