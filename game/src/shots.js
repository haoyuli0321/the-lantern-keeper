// The screenshot scenes behind ?shot=start|play|puzzle|end. Each one drives the real game
// forward from a fresh world by calling the same clickAt the player uses, at the same
// hotspot centres, and freezes the clock at a fixed time — so the frame is what a real game
// looks like at that moment, and the same seed always gives the same frame.
import { HOTSPOTS, INVENTORY } from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const SHOT_TIME = 2.4;

function centre(hotspot) {
  return { x: hotspot.x + hotspot.width / 2, y: hotspot.y + hotspot.height / 2 };
}

function clickHotspot(world, id) {
  const point = centre(HOTSPOTS[id]);
  return world.clickAt(point.x, point.y);
}

function clickSlot(world, index) {
  const x = INVENTORY.firstX + 76 + index * (INVENTORY.slot + INVENTORY.gap) + INVENTORY.slot / 2;
  world.clickAt(x, INVENTORY.top + INVENTORY.height / 2);
}

/**
 * Set `world` to the named scene and return the screen to draw over it. Any other name
 * stages the start scene.
 */
export function stageShot(name, world) {
  world.reset();
  world.setScene({ time: SHOT_TIME });
  if (name === 'play') {
    // Mid-play: the oil can is picked up and Bram has been asked for advice.
    world.setScene({ screen: 'play' });
    clickHotspot(world, 'oilcan');
    clickHotspot(world, 'bram');
    world.setScene({ hover: 'lamp' });
    return { screen: SCREEN_PLAY };
  }
  if (name === 'puzzle') {
    // The puzzle's turning point: the lamp is filled, Bram urges a match, matches held.
    world.setScene({ screen: 'play' });
    clickHotspot(world, 'oilcan');
    clickHotspot(world, 'lamp'); // examine first: dry
    clickSlot(world, 2); // select the oil can
    clickHotspot(world, 'lamp'); // pour the oil in
    clickHotspot(world, 'bram'); // Bram remembers the fill
    clickSlot(world, 0); // hold the matches, ready to strike
    world.setScene({ hover: 'lamp' });
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    // Solved: the lamp burns, the beam sweeps, the ending panel is up.
    world.setScene({ screen: 'play' });
    clickHotspot(world, 'oilcan');
    clickSlot(world, 2);
    clickHotspot(world, 'lamp');
    clickSlot(world, 0);
    clickHotspot(world, 'lamp');
    world.setScene({ hover: null });
    return { screen: SCREEN_END };
  }
  // Start: the title over the cottage, Mira's opening line, two things in the pack.
  world.setScene({ screen: 'title', hover: 'lamp' });
  world.say('intro');
  return { screen: SCREEN_TITLE };
}
