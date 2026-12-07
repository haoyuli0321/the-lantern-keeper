// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred, the margin filled with the backdrop
// colour. Everything is painted on canvas — the cottage, the dusk sea through the window,
// the fire, Mira and Old Bram — with soft light and shadow, so the scene reads as a painted
// adventure-game backdrop rather than flat shapes.
import { DIALOGUE, FIELD, FONT, FONT_UI, HOTSPOTS, INVENTORY, ITEMS, LINES, MIRA, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

const WINDOW_RECT = { x: 60, y: 60, width: 300, height: 300 };
const FIREPLACE = { x: 1060, y: 190, width: 190, height: 370 };
const TABLE = { x: 420, y: 440, width: 300, height: 30 };
const SHELF = { x: 420, y: 268, width: 260, height: 14 };

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function ellipse(context, x, y, rx, ry) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function wrapText(context, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (context.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, font = FONT) {
    const key = `${size}:${font}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  /** Map a point in window pixels to logical playfield coordinates. */
  function toLogical(px, py) {
    return { x: (px * (window.devicePixelRatio || 1) - view.x) / view.scale, y: (py * (window.devicePixelRatio || 1) - view.y) / view.scale };
  }

  function setCursor(pointer) {
    canvas.style.cursor = pointer ? 'pointer' : 'default';
  }

  // ---- the painted room ----

  function drawWallAndFloor(state) {
    const wall = context.createLinearGradient(0, 0, 0, 560);
    wall.addColorStop(0, PALETTE.wallLight);
    wall.addColorStop(1, PALETTE.wallDark);
    context.fillStyle = wall;
    context.fillRect(0, 0, FIELD.width, 560);
    // Plank seams and a dado rail.
    context.strokeStyle = 'rgba(0,0,0,0.18)';
    context.lineWidth = 2;
    for (let y = 48; y < 540; y += 56) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(FIELD.width, y);
      context.stroke();
    }
    context.fillStyle = '#3d2716';
    context.fillRect(0, 470, FIELD.width, 10);
    const floor = context.createLinearGradient(0, 480, 0, 720);
    floor.addColorStop(0, PALETTE.floorLight);
    floor.addColorStop(1, PALETTE.floor);
    context.fillStyle = floor;
    context.fillRect(0, 480, FIELD.width, 240);
    context.strokeStyle = 'rgba(0,0,0,0.25)';
    for (let x = 40; x < FIELD.width; x += 130) {
      context.beginPath();
      context.moveTo(x, 480);
      context.lineTo(x - 30, 720);
      context.stroke();
    }
    // Rug under the table.
    context.fillStyle = PALETTE.rug;
    ellipse(context, 560, 606, 250, 46);
    context.fill();
    context.strokeStyle = PALETTE.rugTrim;
    context.lineWidth = 4;
    ellipse(context, 560, 606, 228, 38);
    context.stroke();
    context.strokeStyle = 'rgba(217,164,65,0.5)';
    context.lineWidth = 2;
    ellipse(context, 560, 606, 150, 24);
    context.stroke();
  }

  function drawWindow(state) {
    const w = WINDOW_RECT;
    // Frame and sill.
    context.fillStyle = '#2e1c0e';
    context.fillRect(w.x - 12, w.y - 12, w.width + 24, w.height + 24);
    const sky = context.createLinearGradient(0, w.y, 0, w.y + w.height);
    sky.addColorStop(0, PALETTE.skyDusk);
    sky.addColorStop(0.62, '#7a4a72');
    sky.addColorStop(0.8, PALETTE.skyHorizon);
    sky.addColorStop(1, '#c65f3f');
    context.fillStyle = sky;
    context.fillRect(w.x, w.y, w.width, w.height);
    // Low sun and clouds.
    context.fillStyle = 'rgba(255,214,140,0.9)';
    ellipse(context, w.x + 88, w.y + 208, 26, 26);
    context.fill();
    context.fillStyle = 'rgba(255,255,255,0.14)';
    ellipse(context, w.x + 200, w.y + 70, 60, 12);
    context.fill();
    ellipse(context, w.x + 130, w.y + 110, 46, 10);
    context.fill();
    // Sea.
    context.fillStyle = PALETTE.sea;
    context.fillRect(w.x, w.y + 228, w.width, w.height - 228);
    context.strokeStyle = PALETTE.seaLight;
    context.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      const y = w.y + 244 + i * 18;
      context.beginPath();
      context.moveTo(w.x + 12 + i * 22, y);
      context.quadraticCurveTo(w.x + 90 + i * 30, y - 6, w.x + 180 + i * 20, y);
      context.stroke();
    }
    // The lighthouse on its rock, and its sweeping beam.
    context.fillStyle = '#1a2233';
    context.beginPath();
    context.moveTo(w.x + 196, w.y + 300);
    context.lineTo(w.x + 216, w.y + 238);
    context.lineTo(w.x + 268, w.y + 238);
    context.lineTo(w.x + 296, w.y + 300);
    context.closePath();
    context.fill();
    context.fillStyle = '#f3ead2';
    context.fillRect(w.x + 226, w.y + 150, 32, 92);
    context.fillStyle = '#8a2f3c';
    context.fillRect(w.x + 226, w.y + 176, 32, 12);
    context.fillRect(w.x + 226, w.y + 208, 32, 12);
    context.fillStyle = '#1a2233';
    context.fillRect(w.x + 220, w.y + 134, 44, 18);
    const beamAngle = -0.5 + Math.sin(state.time * 0.45) * 0.55;
    const bx = w.x + 242;
    const by = w.y + 143;
    const beam = context.createLinearGradient(bx, by, bx + Math.cos(beamAngle) * 220, by + Math.sin(beamAngle) * 220);
    const lit = state.lampLit;
    beam.addColorStop(0, lit ? 'rgba(255,220,130,0.85)' : 'rgba(255,220,130,0.28)');
    beam.addColorStop(1, 'rgba(255,220,130,0)');
    context.fillStyle = beam;
    context.beginPath();
    context.moveTo(bx, by);
    context.lineTo(bx + Math.cos(beamAngle - 0.12) * 240, by + Math.sin(beamAngle - 0.12) * 240);
    context.lineTo(bx + Math.cos(beamAngle + 0.12) * 240, by + Math.sin(beamAngle + 0.12) * 240);
    context.closePath();
    context.fill();
    context.fillStyle = lit ? PALETTE.lampGlow : '#ffd76a';
    ellipse(context, bx, by, 7, 7);
    context.fill();
    // Rain streaks on the glass.
    context.strokeStyle = 'rgba(255,255,255,0.16)';
    context.lineWidth = 1.5;
    for (let i = 0; i < 9; i += 1) {
      const rx = w.x + 18 + i * 32;
      const ry = w.y + 20 + ((i * 53) % 240);
      context.beginPath();
      context.moveTo(rx, ry);
      context.lineTo(rx - 5, ry + 26);
      context.stroke();
    }
    // Mullions.
    context.fillStyle = '#2e1c0e';
    context.fillRect(w.x + w.width / 2 - 4, w.y, 8, w.height);
    context.fillRect(w.x, w.y + w.height / 2 - 4, w.width, 8);
    context.fillStyle = '#4a2f1c';
    context.fillRect(w.x - 20, w.y + w.height + 8, w.width + 40, 14);
  }

  function drawFireplace(state) {
    const f = FIREPLACE;
    // Stone surround.
    context.fillStyle = '#7a7268';
    roundRect(context, f.x, f.y, f.width, f.height, 8);
    context.fill();
    context.fillStyle = '#8d8478';
    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        roundRect(context, f.x + 10 + col * 60, f.y + 10 + row * 44, 52, 36, 6);
        context.fill();
      }
    }
    // Mantel and a framed chart of the coast.
    context.fillStyle = '#3d2716';
    context.fillRect(f.x - 14, f.y - 14, f.width + 28, 18);
    context.fillStyle = '#f3ead2';
    context.fillRect(f.x + 96, f.y - 78, 74, 58);
    context.strokeStyle = '#a97c46';
    context.lineWidth = 4;
    context.strokeRect(f.x + 96, f.y - 78, 74, 58);
    context.strokeStyle = '#2e4a6e';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(f.x + 104, f.y - 40);
    context.quadraticCurveTo(f.x + 130, f.y - 62, f.x + 162, f.y - 34);
    context.stroke();
    // Firebox.
    context.fillStyle = '#140b06';
    roundRect(context, f.x + 34, f.y + 190, f.width - 68, f.height - 220, 10);
    context.fill();
    // Logs and flames, flickering with the clock and the seeded flicker.
    context.fillStyle = '#4a2f1c';
    context.save();
    context.translate(f.x + 95, f.y + 330);
    context.rotate(0.18);
    context.fillRect(-42, -8, 84, 16);
    context.rotate(-0.36);
    context.fillRect(-42, -8, 84, 16);
    context.restore();
    const flick = 1 + Math.sin(state.time * 7) * 0.08 + (state.flicker - 0.5) * 0.12;
    const glow = context.createRadialGradient(f.x + 95, f.y + 300, 8, f.x + 95, f.y + 300, 150);
    glow.addColorStop(0, 'rgba(255,154,60,0.55)');
    glow.addColorStop(1, 'rgba(255,154,60,0)');
    context.fillStyle = glow;
    context.fillRect(f.x - 70, f.y + 130, f.width + 140, 260);
    for (const [dx, h, color] of [[-26, 62, PALETTE.fire], [0, 84, PALETTE.fireCore], [24, 54, PALETTE.fire]]) {
      context.fillStyle = color;
      context.beginPath();
      const cx = f.x + 95 + dx;
      const top = f.y + 322 - h * flick;
      context.moveTo(cx - 16, f.y + 326);
      context.quadraticCurveTo(cx - 20, top + 26, cx, top);
      context.quadraticCurveTo(cx + 20, top + 26, cx + 16, f.y + 326);
      context.closePath();
      context.fill();
    }
    context.fillStyle = 'rgba(255,215,106,0.9)';
    ellipse(context, f.x + 95, f.y + 318, 26, 8);
    context.fill();
  }

  function drawShelfAndTable(state) {
    // Shelf with jars, books and — until it is taken — the oil can.
    context.fillStyle = '#3d2716';
    context.fillRect(SHELF.x, SHELF.y, SHELF.width, SHELF.height);
    context.fillStyle = '#7a4a2f';
    context.fillRect(SHELF.x + 18, SHELF.y - 52, 26, 52);
    context.fillRect(SHELF.x + 52, SHELF.y - 44, 22, 44);
    context.fillStyle = '#3f6b5d';
    context.fillRect(SHELF.x + 84, SHELF.y - 58, 30, 58);
    context.fillStyle = '#8a2f3c';
    context.fillRect(SHELF.x + 190, SHELF.y - 46, 34, 46);
    context.save();
    context.translate(SHELF.x + 236, SHELF.y);
    context.rotate(-0.16);
    context.fillStyle = '#2f6b6b';
    context.fillRect(0, -40, 10, 40);
    context.fillStyle = '#b03a2e';
    context.fillRect(10, -40, 10, 40);
    context.restore();
    if (!state.oilTaken) drawOilcan(SHELF.x + 128, SHELF.y - 4, 1.25);
    // Table: a thick pale top with a darker front face, sturdy legs, and a shadow on the
    // floor, so the lamp, mug and book plainly sit on something.
    context.fillStyle = 'rgba(0,0,0,0.28)';
    ellipse(context, TABLE.x + TABLE.width / 2, TABLE.y + 142, TABLE.width / 2 + 16, 14);
    context.fill();
    context.fillStyle = '#7d5a3a';
    context.fillRect(TABLE.x, TABLE.y, TABLE.width, 10);
    context.fillStyle = '#5d3d24';
    context.fillRect(TABLE.x, TABLE.y + 10, TABLE.width, TABLE.height - 10);
    context.fillStyle = '#6b4a2f';
    context.fillRect(TABLE.x + 12, TABLE.y + TABLE.height, 18, 126);
    context.fillRect(TABLE.x + TABLE.width - 30, TABLE.y + TABLE.height, 18, 126);
    context.fillStyle = '#8a2f3c';
    ellipse(context, TABLE.x + 52, TABLE.y - 8, 16, 12);
    context.fill();
    context.fillRect(TABLE.x + 52, TABLE.y - 22, 32, 16);
    context.fillStyle = '#f3ead2';
    context.fillRect(TABLE.x + 96, TABLE.y - 14, 56, 14);
    context.fillStyle = '#2f6b6b';
    context.fillRect(TABLE.x + 96, TABLE.y - 22, 56, 8);
    drawLamp(state, TABLE.x + 148, TABLE.y);
  }

  function drawOilcan(x, y, scale) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    // A pale teal can with brass fittings, big enough to spot on the shelf at a glance.
    context.fillStyle = '#4f8296';
    roundRect(context, -26, -46, 52, 46, 8);
    context.fill();
    context.fillStyle = '#3a6474';
    context.fillRect(-26, -46, 52, 10);
    context.fillStyle = '#e8c268';
    context.fillRect(-5, -60, 12, 16);
    context.fillStyle = '#4f8296';
    context.save();
    context.rotate(-0.5);
    context.fillRect(18, -54, 32, 9);
    context.restore();
    context.fillStyle = '#e8c268';
    context.beginPath();
    context.arc(50, -58, 5, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#e8c268';
    context.lineWidth = 4;
    context.beginPath();
    context.arc(0, -24, 12, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }

  function drawLamp(state, x, y) {
    // y is the tabletop; the lamp stands on it. A proper oil lamp: wide brass foot, a round
    // reservoir, a burner, and a tall glass chimney — drawn half as large again as the first
    // version, so it reads as a lamp at a glance.
    const S = 1.3;
    context.save();
    context.translate(x, y);
    context.scale(S, S);
    if (state.lampLit) {
      const pulse = 1 + Math.sin(state.time * 3) * 0.06;
      const glow = context.createRadialGradient(0, -70, 6, 0, -70, 230 * pulse);
      glow.addColorStop(0, 'rgba(255,201,94,0.55)');
      glow.addColorStop(1, 'rgba(255,201,94,0)');
      context.fillStyle = glow;
      context.fillRect(-240, -300, 480, 440);
    }
    // Brass foot and reservoir bowl.
    context.fillStyle = PALETTE.brassDark;
    ellipse(context, 0, 0, 38, 8);
    context.fill();
    context.fillStyle = PALETTE.brass;
    context.beginPath();
    context.ellipse(0, -22, 32, 20, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#e8c268';
    context.beginPath();
    context.ellipse(0, -26, 24, 12, 0, Math.PI, 0);
    context.fill();
    // Oil showing inside the reservoir when filled.
    if (state.lampFilled || state.lampLit) {
      context.fillStyle = 'rgba(214,140,30,0.95)';
      context.beginPath();
      context.ellipse(0, -26, 20, 8, 0, Math.PI, 0);
      context.fill();
    }
    // Burner and stem.
    context.fillStyle = PALETTE.brassDark;
    context.fillRect(-7, -52, 14, 26);
    context.fillStyle = '#e8c268';
    ellipse(context, 0, -52, 12, 5);
    context.fill();
    // Glass chimney, with a bright rim so the glass reads against the wall.
    context.fillStyle = 'rgba(240,230,200,0.5)';
    context.beginPath();
    context.moveTo(-16, -52);
    context.quadraticCurveTo(-24, -88, -13, -110);
    context.lineTo(13, -110);
    context.quadraticCurveTo(24, -88, 16, -52);
    context.closePath();
    context.fill();
    context.strokeStyle = 'rgba(255,240,200,0.75)';
    context.lineWidth = 2;
    context.stroke();
    if (state.lampLit) {
      const flick = 1 + Math.sin(state.time * 9) * 0.14;
      context.fillStyle = PALETTE.fireCore;
      context.beginPath();
      context.moveTo(-8, -58);
      context.quadraticCurveTo(-11, -84 * flick, 0, -92 * flick);
      context.quadraticCurveTo(11, -84 * flick, 8, -58);
      context.closePath();
      context.fill();
      context.fillStyle = 'rgba(255,154,60,0.9)';
      ellipse(context, 0, -60, 11, 6);
      context.fill();
    }
    // Top cap.
    context.fillStyle = PALETTE.brassDark;
    context.fillRect(-4, -120, 8, 12);
    context.fillStyle = '#e8c268';
    ellipse(context, 0, -120, 8, 3);
    context.fill();
    context.restore();
  }

  function drawMira(state) {
    const bob = Math.sin(state.time * 1.4) * 2;
    const x = MIRA.x;
    const top = MIRA.y - MIRA.height + bob;
    context.save();
    context.translate(x, 0);
    // Shadow.
    context.fillStyle = 'rgba(0,0,0,0.3)';
    ellipse(context, 0, MIRA.y + 4, 44, 10);
    context.fill();
    // Boots, skirt, coat.
    context.fillStyle = '#2e1c0e';
    context.fillRect(-16, MIRA.y - 26, 14, 26);
    context.fillRect(4, MIRA.y - 26, 14, 26);
    context.fillStyle = '#37474f';
    context.beginPath();
    context.moveTo(-34, MIRA.y - 24);
    context.lineTo(-24, top + 168);
    context.lineTo(24, top + 168);
    context.lineTo(34, MIRA.y - 24);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.miraCoat;
    context.beginPath();
    context.moveTo(-26, top + 92);
    context.lineTo(-18, top + 168);
    context.lineTo(18, top + 168);
    context.lineTo(26, top + 92);
    context.closePath();
    context.fill();
    context.fillStyle = '#245656';
    context.fillRect(-26, top + 92, 52, 10);
    // Arms: one resting, one toward the lamp.
    context.strokeStyle = PALETTE.miraCoat;
    context.lineWidth = 13;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(-22, top + 104);
    context.quadraticCurveTo(-34, top + 140, -26, top + 164);
    context.stroke();
    context.beginPath();
    context.moveTo(22, top + 104);
    context.quadraticCurveTo(34, top + 132, 26, top + 150);
    context.stroke();
    // Red scarf, fluttering.
    context.fillStyle = PALETTE.scarf;
    context.beginPath();
    context.moveTo(-18, top + 84);
    context.quadraticCurveTo(0, top + 72, 18, top + 84);
    context.quadraticCurveTo(0, top + 96, -18, top + 84);
    context.closePath();
    context.fill();
    context.save();
    context.translate(14, top + 88);
    context.rotate(0.25 + Math.sin(state.time * 1.8) * 0.08);
    context.fillRect(0, 0, 34, 12);
    context.restore();
    // Head, hair in a bun, face.
    context.fillStyle = '#e8b98d';
    ellipse(context, 0, top + 52, 20, 24);
    context.fill();
    context.fillStyle = '#3a2417';
    context.beginPath();
    context.arc(0, top + 42, 21, Math.PI, 0);
    context.fill();
    ellipse(context, 0, top + 24, 10, 10);
    context.fill();
    context.fillStyle = '#2e1c0e';
    ellipse(context, -7, top + 52, 2.5, 3.5);
    context.fill();
    ellipse(context, 7, top + 52, 2.5, 3.5);
    context.fill();
    context.strokeStyle = '#a34a3a';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(0, top + 62, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    context.stroke();
    context.restore();
  }

  function drawBram(state) {
    const x = 956;
    const baseY = 588;
    const bob = Math.sin(state.time * 0.9 + 2) * 1.5;
    context.save();
    context.translate(x, 0);
    // Armchair.
    context.fillStyle = '#6b3a2a';
    roundRect(context, -84, baseY - 196, 168, 196, 18);
    context.fill();
    context.fillStyle = '#7d4632';
    roundRect(context, -84, baseY - 196, 168, 90, 18);
    context.fill();
    context.fillStyle = '#5d2f22';
    roundRect(context, -96, baseY - 120, 26, 120, 10);
    context.fill();
    roundRect(context, 70, baseY - 120, 26, 120, 10);
    context.fill();
    // Blanket over his legs.
    context.fillStyle = '#8a2f3c';
    context.beginPath();
    context.moveTo(-58, baseY - 96);
    context.lineTo(58, baseY - 96);
    context.lineTo(66, baseY - 6);
    context.lineTo(-66, baseY - 6);
    context.closePath();
    context.fill();
    context.strokeStyle = PALETTE.rugTrim;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(-60, baseY - 40);
    context.lineTo(60, baseY - 40);
    context.stroke();
    // Body and arms.
    context.fillStyle = PALETTE.bramCoat;
    roundRect(context, -44, baseY - 190 + bob, 88, 100, 20);
    context.fill();
    context.strokeStyle = PALETTE.bramCoat;
    context.lineWidth = 15;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(-40, baseY - 176 + bob);
    context.quadraticCurveTo(-58, baseY - 140, -46, baseY - 108);
    context.stroke();
    context.beginPath();
    context.moveTo(40, baseY - 176 + bob);
    context.quadraticCurveTo(58, baseY - 140, 46, baseY - 108);
    context.stroke();
    // Head: white beard, cap, kind eyes.
    context.fillStyle = '#e8b98d';
    ellipse(context, 0, baseY - 216 + bob, 21, 24);
    context.fill();
    context.fillStyle = '#f3ead2';
    context.beginPath();
    context.moveTo(-19, baseY - 206 + bob);
    context.quadraticCurveTo(-22, baseY - 168 + bob, 0, baseY - 164 + bob);
    context.quadraticCurveTo(22, baseY - 168 + bob, 19, baseY - 206 + bob);
    context.quadraticCurveTo(0, baseY - 196 + bob, -19, baseY - 206 + bob);
    context.closePath();
    context.fill();
    context.fillStyle = '#e8b98d';
    ellipse(context, 0, baseY - 214 + bob, 8, 6);
    context.fill();
    context.fillStyle = '#2e1c0e';
    ellipse(context, -8, baseY - 222 + bob, 2.5, 3);
    context.fill();
    ellipse(context, 8, baseY - 222 + bob, 2.5, 3);
    context.fill();
    // Flat cap.
    context.fillStyle = '#4a5d3a';
    context.beginPath();
    context.ellipse(0, baseY - 234 + bob, 24, 9, 0, Math.PI, 0);
    context.fill();
    context.fillRect(-24, baseY - 236 + bob, 48, 5);
    context.restore();
  }

  // ---- hotspot affordances, dialogue and inventory ----

  function drawHotspotHints(state) {
    const pulse = 0.55 + Math.sin(state.time * 2.2) * 0.25;
    for (const id of Object.keys(HOTSPOTS)) {
      const hot = HOTSPOTS[id];
      const isHover = state.hover === id;
      const cx = hot.x + hot.width / 2;
      const cy = hot.y - 14;
      context.save();
      context.globalAlpha = isHover ? 1 : pulse * 0.75;
      context.fillStyle = PALETTE.accent;
      // A small sparkle above each usable thing, brighter on hover.
      context.beginPath();
      context.moveTo(cx, cy - 9);
      context.quadraticCurveTo(cx + 2, cy - 2, cx + 9, cy);
      context.quadraticCurveTo(cx + 2, cy + 2, cx, cy + 9);
      context.quadraticCurveTo(cx - 2, cy + 2, cx - 9, cy);
      context.quadraticCurveTo(cx - 2, cy - 2, cx, cy - 9);
      context.closePath();
      context.fill();
      context.restore();
      if (isHover) {
        context.save();
        context.strokeStyle = 'rgba(255,201,94,0.95)';
        context.lineWidth = 3;
        context.shadowColor = PALETTE.accent;
        context.shadowBlur = 18;
        roundRect(context, hot.x - 8, hot.y - 8, hot.width + 16, hot.height + 16, 14);
        context.stroke();
        context.restore();
        // Name tag beside the hotspot, clear of the shelf and the other hotspots: on the
        // left, except Bram, whose tag goes right of his chair.
        context.font = `600 17px ${FONT_UI}`;
        const label = hot.label;
        const w = context.measureText(label).width + 24;
        const ly = hot.y + hot.height / 2 - 15;
        const lx = id === 'bram'
          ? Math.min(FIELD.width - w - 8, hot.x + hot.width + 12)
          : Math.max(8, hot.x - w - 12);
        context.fillStyle = 'rgba(29,19,11,0.92)';
        roundRect(context, lx, ly, w, 30, 8);
        context.fill();
        context.strokeStyle = PALETTE.panelEdge;
        context.lineWidth = 1.5;
        context.stroke();
        text(label, lx + w / 2, ly + 21, 17, PALETTE.text, 'center', FONT_UI);
      }
    }
  }

  function drawDialogue(state) {
    const line = state.dialogue;
    if (!line) return;
    const d = DIALOGUE;
    context.fillStyle = 'rgba(29,19,11,0.94)';
    roundRect(context, d.x, d.top, d.width, d.height, 10);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.stroke();
    context.fillStyle = PALETTE.accent;
    context.fillRect(d.x + 2, d.top + 2, 5, d.height - 4);
    if (line.speaker) {
      text(line.speaker, d.x + 28, d.top + 30, 20, PALETTE.accent, 'left');
    }
    context.font = `italic 21px ${FONT}`;
    const lines = wrapText(context, line.text, d.width - 56);
    const startY = d.top + (line.speaker ? 58 : 36);
    lines.slice(0, 2).forEach((row, i) => {
      context.font = `italic 21px ${FONT}`;
      context.fillStyle = PALETTE.text;
      context.textAlign = 'left';
      context.fillText(row, d.x + 28, startY + i * 26);
    });
  }

  function drawItemIcon(item, x, y, size) {
    const s = size / 64;
    context.save();
    context.translate(x, y);
    context.scale(s, s);
    if (item === 'matches') {
      context.fillStyle = '#8a2f3c';
      roundRect(context, 6, 18, 52, 28, 4);
      context.fill();
      context.fillStyle = '#f3ead2';
      context.fillRect(10, 22, 44, 20);
      context.strokeStyle = '#5d1f28';
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(16, 32);
      context.lineTo(48, 32);
      context.stroke();
      context.fillStyle = '#d9a441';
      context.fillRect(40, 8, 4, 14);
      context.fillRect(48, 8, 4, 14);
      context.fillStyle = '#b03a2e';
      ellipse(context, 42, 8, 3, 3);
      context.fill();
      ellipse(context, 50, 8, 3, 3);
      context.fill();
    } else if (item === 'watch') {
      context.strokeStyle = '#d9a441';
      context.lineWidth = 3;
      context.beginPath();
      context.arc(32, 34, 20, 0, Math.PI * 2);
      context.stroke();
      context.fillStyle = '#f3ead2';
      context.beginPath();
      context.arc(32, 34, 17, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = '#2e1c0e';
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(32, 34);
      context.lineTo(32, 22);
      context.moveTo(32, 34);
      context.lineTo(42, 38);
      context.stroke();
      context.fillStyle = '#d9a441';
      context.fillRect(29, 10, 6, 6);
      context.beginPath();
      context.arc(32, 8, 4, 0, Math.PI * 2);
      context.fill();
    } else if (item === 'oilcan') {
      drawOilcan(32, 46, 0.9);
    }
    context.restore();
  }

  function drawInventory(state) {
    const inv = INVENTORY;
    context.fillStyle = '#241708';
    context.fillRect(0, inv.top, FIELD.width, inv.height);
    context.fillStyle = '#3d2716';
    context.fillRect(0, inv.top, FIELD.width, 4);
    text('Pack', 24, inv.top + 28, 15, PALETTE.muted, 'left', FONT_UI);
    for (let index = 0; index < state.inventory.length; index += 1) {
      const item = state.inventory[index];
      const slotX = inv.firstX + 76 + index * (inv.slot + inv.gap);
      const slotY = inv.top + 4;
      const isSelected = state.selected === item;
      const isHover = state.hover === `inv-${index}`;
      context.fillStyle = isSelected ? '#4a3418' : '#17100a';
      roundRect(context, slotX, slotY, inv.slot, inv.slot, 8);
      context.fill();
      context.strokeStyle = isSelected ? PALETTE.accent : isHover ? '#d9c9a8' : '#6b4a2f';
      context.lineWidth = isSelected ? 3 : 2;
      context.stroke();
      drawItemIcon(item, slotX, slotY, inv.slot);
    }
    const hint = state.selected
      ? `Using ${ITEMS[state.selected].name} — click a hotspot, or click it again to put it away`
      : 'Click a glowing thing to use it · Click an item in your pack to hold it';
    text(hint, FIELD.width - 24, inv.top + 30, 15, PALETTE.muted, 'right', FONT_UI);
    if (state.selected) {
      text(ITEMS[state.selected].blurb, FIELD.width - 24, inv.top + 54, 14, PALETTE.text, 'right', FONT_UI);
    }
  }

  function drawTitle(state) {
    context.fillStyle = 'rgba(12,7,4,0.38)';
    context.fillRect(0, 0, FIELD.width, 560);
    const glow = context.createRadialGradient(640, 170, 10, 640, 170, 420);
    glow.addColorStop(0, 'rgba(255,201,94,0.22)');
    glow.addColorStop(1, 'rgba(255,201,94,0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, FIELD.width, 560);
    text('THE LANTERN KEEPER', 640, 150, 64, PALETTE.title, 'center');
    context.strokeStyle = 'rgba(255,217,138,0.7)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(400, 174);
    context.lineTo(880, 174);
    context.stroke();
    text('A point-and-click tale of one dark lamp and a coming storm', 640, 215, 22, PALETTE.text, 'center');
    const blink = 0.65 + Math.sin(state.time * 2.5) * 0.35;
    context.save();
    context.globalAlpha = blink;
    text('Click anywhere to begin', 60, 512, 24, PALETTE.accent, 'left', FONT_UI);
    context.restore();
  }

  function drawEnding(state) {
    context.fillStyle = 'rgba(12,7,4,0.5)';
    context.fillRect(0, 0, FIELD.width, 560);
    context.fillStyle = 'rgba(29,19,11,0.95)';
    roundRect(context, 340, 80, 600, 190, 12);
    context.fill();
    context.strokeStyle = PALETTE.accent;
    context.lineWidth = 2;
    context.stroke();
    text('The Light Is Lit', 640, 150, 40, PALETTE.title, 'center');
    context.font = `italic 22px ${FONT}`;
    const lines = wrapText(context, LINES.ending.text, 540);
    lines.forEach((row, i) => {
      context.font = `italic 22px ${FONT}`;
      context.fillStyle = PALETTE.text;
      context.textAlign = 'center';
      context.fillText(row, 640, 205 + i * 30);
    });
    const blink = 0.65 + Math.sin(state.time * 2.5) * 0.35;
    context.save();
    context.globalAlpha = blink;
    text('Click to play again', 640, 252, 20, PALETTE.accent, 'center', FONT_UI);
    context.restore();
  }

  /** Paint one frame: the room, then the dialogue, the pack, and a title or ending panel. */
  function draw(state, screen) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    context.textBaseline = 'alphabetic';
    drawWallAndFloor(state);
    drawWindow(state);
    drawFireplace(state);
    drawShelfAndTable(state);
    drawBram(state);
    drawMira(state);
    drawHotspotHints(state);
    if (screen === SCREEN_TITLE) drawTitle(state);
    if (screen === SCREEN_END) drawEnding(state);
    drawDialogue(state);
    drawInventory(state);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toLogical, setCursor };
}
