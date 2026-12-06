// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between two screens: title and play (the ending is a panel over play).
//
// ?seed=N fixes the rain and the ship. ?shot=dock|cottage|lamp|ending (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { ACTION_CONFIRM, createInput } from './input.js';
import { createRenderer, INVENTORY_Y, inventorySlots } from './render.js';
import { stageShot } from './shots.js';
import { playClick } from './audio.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
// A read-only handle for play-testing and screenshots; the game never reads it.
window.__game = game;

function announce(message) {
  status.textContent = message;
}

/** Inventory clicks: a slot toggles the held object; anything else is the scene. */
function handleInventoryClick(x, y) {
  const world = game.state;
  if (y < INVENTORY_Y) return false;
  const slots = inventorySlots(world.inventory.length);
  for (let index = 0; index < slots.length; index += 1) {
    const slot = slots[index];
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) {
      const item = world.inventory[index];
      world.selectedItem = world.selectedItem === item ? null : item;
      playClick();
      return true;
    }
  }
  return false;
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game, scene.screen, 4.2);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, game, handleInventoryClick);
  let screen = 'title';
  let accumulator = 0;
  let last = performance.now();

  function startGame() {
    screen = 'play';
    announce('Playing. Relight the great lamp before the Aldermere reaches the rocks.');
  }

  function restartGame() {
    game.reset();
    screen = 'play';
    announce('Playing. Relight the great lamp before the Aldermere reaches the rocks.');
  }

  function step() {
    const world = game.state;
    if (screen !== 'play') return;
    const direction = input.direction();
    if (direction !== 0) {
      const scene = game.scenes[world.scene];
      world.player.targetX = Math.max(
        scene.walkMin,
        Math.min(scene.walkMax, world.player.x + direction * 8),
      );
      world.player.pendingAction = null;
    }
    game.step(STEP);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const actions = input.takeActions();
    const world = game.state;
    if (actions & ACTION_CONFIRM) {
      if (screen === 'title') startGame();
      else if (world.flags.won) restartGame();
    }
    if (screen === 'play') {
      while (accumulator >= STEP) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(game, screen, world.time);
  }

  // Leaving the tab never loses progress: the ship only sails while you watch.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) last = performance.now();
  });

  canvas.setAttribute('tabindex', '0');
  announce('Gull Rock Light. Click anywhere to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
