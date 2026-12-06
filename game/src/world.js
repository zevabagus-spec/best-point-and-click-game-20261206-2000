// The game state and its rules: three scenes, hotspots, the inventory, the
// dialogue and the lamp puzzle. Rendering lives in render.js, painting in
// paint.js; this file decides what happens when the player clicks something.
import {
  ARRIVE_DISTANCE,
  DIALOGUE_HOLD_MS,
  GROUND_Y,
  ITEM_KEY,
  ITEM_LANTERN,
  ITEM_MATCHES,
  ITEM_NAMES,
  ITEM_OIL,
  SCENE_COTTAGE,
  SCENE_DOCK,
  SCENE_LAMP_ROOM,
  VIEW_WIDTH,
  WALK_SPEED,
} from './config.js';
import { createRandom } from './random.js';
import { playClick, playError, playLampLit, playPickup, playShipBell as playBell } from './audio.js';

const IDLE_LINES = {
  [SCENE_DOCK]: 'Rain hammers the pier. Somewhere out past the rocks, the Aldermere is running blind.',
  [SCENE_COTTAGE]: 'The cottage smells of peat smoke and old rope. The oil can is on the shelf where Maren left it.',
  [SCENE_LAMP_ROOM]: 'The great lamp waits, cold and dry. Through the glass the sea is black as ink.',
};

/** A hotspot: a labelled, ringed thing the player can walk to and use. */
function hotspot(id, label, x, y, w, h, markerX, markerY, markerR, action) {
  return { id, label, x, y, w, h, markerX, markerY, markerR, action };
}

