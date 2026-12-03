// Everything drawn: the how-to-play title screen, the round in progress with its verdict, and
// the end-of-game lab report. One canvas, 1280x720 logical pixels, big type everywhere so every
// screen reads at a glance when shrunk.

import { FIELD, PALETTE, FONT, ROUNDS_PER_GAME } from './config.js';
import { rankFor } from './state.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const W = FIELD.width;
const H = FIELD.height;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 400, align = 'center', italic = false) {
  ctx.fillStyle = color;
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function textWidth(ctx, str, size, weight = 400, italic = false) {
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${FONT}`;
  return ctx.measureText(str).width;
}

/** One letter tile. */
function tile(ctx, letter, x, y, size, fill, edge, color) {
  rr(ctx, x, y, size, size, 9);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = edge;
  ctx.stroke();
  text(ctx, letter, x + size / 2, y + size / 2 + size * 0.36, size * 0.58, color, 700);
}

/** A word as centred tiles starting at `cx - width/2`; returns the total width drawn. */
function wordTiles(ctx, word, cx, y, size, gap, fillFor) {
  const width = word.length * size + (word.length - 1) * gap;
  let x = cx - width / 2;
  for (let i = 0; i < word.length; i += 1) {
    const style = fillFor(i, word[i]);
    tile(ctx, word[i], x, y, size, style.fill, style.edge, style.color);
    x += size + gap;
  }
  return width;
}

function backdrop(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, PALETTE.backdropEdge);
  gradient.addColorStop(1, PALETTE.backdrop);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);
}

function header(ctx, game, best) {
  text(ctx, 'PORTMANTEAU LAB', 40, 48, 26, PALETTE.text, 800, 'left');
  const right = `ROUND ${game.roundIndex + 1}/${game.rounds.length || ROUNDS_PER_GAME}   ·   SCORE ${game.score}   ·   BEST ${Math.max(best, game.score)}`;
  text(ctx, right, W - 40, 48, 24, PALETTE.muted, 600, 'right');
}

function sourceCard(ctx, x, y, w, h, label, word, fill, edge) {
  rr(ctx, x, y, w, h, 16);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = edge;
  ctx.stroke();
  text(ctx, label, x + 26, y + 34, 20, PALETTE.muted, 700, 'left');
  const size = Math.min(56, Math.floor((w - 48) / word.length) - 6);
  const gap = 6;
  wordTiles(ctx, word, x + w / 2, y + h / 2 - size / 2 + 12, size, gap, () => ({ fill: PALETTE.tile, edge, color: PALETTE.text }));
}

function drawTitle(ctx, now) {
  text(ctx, 'A WORD GAME  ·  5 ROUNDS  ·  ONE FUSION EACH', W / 2, 66, 22, PALETTE.muted, 600);
  const first = 'PORTMANTEAU';
  const second = ' LAB';
  const size = 76;
  const total = textWidth(ctx, first, size, 800) + textWidth(ctx, second, size, 800);
  let x = W / 2 - total / 2;
  text(ctx, first, x, 158, size, PALETTE.text, 800, 'left');
  x += textWidth(ctx, first, size, 800);
  text(ctx, second, x, 158, size, PALETTE.amber, 800, 'left');
  text(ctx, 'Two words walk in. One word walks out.', W / 2, 206, 30, PALETTE.muted, 400);

  rr(ctx, 180, 240, 920, 300, 18);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  text(ctx, 'THE TWIST', 220, 284, 24, PALETTE.amber, 800, 'left');
  text(ctx, '1 — Fuse ONE real word out of the two words.', 220, 326, 26, PALETTE.text, 400, 'left');
  text(ctx, '2 — It must START like word 1 and END like word 2.', 220, 362, 26, PALETTE.text, 400, 'left');
  text(ctx, '3 — Borrow 2+ letters from each side. More letters = more points.', 220, 398, 26, PALETTE.text, 400, 'left');
  text(ctx, '4 — Match the house fusion for +5. Surprise blends count too!', 220, 434, 26, PALETTE.text, 400, 'left');

  const y = 462;
  const size2 = 40;
  const gap = 5;
  const wSmoke = 5 * size2 + 4 * gap;
  const wFog = 3 * size2 + 2 * gap;
  const wSmog = 4 * size2 + 3 * gap;
  const plus = 44;
  const arrow = 44;
  const label = '  +9  PERFECT SPLICE';
  const labelW = textWidth(ctx, label, 24, 800);
  const totalW = wSmoke + plus + wFog + arrow + wSmog + labelW;
  let cx = W / 2 - totalW / 2;
  wordTiles(ctx, 'SMOKE', cx + wSmoke / 2, y, size2, gap, () => ({ fill: PALETTE.cardA, edge: PALETTE.cardAEdge, color: PALETTE.text }));
  cx += wSmoke;
  text(ctx, '+', cx + plus / 2, y + 32, 34, PALETTE.muted, 700);
  cx += plus;
  wordTiles(ctx, 'FOG', cx + wFog / 2, y, size2, gap, () => ({ fill: PALETTE.cardB, edge: PALETTE.cardBEdge, color: PALETTE.text }));
  cx += wFog;
  text(ctx, '→', cx + arrow / 2, y + 32, 34, PALETTE.muted, 700);
  cx += arrow;
  wordTiles(ctx, 'SMOG', cx + wSmog / 2, y, size2, gap, (i) => (i < 2
    ? { fill: PALETTE.cardA, edge: PALETTE.green, color: PALETTE.green }
    : { fill: PALETTE.cardB, edge: PALETTE.blue, color: PALETTE.blue }));
  cx += wSmog;
  text(ctx, label, cx, y + 32, 24, PALETTE.amber, 800, 'left');

  text(ctx, 'TYPE letters  ·  ENTER fuse  ·  N next round  ·  R restart', W / 2, 592, 22, PALETTE.muted, 400);
  text(ctx, 'PRESS SPACE OR CLICK TO START', W / 2, 648, 28, PALETTE.amber, 800);
}

function drawPlay(ctx, game, best, now) {
  header(ctx, game, best);
  const round = game.rounds[game.roundIndex];
  sourceCard(ctx, 80, 104, 470, 158, 'WORD 1', round.a, PALETTE.cardA, PALETTE.cardAEdge);
  text(ctx, '+', W / 2, 200, 64, PALETTE.muted, 700);
  sourceCard(ctx, 730, 104, 470, 158, 'WORD 2', round.b, PALETTE.cardB, PALETTE.cardBEdge);

  const clue = `CLUE — ${round.hint}`;
  text(ctx, clue, W / 2, 300, 27, PALETTE.gold, 400, 'center', true);

  text(ctx, 'YOUR FUSION', W / 2, 356, 22, PALETTE.muted, 700);
  if (game.guess.length > 0) {
    const size = 56;
    const gap = 6;
    const width = game.guess.length * size + (game.guess.length - 1) * gap;
    let x = W / 2 - width / 2;
    for (let i = 0; i < game.guess.length; i += 1) {
      tile(ctx, game.guess[i], x, 376, size, PALETTE.tile, PALETTE.tileEdge, PALETTE.text);
      x += size + gap;
    }
    if (!(game.verdict !== null && game.verdict.ok) && Math.floor(now / 450) % 2 === 0) {
      rr(ctx, x, 376, 6, 56, 3);
      ctx.fillStyle = PALETTE.amber;
      ctx.fill();
    }
  } else {
    text(ctx, '— type letters —', W / 2, 416, 26, PALETTE.dim, 400);
  }
  text(ctx, `starts like ${round.a}  ·  ends like ${round.b}`, W / 2, 478, 22, PALETTE.muted, 400);

  const verdict = game.verdict;
  if (verdict !== null && verdict.ok) {
    const size = 52;
    const gap = 6;
    wordTiles(ctx, game.guess, W / 2, 508, size, gap, (i) => {
      if (i < verdict.prefix) return { fill: PALETTE.cardA, edge: PALETTE.green, color: PALETTE.green };
      if (i >= game.guess.length - verdict.suffix) return { fill: PALETTE.cardB, edge: PALETTE.blue, color: PALETTE.blue };
      return { fill: PALETTE.tile, edge: PALETTE.tileEdge, color: PALETTE.text };
    });
    const line = verdict.isHouse && verdict.isPerfect
      ? `✓  HOUSE FUSION! PERFECT SPLICE  —  +${verdict.points} PTS`
      : verdict.isHouse
        ? `✓  HOUSE FUSION!  —  +${verdict.points} PTS`
        : verdict.isPerfect
          ? `✓  PERFECT SPLICE  —  +${verdict.points} PTS`
          : `✓  FUSED!  —  +${verdict.points} PTS`;
    text(ctx, line, W / 2, 606, 32, PALETTE.green, 800);
    const parts = `${game.guess.slice(0, verdict.prefix)} + ${game.guess.slice(-verdict.suffix)}  —  from ${round.a} and ${round.b}`;
    const next = game.roundIndex + 1 >= game.rounds.length ? 'press N for your lab report' : 'press N for the next round';
    text(ctx, `${parts}  ·  ${next}`, W / 2, 644, 24, PALETTE.muted, 400);
  } else if (verdict !== null) {
    text(ctx, `✗  ${verdict.reason}`, W / 2, 556, 30, PALETTE.red, 700);
    text(ctx, 'Fix the word and press ENTER — the round is still yours.', W / 2, 600, 24, PALETTE.muted, 400);
  } else {
    text(ctx, 'Example: SMOKE + FOG → SMOG borrows 2 + 2 letters, +5 house bonus = 9 pts.', W / 2, 556, 22, PALETTE.dim, 400);
  }

  text(ctx, 'ENTER fuse  ·  BACKSPACE fix  ·  N next  ·  R restart', W / 2, 692, 20, PALETTE.dim, 400);
}

function drawOver(ctx, game, best, now) {
  text(ctx, 'LAB REPORT', W / 2, 104, 56, PALETTE.text, 800);
  text(ctx, 'Your five fusions, judged.', W / 2, 148, 26, PALETTE.muted, 400);
  text(ctx, `SCORE  ${game.score}`, W / 2, 226, 64, PALETTE.amber, 800);
  text(ctx, `RANK: ${rankFor(game.score)}`, W / 2, 272, 30, PALETTE.green, 700);
  if (game.score > best && game.score > 0) {
    text(ctx, '★ NEW BEST!', W / 2, 310, 26, PALETTE.amber, 800);
  } else {
    text(ctx, `BEST ${Math.max(best, game.score)}`, W / 2, 310, 24, PALETTE.muted, 600);
  }

  const top = 348;
  const rowH = 56;
  game.results.forEach((result, index) => {
    const y = top + index * rowH;
    if (index % 2 === 0) {
      rr(ctx, 220, y - 34, 840, 48, 10);
      ctx.fillStyle = PALETTE.panel;
      ctx.fill();
    }
    text(ctx, `${index + 1}.  ${result.a} + ${result.b}`, 240, y, 26, PALETTE.text, 400, 'left');
    const middle = `→ ${result.guess}`;
    text(ctx, middle, 700, y, 28, PALETTE.text, 700);
    const houseNote = result.guess !== result.house ? `  (house: ${result.house})` : '';
    if (houseNote) text(ctx, houseNote, 700 + textWidth(ctx, middle, 28, 700) / 2 + 8, y, 22, PALETTE.muted, 400, 'left');
    const right = result.ok ? `✓ ${result.points} pts` : '✗ 0 pts';
    text(ctx, right, 1040, y, 26, result.ok ? PALETTE.green : PALETTE.red, 700, 'right');
  });

  text(ctx, 'PRESS R OR CLICK TO PLAY AGAIN', W / 2, 668, 26, PALETTE.amber, 800);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    /** Paint the current screen. `now` is performance.now(), for blinking. */
    draw(game, screen, best, now) {
      backdrop(ctx);
      if (screen === SCREEN_TITLE) drawTitle(ctx, now);
      else if (screen === SCREEN_OVER) drawOver(ctx, game, best, now);
      else drawPlay(ctx, game, best, now);
    },
  };
}
