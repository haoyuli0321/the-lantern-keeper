// Boot and the one loop: the world advances on a fixed clock, the renderer paints what is
// there, and pointer clicks go straight to the world's clickAt. The game moves between
// three screens: title, play and end (the lamp lit).
//
// ?seed=N fixes the flicker pattern. ?shot=start|play|puzzle|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady for a
// screenshot.
import { createRandom } from './random.js';
import { EVENT_FILL, EVENT_LIGHT, EVENT_PICKUP, EVENT_TALK, createWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, createInput } from './input.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;
const STEP_SECONDS = 1 / 60;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const state = world.state;
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and the
  // dialogue lines.
  function announce(message) {
    status.textContent = message;
  }

  function playSound(events) {
    if (events & EVENT_PICKUP) audio.play('pickup');
    else if (events & EVENT_FILL) audio.play('fill');
    else if (events & EVENT_LIGHT) { audio.play('strike'); audio.play('light'); }
    else if (events & EVENT_TALK) audio.play('talk');
    else audio.play('click');
  }

  function clickAt(x, y) {
    if (x < 0) {
      state.selected = null;
      return;
    }
    const before = state.screen;
    const events = world.clickAt(x, y);
    audio.unlock();
    if (state.screen !== before) {
      if (state.screen === 'play') audio.play('click');
      else if (state.screen === 'end') audio.play('light');
    } else if (events) {
      playSound(events);
    } else if (state.dialogue) {
      audio.play('click');
    }
    if (state.dialogue) {
      announce(state.dialogue.speaker ? `${state.dialogue.speaker}: ${state.dialogue.text}` : state.dialogue.text);
    }
  }

  function moveTo(x, y) {
    if (x < 0) {
      state.hover = null;
      renderer.setCursor(false);
      return;
    }
    if (y >= 648) {
      const slot = world.inventorySlotAt(x, y);
      state.hover = slot >= 0 ? `inv-${slot}` : null;
    } else {
      state.hover = world.hotspotAt(x, y);
    }
    renderer.setCursor(state.hover !== null);
  }

  function handleAction(action) {
    if (action === ACTION_CONFIRM) {
      if (state.screen === 'title' || state.screen === 'end') clickAt(640, 360);
    } else if (action === ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
  }

  createInput(canvas, renderer.toLogical, moveTo, clickAt, handleAction);

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP_SECONDS) {
      world.step(STEP_SECONDS);
      accumulator -= STEP_SECONDS;
    }
    renderer.draw(state, state.screen);
  }

  announce('The Lantern Keeper. Click anywhere to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
