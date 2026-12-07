// Pointer and keyboard input for a point-and-click game: the pointer's logical position
// (through the renderer's view transform) and one-shot clicks, plus the few keys the game
// answers to. Clicks are handed to the caller at once — a point-and-click game has no
// held-key steering to queue.
export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;

const CONFIRM = new Set(['Space', 'Enter']);
const MUTE = new Set(['KeyM']);

export function createInput(canvas, toLogical, onMove, onClick, onAction) {
  const pointer = { x: 0, y: 0, inside: false };

  function toLocal(event) {
    const rect = canvas.getBoundingClientRect();
    return toLogical(event.clientX - rect.left, event.clientY - rect.top);
  }

  canvas.addEventListener('pointermove', (event) => {
    const point = toLocal(event);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.inside = true;
    onMove(point.x, point.y);
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
    onMove(-1, -1);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = toLocal(event);
    pointer.x = point.x;
    pointer.y = point.y;
    onClick(point.x, point.y);
    event.preventDefault();
  });
  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) onAction(ACTION_CONFIRM);
      event.preventDefault();
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) onAction(ACTION_MUTE);
    } else if (event.code === 'Escape') {
      onClick(-1, -1);
    }
  });

  return { pointer };
}
