// Shared constants for Gull Rock Light: canvas size, scene ids, palette and tuning.
// One job: every magic number the other modules agree on lives here.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;
export const GROUND_Y = 640;

export const SCENE_DOCK = 'dock';
export const SCENE_COTTAGE = 'cottage';
export const SCENE_LAMP_ROOM = 'lamp-room';

export const WALK_SPEED = 260;
export const ARRIVE_DISTANCE = 14;
export const STEP = 1 / 60;

// The storm-night palette: deep teal sea and sky, warm amber lamp light.
export const PALETTE = {
  skyTop: '#0a1a2e',
  skyMid: '#12324a',
  skyHorizon: '#2a4d63',
  seaDeep: '#0b2233',
  seaLight: '#1d4a5e',
  rain: 'rgba(180, 210, 230, 0.35)',
  woodDark: '#4a3423',
  woodLight: '#6e4f30',
  stone: '#5d6670',
  stoneDark: '#3c434b',
  coatYellow: '#e8b73a',
  coatDark: '#b98a22',
  skin: '#e8b98d',
  hair: '#5a3a22',
  shawlGrey: '#7d8894',
  lampAmber: '#ffb347',
  lampCore: '#ffe9a8',
  dialogueBg: 'rgba(8, 18, 30, 0.88)',
  dialogueBorder: '#c9a86a',
  inventoryBg: 'rgba(8, 18, 30, 0.82)',
  text: '#f2ead8',
  textDim: '#b8c4c9',
};

export const ITEM_KEY = 'brass-key';
export const ITEM_LANTERN = 'hand-lantern';
export const ITEM_OIL = 'oil-can';
export const ITEM_MATCHES = 'matches';

export const ITEM_NAMES = {
  [ITEM_KEY]: 'Brass Key',
  [ITEM_LANTERN]: 'Hand Lantern',
  [ITEM_OIL]: 'Oil Can',
  [ITEM_MATCHES]: 'Matches',
};

// How long a dialogue line stays on screen before the idle line returns.
export const DIALOGUE_HOLD_MS = 9000;
