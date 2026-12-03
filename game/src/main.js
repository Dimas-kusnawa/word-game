// Boot and the one loop: input is read every frame and the renderer paints what is there. The
// game moves between three screens: title (how to play), play (five fusion rounds), and the lab
// report at the end of a game.
//
// ?seed=N fixes the five dealt rounds. ?shot=start|play|fusion|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.

import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createGame, startGame, typeLetter, backspace, submitGuess, nextRound, canType } from './state.js';
import { ACTION_BACKSPACE, ACTION_CONFIRM, ACTION_NEXT, ACTION_RESTART, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createAudio } from './audio.js';
import { createShotGame, stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const game = createShotGame();
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game, scene.screen, scene.best, performance.now());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  const audio = createAudio();
  const game = createGame(createRandom(seed));
  let screen = SCREEN_TITLE;
  let best = readBest();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each verdict.
  function announce(message) {
    status.textContent = message;
  }

  function beginGame() {
    startGame(game);
    screen = SCREEN_PLAY;
    announce(`Playing. Round 1 of 5. Fuse ${game.rounds[0].a} and ${game.rounds[0].b}.`);
  }

  function finishGame() {
    screen = SCREEN_OVER;
    if (game.score > best) {
      best = game.score;
      saveBest(best);
    }
    audio.fanfare();
    announce(`Lab report. Score ${game.score}. Best ${best}.`);
  }

  function handleActions() {
    const actions = input.takeActions();
    const letters = input.takeLetters();
    if (screen === SCREEN_TITLE) {
      if (actions & ACTION_CONFIRM) beginGame();
      return;
    }
    if (screen === SCREEN_OVER) {
      if (actions & (ACTION_CONFIRM | ACTION_RESTART)) beginGame();
      return;
    }
    for (const letter of letters) {
      if (canType(game)) {
        typeLetter(game, letter);
        audio.tick();
      }
    }
    if (actions & ACTION_BACKSPACE) backspace(game);
    if (actions & ACTION_CONFIRM) {
      const verdict = submitGuess(game);
      if (verdict !== null) {
        if (verdict.ok) {
          audio.fused();
          announce(`Fused! ${game.guess}, ${verdict.points} points.`);
        } else {
          audio.miss();
          announce(verdict.reason);
        }
      }
    }
    if (actions & ACTION_NEXT) {
      const before = game.roundIndex;
      nextRound(game);
      if (game.phase === 'over') finishGame();
      else if (game.roundIndex !== before) {
        const round = game.rounds[game.roundIndex];
        announce(`Round ${game.roundIndex + 1} of 5. Fuse ${round.a} and ${round.b}.`);
      }
    }
    if (actions & ACTION_RESTART) beginGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    handleActions();
    renderer.draw(game, screen, best, now);
  }

  announce('Portmanteau Lab. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
