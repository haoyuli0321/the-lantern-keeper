// The game's rules and state, with no drawing and no browser in it: Mira, the cottage, the
// three hotspots and the inventory. A click is resolved here — take an item, use an item on a
// hotspot, or talk to Bram — and the dialogue line it produces is stored on the state, so the
// renderer only ever paints what is there. Bram remembers what has happened: his lines change
// once the oil is taken and again once the lamp is filled.
import { HOTSPOTS, INVENTORY, LINES } from './config.js';

export const EVENT_PICKUP = 1;
export const EVENT_FILL = 2;
export const EVENT_LIGHT = 4;
export const EVENT_TALK = 8;

const WINDOW = { x: 60, y: 60, width: 300, height: 300 };

function inside(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height;
}

export function createWorld(random) {
  const state = {
    screen: 'title',
    time: 0,
    oilTaken: false,
    lampFilled: false,
    lampLit: false,
    talkedBram: false,
    inventory: ['matches', 'watch'],
    selected: null,
    dialogue: null,
    hover: null,
    flicker: 0,
  };

  function reset() {
    state.screen = 'title';
    state.time = 0;
    state.oilTaken = false;
    state.lampFilled = false;
    state.lampLit = false;
    state.talkedBram = false;
    state.inventory = ['matches', 'watch'];
    state.selected = null;
    state.dialogue = null;
    state.hover = null;
    state.flicker = 0;
  }

  function say(key) {
    state.dialogue = LINES[key];
  }

  function takeOil() {
    state.oilTaken = true;
    state.inventory.push('oilcan');
    say('oilTake');
    return EVENT_PICKUP;
  }

  function useOnLamp() {
    if (state.lampLit) {
      say('lampBurning');
      return 0;
    }
    if (state.selected === 'oilcan') {
      if (state.lampFilled) {
        say('lampExamine');
        return 0;
      }
      state.lampFilled = true;
      state.inventory = state.inventory.filter((item) => item !== 'oilcan');
      state.selected = null;
      say('lampFilled');
      return EVENT_FILL;
    }
    if (state.selected === 'matches') {
      if (!state.lampFilled) {
        say('matchDry');
        return 0;
      }
      state.lampLit = true;
      state.selected = null;
      state.screen = 'end';
      say('lampLit');
      return EVENT_LIGHT;
    }
    if (state.selected === 'watch') {
      say('watchLamp');
      return 0;
    }
    say(state.lampFilled ? 'lampReady' : 'lampDry');
    return 0;
  }

  function talkToBram() {
    state.talkedBram = true;
    if (state.selected === 'oilcan') {
      say('oilOnBram');
      return EVENT_TALK;
    }
    if (state.lampLit) {
      say(state.dialogue && state.dialogue.text === LINES.bramLit.text ? 'bramAgain' : 'bramLit');
      return EVENT_TALK;
    }
    if (state.lampFilled) {
      say('bramFilled');
      return EVENT_TALK;
    }
    if (state.oilTaken) {
      say('bramOil');
      return EVENT_TALK;
    }
    say('bramFirst');
    return EVENT_TALK;
  }

  function hotspotAt(x, y) {
    for (const id of Object.keys(HOTSPOTS)) {
      if (inside(HOTSPOTS[id], x, y)) return id;
    }
    return null;
  }

  function inventorySlotAt(x, y) {
    if (y < INVENTORY.top || y >= INVENTORY.top + INVENTORY.height) return -1;
    for (let index = 0; index < state.inventory.length; index += 1) {
      // Slots start after the "Pack" label, exactly where the renderer draws them.
      const slotX = INVENTORY.firstX + 76 + index * (INVENTORY.slot + INVENTORY.gap);
      if (x >= slotX && x < slotX + INVENTORY.slot) return index;
    }
    return -1;
  }

  /**
   * Resolve one click at logical coordinates. Returns event flags for sound and
   * announcements. Clicking a hotspot with an inventory item selected uses the item
   * there; clicking an inventory slot selects or deselects that item.
   */
  function clickAt(x, y) {
    if (state.screen === 'title') {
      state.screen = 'play';
      say('intro');
      return 0;
    }
    if (state.screen === 'end') {
      reset();
      state.screen = 'play';
      say('intro');
      return 0;
    }
    const slot = inventorySlotAt(x, y);
    if (slot >= 0) {
      const item = state.inventory[slot];
      state.selected = state.selected === item ? null : item;
      if (item === 'watch' && state.selected === 'watch') say('watchLook');
      return 0;
    }
    const hotspot = hotspotAt(x, y);
    if (hotspot === 'oilcan') {
      if (!state.oilTaken) return takeOil();
      say('oilGone');
      return 0;
    }
    if (hotspot === 'lamp') return useOnLamp();
    if (hotspot === 'bram') return talkToBram();
    if (inside(WINDOW, x, y)) {
      state.selected = null;
      say('ground');
      return 0;
    }
    state.selected = null;
    return 0;
  }

  /** Advance the clock the renderer reads for fire, beam and idle motion. */
  function step(dt) {
    state.time += dt;
    state.flicker = random();
  }

  /** Stage a scene directly (used by the screenshot scenes, which drive the real clicks). */
  function setScene(patch) {
    Object.assign(state, patch);
  }

  reset();
  return { state, reset, step, clickAt, hotspotAt, inventorySlotAt, setScene, say };
}
