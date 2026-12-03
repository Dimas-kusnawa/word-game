// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** A game is this many fusions, one per round. */
export const ROUNDS_PER_GAME = 5;

/** A fusion must borrow at least this many letters from each source word. */
export const MIN_TAKE = 2;

/** Bonus points for matching the house fusion exactly. */
export const HOUSE_BONUS = 5;

/** Ranks by total score at the end of a game, best first. */
export const RANKS = [
  { min: 70, title: 'WORD SURGEON' },
  { min: 60, title: 'FUSION MASTER' },
  { min: 50, title: 'WORD SMITH' },
  { min: 40, title: 'APPRENTICE FUSER' },
  { min: 0, title: 'LAB INTERN' },
];

export const PALETTE = {
  backdrop: '#14161f',
  backdropEdge: '#1c1f2e',
  panel: '#1e2233',
  panelEdge: '#333a55',
  cardA: '#12291c',
  cardAEdge: '#2f7a4d',
  cardB: '#12233a',
  cardBEdge: '#2f6db3',
  text: '#f2f4f8',
  muted: '#9aa3b2',
  dim: '#6b7280',
  green: '#4ade80',
  greenDim: '#22c55e',
  blue: '#60a5fa',
  blueDim: '#3b82f6',
  amber: '#fbbf24',
  red: '#f87171',
  tile: '#262b3f',
  tileEdge: '#454e6e',
  tileEmpty: '#20242f',
  gold: '#fde68a',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'portmanteau-lab.best';
