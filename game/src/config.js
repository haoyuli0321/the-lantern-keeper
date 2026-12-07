// Every tuning number, colour and line of dialogue in one place. The scene is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends on
// the screen size.
export const FIELD = { width: 1280, height: 720 };

// The inventory strip and the dialogue box live at the bottom of the scene.
export const INVENTORY = { top: 648, height: 72, slot: 64, gap: 12, firstX: 24 };
export const DIALOGUE = { x: 24, top: 540, width: 1232, height: 96 };

export const PALETTE = {
  backdrop: '#17100a',
  wall: '#6b4a2f',
  wallDark: '#54371f',
  wallLight: '#7d5a3a',
  floor: '#4a2f1c',
  floorLight: '#5d3d24',
  rug: '#8a2f3c',
  rugTrim: '#d9a441',
  skyDusk: '#2c3a6e',
  skyHorizon: '#e07a4f',
  sea: '#1d2f4d',
  seaLight: '#2e4a6e',
  fire: '#ff9a3c',
  fireCore: '#ffd76a',
  lampGlow: '#ffc95e',
  brass: '#c9973f',
  brassDark: '#8a6420',
  panel: '#1d130b',
  panelEdge: '#a97c46',
  text: '#f5e9d3',
  muted: '#c9b18c',
  accent: '#ffc95e',
  bramCoat: '#5d6b4f',
  miraCoat: '#2f6b6b',
  scarf: '#b03a2e',
  title: '#ffd98a',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

// The three hotspots, in logical coordinates. Each one is drawn to look usable: a
// painted object with a soft glow when the pointer rests on it.
export const HOTSPOTS = {
  oilcan: { x: 506, y: 200, width: 108, height: 72, label: 'Oil can' },
  lamp: { x: 496, y: 284, width: 124, height: 156, label: 'Brass lamp' },
  bram: { x: 872, y: 356, width: 168, height: 232, label: 'Old Bram' },
};

// Where Mira stands, and how tall she is drawn.
export const MIRA = { x: 742, y: 588, height: 252 };

// Inventory items, in the order they appear in the strip.
export const ITEMS = {
  matches: { name: 'Matches', blurb: 'A box of matches, nearly full.' },
  watch: { name: 'Pocket watch', blurb: "Bram's old pocket watch. It still keeps perfect time." },
  oilcan: { name: 'Oil can', blurb: 'Half full of lamp oil. Heavy, and it smells of kerosene.' },
};

// Every line of dialogue, keyed so the world can pick the right one for the state.
export const LINES = {
  intro: { speaker: 'Mira', text: 'The lamp has gone dark, and the storm is coming in. The ships need the light tonight — I have to relight it.' },
  oilTake: { speaker: 'Mira', text: 'An oil can, still half full. Bram always kept it on the shelf, out of the damp.' },
  oilGone: { speaker: 'Mira', text: 'The shelf is bare now — the oil can is in my pocket, sloshing gently.' },
  lampDry: { speaker: 'Mira', text: 'The brass lamp is dry as bone. No oil, no flame — no matter how many matches I strike.' },
  lampExamine: { speaker: 'Mira', text: 'The lamp glass is clean, the wick is trimmed. All it wants is oil and a flame.' },
  lampFilled: { speaker: 'Mira', text: 'Oil, glugging into the lamp. Now a flame — one match, struck true.' },
  lampReady: { speaker: 'Mira', text: 'The lamp is full of oil now, the wick dark and ready. One match will do it.' },
  lampBurning: { speaker: 'Mira', text: 'The lamp burns bright and steady, and the whole cottage glows like amber.' },
  lampLit: { speaker: 'Mira', text: 'There she burns! Warm and steady. The light is lit — the ships will find their way home.' },
  matchDry: { speaker: 'Mira', text: 'Strike a match now and it would only burn down to my fingers. The lamp needs oil first.' },
  watchLook: { speaker: 'Mira', text: 'Half past seven. The fishing boats will be rounding the point within the hour.' },
  watchLamp: { speaker: 'Mira', text: 'The watch will not light the lamp, however long I stare at it.' },
  oilOnBram: { speaker: 'Bram', text: 'Oil is for the lamp, girl, not for an old man. Pour it in and be quick about it.' },
  bramFirst: { speaker: 'Bram', text: 'Eh? The lamp, you say? Oil first, girl — a dry lamp will not catch, no matter how many matches you strike.' },
  bramOil: { speaker: 'Bram', text: 'You have the oil? Good. Pour it in the lamp, then strike a match. The sea will not wait for us.' },
  bramFilled: { speaker: 'Bram', text: 'You filled her! Now strike a match, quick — I can hear the first boats on the wind.' },
  bramLit: { speaker: 'Bram', text: 'There she burns. Your grandmother lit that same lamp fifty years ago, and now you. Well done, keeper.' },
  bramAgain: { speaker: 'Bram', text: 'The lamp is lit and the room is warm. Sit a while, keeper — the storm can grumble all it likes.' },
  ground: { speaker: 'Mira', text: 'Rain on the window, fire in the hearth. Somewhere out there, the boats are watching for our light.' },
  ending: { speaker: '', text: 'The light is lit. The ships will find their way home.' },
};
