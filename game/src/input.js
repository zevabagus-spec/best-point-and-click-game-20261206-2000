// Mouse and keyboard input: hover highlights the hotspot under the cursor
// (and says what it answers to), clicks walk Pip there and use it, and the
// inventory strip takes clicks to pick an object up for use.
import { unlockAudio } from './audio.js';
import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

const ACTION_CONFIRM = 1;
const ACTION_MOVE_LEFT = 2;
const ACTION_MOVE_RIGHT = 4;

export { ACTION_CONFIRM, ACTION_MOVE_LEFT, ACTION_MOVE_RIGHT };

/** Convert a client pointer position to the game's logical coordinates. */
function toGameCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

export function createInput(canvas, world, onInventoryClick) {
  let hover = { x: 0, y: 0, hotspot: null };
  let actions = 0;
  const keys = new Set();

  function updateHover(event) {
    const point = toGameCoords(canvas, event.clientX, event.clientY);
    hover = { ...point, hotspot: world.hotspotAt(point.x, point.y) };
    world.state.hoveredHotspot = hover.hotspot ? hover.hotspot.id : null;
    canvas.style.cursor = hover.hotspot ? 'pointer' : 'default';
  }

  canvas.addEventListener('pointermove', updateHover);

  canvas.addEventListener('pointerdown', (event) => {
    unlockAudio();
    // A click is also a confirm: it starts the game from the title panel
    // and restarts it from the ending panel (main.js decides when it counts).
    actions |= ACTION_CONFIRM;
    const point = toGameCoords(canvas, event.clientX, event.clientY);
    // The inventory strip owns the bottom of the screen.
    if (onInventoryClick(point.x, point.y)) return;
    // A click anywhere else: the game walks Pip there and uses what answers.
    world.clickAt(point.x, point.y);
  });

  canvas.addEventListener('keydown', (event) => {
    unlockAudio();
    keys.add(event.key.toLowerCase());
    if (event.key === 'Enter' || event.key === ' ') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    }
  });
  canvas.addEventListener('keyup', (event) => {
    keys.delete(event.key.toLowerCase());
  });

  return {
    /** The hotspot (if any) under the cursor right now, for its label. */
    hovered() {
      return hover;
    },
    /** -1, 0 or 1 from the held arrow/WASD keys. */
    direction() {
      const left = keys.has('arrowleft') || keys.has('a');
      const right = keys.has('arrowright') || keys.has('d');
      if (left && !right) return -1;
      if (right && !left) return 1;
      return 0;
    },
    /** Queued one-shot actions (confirm), cleared on read. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