export function createWorld(seed) {
  const random = createRandom(seed);
  const rainDrops = [];
  for (let i = 0; i < 90; i += 1) {
    rainDrops.push({ x: random.range(-80, VIEW_WIDTH + 80), y: random.range(0, 830), speed: random.range(0, 220) });
  }

  const world = {
    scene: SCENE_DOCK,
    time: 0,
    player: { x: 420, y: GROUND_Y, facing: 1, walking: false, walkPhase: 0, targetX: null, pendingAction: null },
    inventory: [ITEM_KEY, ITEM_LANTERN],
    selectedItem: null,
    flags: {
      metMaren: false,
      hasOil: false,
      hasMatches: false,
      oilTaken: false,
      matchesTaken: false,
      doorUnlocked: false,
      lampOiled: false,
      lampLit: false,
      bellPlayed: false,
      won: false,
    },
    dialogue: { speaker: 'Pip', text: 'First night on the job, and the lamp is already out.', expiresAt: 0 },
    hoveredHotspot: null,
    rainDrops,
    endingAt: null,
  };

  function setDialogue(speaker, text) {
    world.dialogue = { speaker, text, expiresAt: world.time * 1000 + DIALOGUE_HOLD_MS };
  }

  function addItem(item) {
    if (!world.inventory.includes(item)) world.inventory.push(item);
  }

  function talkToMaren() {
    const f = world.flags;
    if (f.lampLit) {
      setDialogue('Maren', 'There she burns, lad. The Aldermere will see her from ten miles off. You did the keeper\'s work tonight.');
    } else if (f.hasOil && f.hasMatches) {
      setDialogue('Maren', 'Oil and matches both? Then up the tower, quick. Pour the oil, strike a match, and mind the lens — it bites.');
    } else if (f.hasOil) {
      setDialogue('Maren', 'You found the oil. Matches are on the mantel, next to my pipe. The lamp takes both, mind.');
    } else if (f.metMaren) {
      setDialogue('Maren', 'The oil can is on the cottage shelf, and the matches on the mantel. The lamp room door takes your brass key.');
    } else {
      f.metMaren = true;
      setDialogue('Maren', 'Pip! The great lamp\'s gone out and the Aldermere is coming in on the tide. Oil\'s in the cottage — go, before she finds the rocks.');
    }
  }

  function tryUseItem(item, target) {
    const f = world.flags;
    if (target === 'lamp-door' && item === ITEM_KEY) {
      if (f.doorUnlocked) {
        setDialogue('Pip', 'Already unlocked. Up the stairs, then.');
        goTo(SCENE_LAMP_ROOM);
        return;
      }
      f.doorUnlocked = true;
      playPickup();
      setDialogue('Pip', 'The brass key turns. The lamp room door swings open on its hinges.');
      return;
    }
    if (target === 'great-lamp' && item === ITEM_OIL) {
      if (f.lampOiled) {
        setDialogue('Pip', 'The lamp is already full of oil. It only wants a flame now.');
        return;
      }
      f.lampOiled = true;
      world.inventory = world.inventory.filter((held) => held !== ITEM_OIL);
      world.selectedItem = null;
      playPickup();
      setDialogue('Pip', 'Oil glugs into the reservoir. One match and she\'ll burn.');
      return;
    }
    if (target === 'great-lamp' && item === ITEM_MATCHES) {
      if (f.lampLit) {
        setDialogue('Pip', 'She\'s burning bright already. Best leave her be.');
        return;
      }
      if (!f.lampOiled) {
        playError();
        setDialogue('Pip', 'The lamp is dry as bone — a match would only scorch the wick. She needs oil first.');
        return;
      }
      f.lampLit = true;
      world.inventory = world.inventory.filter((held) => held !== ITEM_MATCHES);
      world.selectedItem = null;
      world.endingAt = world.time;
      playLampLit();
      setDialogue('Pip', 'The wick catches — and the light goes rolling out across the black water!');
      return;
    }
    playError();
    const targetName = target === 'great-lamp' ? 'the great lamp' : 'that';
    setDialogue('Pip', `The ${ITEM_NAMES[item].toLowerCase()} won't help with ${targetName}. Think, Pip — what does the story need?`);
  }

  function goTo(scene) {
    world.scene = scene;
    world.player.targetX = null;
    world.player.pendingAction = null;
    world.player.walking = false;
    world.hoveredHotspot = null;
    if (scene === SCENE_DOCK) world.player.x = 640;
    if (scene === SCENE_COTTAGE) world.player.x = 300;
    if (scene === SCENE_LAMP_ROOM) world.player.x = 420;
    playClick();
  }

  const scenes = {
    [SCENE_DOCK]: {
      walkMin: 90,
      walkMax: VIEW_WIDTH - 90,
      hotspots: [
        hotspot('maren', 'Talk to Maren', 690, 540, 90, 110, 735, 590, 62, () => talkToMaren()),
        hotspot('cottage-door', 'Enter the cottage', 1000, 470, 120, 170, 1060, 545, 66, () => {
          setDialogue('Pip', 'Inside, out of the rain. The oil can is on the shelf.');
          goTo(SCENE_COTTAGE);
        }),
        hotspot('lamp-door', 'Climb to the lamp room', 300, 500, 90, 150, 345, 570, 60, () => {
          if (!world.flags.doorUnlocked) {
            playError();
            setDialogue('Pip', 'Locked. The brass key Maren gave me should open it.');
            return;
          }
          setDialogue('Pip', 'Up the winding stair, two steps at a time.');
          goTo(SCENE_LAMP_ROOM);
        }),
        hotspot('rowboat', 'Look at the rowboat', 180, 590, 190, 60, 180, 610, 56, () => {
          setDialogue('Pip', 'The rowboat rides low, full of rain. If the lamp stays dark, that\'s the boat that rows out to count the wreck.');
        }),
        hotspot('crates', 'Look at the crates', 830, 580, 130, 70, 895, 600, 52, () => {
          setDialogue('Pip', 'Crates of lamp oil — every one of them empty. Trust Maren to keep the last can indoors.');
        }),
      ],
    },
    [SCENE_COTTAGE]: {
      walkMin: 120,
      walkMax: VIEW_WIDTH - 120,
      hotspots: [
        hotspot('oil-can', 'Take the oil can', 980, 330, 90, 90, 1025, 370, 46, () => {
          if (world.flags.oilTaken) {
            setDialogue('Pip', 'The shelf is bare now. The oil is in my pack.');
            return;
          }
          world.flags.oilTaken = true;
          world.flags.hasOil = true;
          addItem(ITEM_OIL);
          playPickup();
          setDialogue('Pip', 'The oil can — heavy, and still half full. Maren always keeps one back.');
        }),
        hotspot('matches', 'Take the matches', 590, 460, 90, 60, 635, 485, 44, () => {
          if (world.flags.matchesTaken) {
            setDialogue('Pip', 'Only pipe ash left on the mantel. The matches are in my pocket.');
            return;
          }
          world.flags.matchesTaken = true;
          world.flags.hasMatches = true;
          addItem(ITEM_MATCHES);
          playPickup();
          setDialogue('Pip', 'Matches, dry as tinder in their tin. One spark is all the lamp needs.');
        }),
        hotspot('kettle', 'Look at the kettle', 210, 430, 100, 80, 260, 460, 44, () => {
          setDialogue('Pip', 'The kettle sings on the hob. Maren\'s tea can wait — the Aldermere cannot.');
        }),
        hotspot('cottage-window', 'Look out the window', 640, 280, 130, 110, 705, 330, 52, () => {
          setDialogue('Pip', 'Through the glass: black sea, black sky, and one small light moving toward the rocks. Hurry.');
        }),
        hotspot('cottage-exit', 'Back out to the dock', 80, 480, 100, 160, 130, 550, 56, () => {
          setDialogue('Pip', 'Back into the rain. The tower door is waiting for the brass key.');
          goTo(SCENE_DOCK);
        }),
      ],
    },
    [SCENE_LAMP_ROOM]: {
      walkMin: 140,
      walkMax: VIEW_WIDTH - 140,
      hotspots: [
        hotspot('great-lamp', 'The great lamp', 560, 200, 180, 220, 650, 300, 78, () => {
          const f = world.flags;
          if (f.lampLit) {
            setDialogue('Pip', 'She burns steady and gold. The Aldermere will see her for miles.');
          } else if (f.lampOiled) {
            setDialogue('Pip', 'The reservoir is full. Now a match — steady hands, Pip.');
          } else {
            setDialogue('Pip', 'The great lamp, cold and dry. She needs oil first, then a flame.');
          }
        }),
        hotspot('lens', 'Look at the lens', 860, 240, 110, 130, 915, 300, 50, () => {
          setDialogue('Pip', 'The lens is a great glass eye. One fingerprint on it and the beam goes crooked — hands off.');
        }),
        hotspot('logbook', 'Read the logbook', 250, 430, 110, 90, 305, 470, 46, () => {
          setDialogue('Logbook', '"Nov 12 — lamp out twice in the gale. The boy Pip learns quick. The sea does not forgive a dark tower."');
        }),
        hotspot('lamp-window', 'Look out at the sea', 1080, 250, 120, 130, 1140, 310, 52, () => {
          const f = world.flags;
          if (f.lampLit) setDialogue('Pip', 'There — the Aldermere\'s lights are turning. She\'s seen the beam. She\'s turning away!');
          else setDialogue('Pip', 'From up here the Aldermere is a speck of light sliding toward the rocks. Not long now.');
        }),
        hotspot('lamp-stairs', 'Down the stairs', 90, 480, 100, 160, 140, 550, 56, () => {
          setDialogue('Pip', 'Down the winding stair, back to the rain.');
          goTo(SCENE_DOCK);
        }),
      ],
    },
  };

  function hotspotAt(x, y) {
    for (const spot of scenes[world.scene].hotspots) {
      if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
    }
    return null;
  }

  /** Walk to a hotspot, then run its action on arrival (or at once if close). */
  function activateHotspot(spot) {
    const player = world.player;
    const targetX = Math.max(scenes[world.scene].walkMin, Math.min(scenes[world.scene].walkMax, spot.markerX));
    player.targetX = targetX;
    player.pendingAction = () => {
      if (world.selectedItem) {
        const item = world.selectedItem;
        tryUseItem(item, spot.id);
      } else {
        spot.action();
      }
    };
    if (Math.abs(player.x - targetX) <= ARRIVE_DISTANCE + 30) {
      player.targetX = null;
      const action = player.pendingAction;
      player.pendingAction = null;
      action();
    }
  }

  /** A click on the scene: a hotspot, or open ground to walk to. */
  function clickAt(x, y) {
    const spot = hotspotAt(x, y);
    if (spot) {
      activateHotspot(spot);
      return;
    }
    const scene = scenes[world.scene];
    world.player.targetX = Math.max(scene.walkMin, Math.min(scene.walkMax, x));
    world.player.pendingAction = null;
  }

  function step(dt) {
    world.time += dt;
    const player = world.player;
    if (player.targetX !== null) {
      const distance = player.targetX - player.x;
      if (Math.abs(distance) <= ARRIVE_DISTANCE) {
        player.x = player.targetX;
        player.targetX = null;
        player.walking = false;
        if (player.pendingAction) {
          const action = player.pendingAction;
          player.pendingAction = null;
          action();
        }
      } else {
        player.facing = distance > 0 ? 1 : -1;
        player.walking = true;
        player.walkPhase += dt * 10;
        player.x += Math.sign(distance) * WALK_SPEED * dt;
      }
    } else {
      player.walking = false;
    }
    // The ending: a few seconds after the lamp catches, the bell tolls and the
    // ending panel takes over.
    if (world.flags.lampLit && world.endingAt !== null && !world.flags.won && world.time - world.endingAt > 3.5) {
      world.flags.won = true;
      if (!world.flags.bellPlayed) {
        world.flags.bellPlayed = true;
        playBell();
      }
      setDialogue('Maren', 'She turned! The Aldermere turned away from the rocks. Gull Rock Light burns again.');
    }
    if (world.dialogue.expiresAt > 0 && world.time * 1000 > world.dialogue.expiresAt) {
      world.dialogue = { speaker: '', text: '', expiresAt: 0 };
    }
  }

  /** The line shown when no fresh dialogue is on screen. */
  function idleLine() {
    return IDLE_LINES[world.scene];
  }

  /** How close the ship is, 0..1, purely visual storytelling. */
  function shipApproach() {
    return Math.min(0.85, world.time / 420);
  }

  /** Put the world into a staged state for a screenshot scene. */
  function stageShot(name) {
    world.flags.metMaren = true;
    if (name === 'cottage') {
      world.scene = SCENE_COTTAGE;
      world.player.x = 560;
      world.player.facing = 1;
      world.flags.oilTaken = true;
      world.flags.hasOil = true;
      world.flags.matchesTaken = true;
      world.flags.hasMatches = true;
      addItem(ITEM_OIL);
      addItem(ITEM_MATCHES);
      setDialogue('Pip', 'Matches, dry as tinder in their tin. One spark is all the lamp needs.');
    } else if (name === 'lamp') {
      world.scene = SCENE_LAMP_ROOM;
      world.player.x = 430;
      world.player.facing = 1;
      world.flags.doorUnlocked = true;
      world.flags.oilTaken = true;
      world.flags.hasOil = true;
      world.flags.matchesTaken = true;
      world.flags.hasMatches = true;
      world.flags.lampOiled = true;
      addItem(ITEM_MATCHES);
      setDialogue('Pip', 'The reservoir is full. Now a match — steady hands, Pip.');
    } else if (name === 'ending') {
      world.scene = SCENE_LAMP_ROOM;
      world.player.x = 430;
      world.player.facing = 1;
      world.flags.doorUnlocked = true;
      world.flags.lampOiled = true;
      world.flags.lampLit = true;
      world.flags.won = true;
      world.flags.bellPlayed = true;
      setDialogue('Maren', 'She turned! The Aldermere turned away from the rocks. Gull Rock Light burns again.');
    } else {
      world.scene = SCENE_DOCK;
      world.player.x = 480;
      world.player.facing = 1;
      setDialogue('Maren', 'Pip! The great lamp\'s gone out and the Aldermere is coming in on the tide. Oil\'s in the cottage — go, before she finds the rocks.');
    }
  }

  function reset() {
    world.scene = SCENE_DOCK;
    world.time = 0;
    world.player.x = 420;
    world.player.facing = 1;
    world.player.targetX = null;
    world.player.pendingAction = null;
    world.player.walking = false;
    world.inventory = [ITEM_KEY, ITEM_LANTERN];
    world.selectedItem = null;
    world.endingAt = null;
    for (const key of Object.keys(world.flags)) world.flags[key] = false;
    world.dialogue = { speaker: 'Pip', text: 'First night on the job, and the lamp is already out.', expiresAt: 0 };
  }

  return {
    state: world,
    scenes,
    hotspotAt,
    clickAt,
    activateHotspot,
    tryUseItem,
    setDialogue,
    step,
    idleLine,
    shipApproach,
    stageShot,
    reset,
  };
}
