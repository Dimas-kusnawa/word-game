// The screenshot scenes behind ?shot=start|play|fusion|end. Each one plays the real rules
// forward from a fixed deal of the first five rounds, so the frame is what a short game really
// looks like and the same shot always gives the same frame:
//   start  — the how-to-play title screen (rules, controls, the twist, the worked example)
//   play   — round 2 in progress: SMOG banked, BRUN half-typed for BREAKFAST + LUNCH
//   fusion — round 1 just fused: SMOG submitted, its green/blue splice and +9 on screen
//   end    — the lab report after all five house fusions, score 54, rank WORD SMITH

import { ROUNDS } from './words.js';
import { createGame, stageRounds, submitGuess, nextRound, currentRound } from './state.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** The fixed five rounds every shot deals, in this order. */
const SHOT_ROUNDS = ROUNDS.slice(0, 5);

/** Type `word` into the game one letter at a time, as a player would. */
function typeWord(game, word) {
  for (const letter of word) {
    game.guess += letter;
  }
}

/** Submit the current round's house fusion and move on. */
function playHouseFusion(game) {
  typeWord(game, currentRound(game).house);
  submitGuess(game);
  nextRound(game);
}

/**
 * Set `game` to the named scene (start, play, fusion or end; any other name is start) and return
 * the screen to draw over it and the best score to show.
 */
export function stageShot(name, game) {
  if (name !== 'play' && name !== 'fusion' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  stageRounds(game, SHOT_ROUNDS);
  if (name === 'play') {
    playHouseFusion(game);
    typeWord(game, 'BRUN');
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'fusion') {
    typeWord(game, 'SMOG');
    submitGuess(game);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  for (let index = 0; index < SHOT_ROUNDS.length; index += 1) playHouseFusion(game);
  return { screen: SCREEN_OVER, best: 0 };
}

/** A throwaway game for shot staging (its random source is never used: shots deal fixed rounds). */
export function createShotGame() {
  return createGame(() => 0.5);
}
