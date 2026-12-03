// Keyboard and pointer input. Letters type the fusion; one-shot presses (start/fuse, next,
// restart, backspace) are queued as bit flags and taken once by the loop, so a press between
// two frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_NEXT = 2;
export const ACTION_RESTART = 4;
export const ACTION_BACKSPACE = 8;

const CONFIRM = new Set(['Space', 'Enter']);
const NEXT = new Set(['KeyN']);
const RESTART = new Set(['KeyR']);

export function createInput(target) {
  let actions = 0;
  let letters = '';

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Backspace') {
      if (!event.repeat) actions |= ACTION_BACKSPACE;
      event.preventDefault();
      return;
    }
    if (/^Key[A-Z]$/.test(event.code)) {
      if (!event.repeat) letters += event.code.slice(3);
      event.preventDefault();
      return;
    }
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (NEXT.has(event.code)) {
      if (!event.repeat) actions |= ACTION_NEXT;
    } else if (RESTART.has(event.code)) {
      if (!event.repeat) actions |= ACTION_RESTART;
    } else return;
    event.preventDefault();
  });
  target.addEventListener('pointerdown', () => {
    actions |= ACTION_CONFIRM;
  });

  return {
    /** The letters typed since the last call, in order. */
    takeLetters() {
      const taken = letters;
      letters = '';
      return taken;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
