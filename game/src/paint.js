// The painting: every background, character and prop is drawn with canvas
// shapes and gradients, so the art ships as code and needs no image files.
// Each function paints one thing; render.js decides what is on screen.
import { PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

/** Vertical gradient fill over the whole canvas. */
export function paintSky(ctx, top, mid, bottom) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  gradient.addColorStop(0, top);
  gradient.addColorStop(0.55, mid);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
}

/** A scatter of dim stars, from precomputed positions so the sky never flickers. */
export function paintStars(ctx, stars) {
  ctx.save();
  for (const star of stars) {
    ctx.globalAlpha = star.alpha;
    ctx.fillStyle = 'rgba(220, 235, 245, 0.8)';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A low clouded moon behind the lighthouse. */
export function paintMoon(ctx, x, y) {
  const glow = ctx.createRadialGradient(x, y, 8, x, y, 90);
  glow.addColorStop(0, 'rgba(240, 230, 190, 0.55)');
  glow.addColorStop(1, 'rgba(240, 230, 190, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 90, y - 90, 180, 180);
  ctx.fillStyle = '#e9dfba';
  ctx.beginPath();
  ctx.arc(x, y, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 165, 120, 0.5)';
  ctx.beginPath();
  ctx.arc(x - 10, y - 6, 6, 0, Math.PI * 2);
  ctx.arc(x + 8, y + 10, 4, 0, Math.PI * 2);
  ctx.fill();
}

/** Choppy night sea with a slow swell; `time` animates the wave crests. */
export function paintSea(ctx, topY, time) {
  ctx.fillStyle = PALETTE.seaDeep;
  ctx.fillRect(0, topY, VIEW_WIDTH, VIEW_HEIGHT - topY);
  for (let row = 0; row < 5; row += 1) {
    const y = topY + 18 + row * 26;
    ctx.strokeStyle = row % 2 === 0 ? 'rgba(90, 150, 175, 0.35)' : PALETTE.seaLight;
    ctx.lineWidth = row % 2 === 0 ? 2 : 3;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_WIDTH; x += 16) {
      const wave = Math.sin((x + time * (30 + row * 12)) / 90 + row * 1.7) * 5;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
}

/** The tide-ship on the horizon, slowly closing in; `approach` 0..1. */
export function paintShip(ctx, x, y, scale, approach) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#1c2733';
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.lineTo(70, 0);
  ctx.lineTo(52, 22);
  ctx.lineTo(-52, 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#31404f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(-30, -72);
  ctx.moveTo(18, 0);
  ctx.lineTo(18, -58);
  ctx.stroke();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(-28, -70);
  ctx.lineTo(16, -70);
  ctx.lineTo(16, -18);
  ctx.lineTo(-28, -18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 179, 71, 0.9)';
  ctx.beginPath();
  ctx.arc(-6, -8, 4 + approach * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Jagged rocks at the waterline, from precomputed shapes so they never shift. */
export function paintRocks(ctx, rocks) {
  ctx.save();
  ctx.fillStyle = '#232a31';
  for (const rock of rocks) {
    ctx.beginPath();
    ctx.moveTo(rock.x - rock.w / 2, rock.base);
    ctx.lineTo(rock.x - rock.w / 4, rock.base - rock.h);
    ctx.lineTo(rock.x + rock.w / 6, rock.base - rock.h * 0.7);
    ctx.lineTo(rock.x + rock.w / 2, rock.base);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** The lighthouse tower with its lamp room; `lit` turns the lamp and beam on. */
export function paintLighthouse(ctx, x, baseY, height, lit, time) {
  const topY = baseY - height;
  ctx.save();
  // Warm wash on the ground when the lamp burns.
  if (lit) {
    const glow = ctx.createRadialGradient(x, topY + 30, 10, x, topY + 30, 260);
    glow.addColorStop(0, 'rgba(255, 179, 71, 0.4)');
    glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 260, topY - 230, 520, 520);
  }
  // Tapered tower with painted bands.
  ctx.fillStyle = '#e6ddc9';
  ctx.beginPath();
  ctx.moveTo(x - 52, baseY);
  ctx.lineTo(x - 34, topY + 60);
  ctx.lineTo(x + 34, topY + 60);
  ctx.lineTo(x + 52, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a33327';
  ctx.beginPath();
  ctx.moveTo(x - 46, baseY - 90);
  ctx.lineTo(x - 40, topY + 150);
  ctx.lineTo(x + 40, topY + 150);
  ctx.lineTo(x + 46, baseY - 90);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a33327';
  ctx.beginPath();
  ctx.moveTo(x - 38, baseY - 190);
  ctx.lineTo(x - 34, topY + 60);
  ctx.lineTo(x + 34, topY + 60);
  ctx.lineTo(x + 38, baseY - 190);
  ctx.closePath();
  ctx.fill();
  // Gallery railing and lamp room.
  ctx.fillStyle = '#2c343c';
  ctx.fillRect(x - 46, topY + 44, 92, 16);
  ctx.fillStyle = lit ? PALETTE.lampCore : '#31404f';
  ctx.beginPath();
  ctx.arc(x, topY + 26, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c343c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, topY + 26, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 30, topY + 4);
  ctx.lineTo(x, topY - 22);
  ctx.lineTo(x + 30, topY + 4);
  ctx.closePath();
  ctx.fillStyle = '#a33327';
  ctx.fill();
  // The beam, sweeping slowly when lit.
  if (lit) {
    const angle = Math.sin(time * 0.35) * 0.5 - 0.35;
    ctx.save();
    ctx.translate(x, topY + 26);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 900, 0);
    beam.addColorStop(0, 'rgba(255, 233, 168, 0.5)');
    beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(900, -90);
    ctx.lineTo(900, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // The keeper's door at the tower foot.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(x - 16, baseY - 62, 32, 62);
  ctx.fillStyle = PALETTE.lampAmber;
  ctx.beginPath();
  ctx.arc(x + 9, baseY - 30, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The keeper's cottage on the dock: stone walls, lit windows, steep roof. */
export function paintCottageExterior(ctx, x, baseY, scale) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#6b6258';
  ctx.fillRect(-120, -150, 240, 150);
  ctx.fillStyle = '#4a3423';
  ctx.beginPath();
  ctx.moveTo(-140, -150);
  ctx.lineTo(0, -240);
  ctx.lineTo(140, -150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c343c';
  ctx.fillRect(-150, -150, 300, 12);
  // Lit windows.
  ctx.fillStyle = '#ffcf7d';
  ctx.fillRect(-96, -110, 44, 52);
  ctx.fillRect(52, -110, 44, 52);
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 4;
  ctx.strokeRect(-96, -110, 44, 52);
  ctx.strokeRect(52, -110, 44, 52);
  ctx.beginPath();
  ctx.moveTo(-74, -110);
  ctx.lineTo(-74, -58);
  ctx.moveTo(74, -110);
  ctx.lineTo(74, -58);
  ctx.moveTo(-96, -84);
  ctx.lineTo(-52, -84);
  ctx.moveTo(52, -84);
  ctx.lineTo(96, -84);
  ctx.stroke();
  // Door with a brass knob.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(-22, -92, 44, 92);
  ctx.fillStyle = PALETTE.lampAmber;
  ctx.beginPath();
  ctx.arc(14, -46, 4, 0, Math.PI * 2);
  ctx.fill();
  // Chimney with a curl of smoke.
  ctx.fillStyle = '#5d6670';
  ctx.fillRect(72, -220, 30, 80);
  ctx.strokeStyle = 'rgba(200, 210, 220, 0.5)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(87, -220);
  ctx.quadraticCurveTo(70, -250, 88, -275);
  ctx.stroke();
  ctx.restore();
}

/** A wooden pier running into the sea, with posts and rope. */
export function paintPier(ctx, y) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, y, VIEW_WIDTH, 26);
  ctx.fillStyle = PALETTE.woodLight;
  for (let x = 0; x < VIEW_WIDTH; x += 64) {
    ctx.fillRect(x, y, 58, 26);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(x, y + 20, 58, 6);
    ctx.fillStyle = PALETTE.woodLight;
  }
  ctx.fillStyle = '#3a2a18';
  for (let x = 30; x < VIEW_WIDTH; x += 150) {
    ctx.fillRect(x, y - 46, 12, 46);
    ctx.beginPath();
    ctx.arc(x + 6, y - 48, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A beached rowboat, oars shipped, rain pooling in its hull. */
export function paintRowboat(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#7a5a34';
  ctx.beginPath();
  ctx.moveTo(-90, 0);
  ctx.quadraticCurveTo(-70, 34, 0, 34);
  ctx.quadraticCurveTo(70, 34, 90, 0);
  ctx.lineTo(70, -6);
  ctx.quadraticCurveTo(0, 16, -70, -6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a3423';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-60, 2);
  ctx.lineTo(60, 2);
  ctx.moveTo(-30, 8);
  ctx.lineTo(30, 8);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a42';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-80, -30);
  ctx.lineTo(-20, 4);
  ctx.moveTo(80, -30);
  ctx.lineTo(20, 4);
  ctx.stroke();
  ctx.fillStyle = 'rgba(120, 160, 190, 0.5)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 46, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A stack of crates and a coiled rope. */
export function paintCrates(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(-52, -44, 52, 44);
  ctx.fillRect(0, -44, 52, 44);
  ctx.fillRect(-26, -88, 52, 44);
  ctx.strokeStyle = '#5a4023';
  ctx.lineWidth = 3;
  ctx.strokeRect(-52, -44, 52, 44);
  ctx.strokeRect(0, -44, 52, 44);
  ctx.strokeRect(-26, -88, 52, 44);
  ctx.beginPath();
  ctx.moveTo(-52, -22);
  ctx.lineTo(0, -22);
  ctx.moveTo(-26, -66);
  ctx.lineTo(26, -66);
  ctx.stroke();
  ctx.strokeStyle = '#c9b18a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(72, -12, 16, 0, Math.PI * 2);
  ctx.arc(72, -12, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Pip, the apprentice: a yellow hooded raincoat that reads as one bright
 * silhouette against the dark dock. `walkPhase` swings the legs while walking.
 */
export function paintApprentice(ctx, x, y, facing, walkPhase, walking) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  const swing = walking ? Math.sin(walkPhase) * 7 : 0;
  // Legs and boots.
  ctx.fillStyle = '#2c343c';
  ctx.fillRect(-11 + swing, -34, 9, 34);
  ctx.fillRect(3 - swing, -34, 9, 34);
  ctx.fillStyle = '#1c2126';
  ctx.fillRect(-13 + swing, -8, 13, 8);
  ctx.fillRect(1 - swing, -8, 13, 8);
  // The yellow coat, flared at the hem.
  ctx.fillStyle = PALETTE.coatYellow;
  ctx.beginPath();
  ctx.moveTo(-16, -84);
  ctx.quadraticCurveTo(-24, -40, -20, -28);
  ctx.lineTo(20, -28);
  ctx.quadraticCurveTo(24, -40, 16, -84);
  ctx.quadraticCurveTo(0, -92, -16, -84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.coatDark;
  ctx.fillRect(-2, -80, 4, 50);
  // Hood and face in shadow.
  ctx.fillStyle = PALETTE.coatYellow;
  ctx.beginPath();
  ctx.arc(0, -92, 17, Math.PI, 0);
  ctx.quadraticCurveTo(17, -72, 0, -70);
  ctx.quadraticCurveTo(-17, -72, -17, -92);
  ctx.fill();
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(3, -86, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.hair;
  ctx.beginPath();
  ctx.arc(0, -94, 11, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();
  // One arm out, holding the hand lantern.
  ctx.strokeStyle = PALETTE.coatYellow;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(12, -66);
  ctx.lineTo(30, -48);
  ctx.stroke();
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(26, -48, 10, 18);
  ctx.fillStyle = PALETTE.lampAmber;
  ctx.fillRect(28, -44, 6, 10);
  ctx.restore();
}

/** Old Maren, the keeper: tall grey shawl, white hair, her own lantern. */
export function paintKeeper(ctx, x, y, facing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.fillStyle = '#3c434b';
  ctx.fillRect(-12, -40, 10, 40);
  ctx.fillRect(3, -40, 10, 40);
  ctx.fillStyle = PALETTE.shawlGrey;
  ctx.beginPath();
  ctx.moveTo(-18, -96);
  ctx.quadraticCurveTo(-26, -44, -22, -36);
  ctx.lineTo(22, -36);
  ctx.quadraticCurveTo(26, -44, 18, -96);
  ctx.quadraticCurveTo(0, -104, -18, -96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.arc(0, -100, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(2, -96, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.arc(-2, -106, 10, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.shawlGrey;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(14, -72);
  ctx.lineTo(32, -52);
  ctx.stroke();
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(28, -52, 10, 18);
  ctx.fillStyle = PALETTE.lampAmber;
  ctx.fillRect(30, -48, 6, 10);
  ctx.restore();
}

/** Rain streaks falling across the whole frame; `drops` are seeded positions. */
export function paintRain(ctx, drops, time) {
  ctx.save();
  ctx.strokeStyle = PALETTE.rain;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const drop of drops) {
    const speed = 620 + drop.speed;
    const y = ((drop.y + time * speed) % 860) - 30;
    const x = drop.x + y * 0.12;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 16);
  }
  ctx.stroke();
  ctx.restore();
}

/** A soft dark vignette so the painted scene holds a focal point. */
export function paintVignette(ctx) {
  const gradient = ctx.createRadialGradient(
    VIEW_WIDTH / 2, VIEW_HEIGHT / 2, VIEW_HEIGHT * 0.42,
    VIEW_WIDTH / 2, VIEW_HEIGHT / 2, VIEW_HEIGHT * 0.85,
  );
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0.42)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
}

/** A pulsing ring and label that mark a hotspot as usable. */
export function paintHotspotMarker(ctx, x, y, radius, label, hovered, time) {  const pulse = 0.5 + Math.sin(time * 3) * 0.2;
  ctx.save();
  ctx.strokeStyle = hovered ? '#ffe9a8' : `rgba(255, 233, 168, ${pulse})`;
  ctx.lineWidth = hovered ? 3 : 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  if (hovered && label) {
    ctx.font = '600 15px Georgia, serif';
    const width = ctx.measureText(label).width + 20;
    ctx.fillStyle = 'rgba(8, 18, 30, 0.9)';
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x - width / 2, y - radius - 34, width, 26, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f2ead8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y - radius - 20);
  }
  ctx.restore();
}

/** The cottage interior: warm plaster, a fire, the shelf, the mantel. */
export function paintCottageInterior(ctx, flags, time) {
  // Warm walls above, wooden floor below.
  const walls = ctx.createLinearGradient(0, 0, 0, 560);
  walls.addColorStop(0, '#6b563e');
  walls.addColorStop(1, '#54432f');
  ctx.fillStyle = walls;
  ctx.fillRect(0, 0, VIEW_WIDTH, 560);
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(0, 560, VIEW_WIDTH, 240);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 2;
  for (let y = 590; y < VIEW_HEIGHT; y += 42) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_WIDTH, y);
    ctx.stroke();
  }
  // Fireplace with a living fire.
  ctx.fillStyle = '#5d6670';
  ctx.fillRect(80, 340, 220, 220);
  ctx.fillStyle = '#1c2126';
  ctx.fillRect(120, 420, 140, 140);
  const flicker = 0.75 + Math.sin(time * 9) * 0.12 + Math.sin(time * 23) * 0.08;
  const fireGlow = ctx.createRadialGradient(190, 500, 10, 190, 500, 180);
  fireGlow.addColorStop(0, `rgba(255, 179, 71, ${0.5 * flicker})`);
  fireGlow.addColorStop(1, 'rgba(255, 179, 71, 0)');
  ctx.fillStyle = fireGlow;
  ctx.fillRect(10, 320, 360, 360);
  ctx.fillStyle = '#ff8c2e';
  ctx.beginPath();
  ctx.moveTo(150, 560);
  ctx.quadraticCurveTo(150, 500 - 26 * flicker, 190, 478 - 30 * flicker);
  ctx.quadraticCurveTo(230, 500 - 26 * flicker, 230, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.moveTo(168, 560);
  ctx.quadraticCurveTo(168, 520 - 16 * flicker, 190, 505 - 18 * flicker);
  ctx.quadraticCurveTo(212, 520 - 16 * flicker, 212, 560);
  ctx.closePath();
  ctx.fill();
  // Mantel above the fire; the matches live on the table now, not in mid-air.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(80, 320, 220, 20);
  if (!flags.matchesTaken) {
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(606, 480, 34, 18);
    ctx.fillStyle = '#a33327';
    ctx.fillRect(606, 480, 34, 6);
  }
  // The kettle on the floor by the fire: round body, spout, handle, steam.
  ctx.fillStyle = '#2c343c';
  ctx.beginPath();
  ctx.arc(258, 508, 30, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(228, 508, 60, 8);
  ctx.beginPath();
  ctx.moveTo(284, 500);
  ctx.lineTo(306, 478);
  ctx.lineTo(300, 506);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2c343c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(258, 478, 16, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220, 230, 240, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(258, 462);
  ctx.quadraticCurveTo(248, 436, 260, 412);
  ctx.stroke();
  // The window: black sea and one small moving light.
  ctx.fillStyle = '#2c343c';
  ctx.fillRect(630, 270, 150, 130);
  ctx.fillStyle = '#0b2233';
  ctx.fillRect(640, 280, 130, 110);
  ctx.strokeStyle = 'rgba(90, 150, 175, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(640, 330);
  ctx.lineTo(770, 330);
  ctx.moveTo(705, 280);
  ctx.lineTo(705, 390);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 179, 71, 0.9)';
  ctx.beginPath();
  ctx.arc(690, 350, 4, 0, Math.PI * 2);
  ctx.fill();
  // The shelf with the oil can.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(970, 360, 150, 14);
  ctx.fillStyle = '#54432f';
  ctx.fillRect(970, 374, 10, 60);
  ctx.fillRect(1110, 374, 10, 60);
  if (!flags.oilTaken) {
    ctx.fillStyle = '#a33327';
    ctx.fillRect(1000, 322, 40, 38);
    ctx.fillStyle = '#7c241b';
    ctx.fillRect(1000, 322, 40, 10);
    ctx.strokeStyle = '#d8c9a8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(1040, 330);
    ctx.lineTo(1058, 312);
    ctx.stroke();
  }
  // The cottage door, back to the dock.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(80, 480, 100, 160);
  ctx.fillStyle = PALETTE.lampAmber;
  ctx.beginPath();
  ctx.arc(164, 560, 4, 0, Math.PI * 2);
  ctx.fill();
  // A framed picture of the lighthouse on the bare wall.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(850, 280, 120, 92);
  ctx.fillStyle = '#12324a';
  ctx.fillRect(858, 288, 104, 76);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(900, 300, 8, 52);
  ctx.fillStyle = '#a33327';
  ctx.fillRect(897, 316, 14, 10);
  ctx.fillStyle = '#1d4a5e';
  ctx.fillRect(858, 340, 104, 24);
  // A rug and a table candle for warmth.
  ctx.fillStyle = '#7c241b';
  ctx.beginPath();
  ctx.ellipse(640, 690, 150, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(480, 500, 180, 14);
  ctx.fillRect(500, 514, 12, 60);
  ctx.fillRect(628, 514, 12, 60);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(556, 478, 8, 22);
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(560, 474, 5, 0, Math.PI * 2);
  ctx.fill();
}

/** The lamp room: round walls, sea windows, the great lamp on its pedestal. */
export function paintLampRoomInterior(ctx, flags, time) {
  const walls = ctx.createLinearGradient(0, 0, 0, 640);
  walls.addColorStop(0, '#31404f');
  walls.addColorStop(1, '#232c34');
  ctx.fillStyle = walls;
  ctx.fillRect(0, 0, VIEW_WIDTH, 640);
  ctx.fillStyle = '#3c434b';
  ctx.fillRect(0, 560, VIEW_WIDTH, 240);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW_WIDTH; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x, VIEW_HEIGHT);
    ctx.stroke();
  }
  // Tall arched windows with the storm sea beyond.
  for (const windowX of [300, 1080]) {
    ctx.fillStyle = '#1c2733';
    ctx.beginPath();
    ctx.moveTo(windowX, 380);
    ctx.lineTo(windowX, 260);
    ctx.quadraticCurveTo(windowX + 60, 200, windowX + 120, 260);
    ctx.lineTo(windowX + 120, 380);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0b2233';
    ctx.beginPath();
    ctx.moveTo(windowX + 10, 370);
    ctx.lineTo(windowX + 10, 266);
    ctx.quadraticCurveTo(windowX + 60, 214, windowX + 110, 266);
    ctx.lineTo(windowX + 110, 370);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(90, 150, 175, 0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(windowX + 10, 320);
    ctx.lineTo(windowX + 110, 320);
    ctx.moveTo(windowX + 60, 214);
    ctx.lineTo(windowX + 60, 370);
    ctx.stroke();
  }
  // The Aldermere's light, seen through the right window.
  ctx.fillStyle = 'rgba(255, 179, 71, 0.95)';
  ctx.beginPath();
  ctx.arc(1140, 340, flags.lampLit ? 3 : 5, 0, Math.PI * 2);
  ctx.fill();
  // The great lamp on its brass pedestal: a glass enclosure in a brass cage.
  const glow = flags.lampLit ? 0.55 + Math.sin(time * 4) * 0.06 : 0;
  if (flags.lampLit) {
    const lampGlow = ctx.createRadialGradient(650, 300, 20, 650, 300, 320);
    lampGlow.addColorStop(0, `rgba(255, 233, 168, ${glow})`);
    lampGlow.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = lampGlow;
    ctx.fillRect(330, -20, 640, 640);
  }
  ctx.fillStyle = '#6e5a2e';
  ctx.fillRect(610, 420, 80, 140);
  ctx.fillRect(580, 400, 140, 22);
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(606, 546, 88, 14);
  // Brass dome cap and finial above the glass.
  ctx.fillStyle = '#8a6a42';
  ctx.beginPath();
  ctx.arc(650, 232, 46, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(650, 178, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(646, 168, 8, 12);
  ctx.beginPath();
  ctx.arc(650, 300, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = flags.lampLit ? PALETTE.lampCore : '#31404f';
  ctx.beginPath();
  ctx.arc(650, 300, 58, 0, Math.PI * 2);
  ctx.fill();
  // The wick and flame, when she burns.
  if (flags.lampLit) {
    ctx.fillStyle = '#ff8c2e';
    ctx.beginPath();
    ctx.moveTo(640, 320);
    ctx.quadraticCurveTo(640, 296, 650, 286);
    ctx.quadraticCurveTo(660, 296, 660, 320);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.moveTo(645, 320);
    ctx.quadraticCurveTo(645, 304, 650, 298);
    ctx.quadraticCurveTo(655, 304, 655, 320);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#2c343c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(650, 300, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(650, 226);
  ctx.lineTo(650, 374);
  ctx.moveTo(576, 300);
  ctx.lineTo(724, 300);
  ctx.stroke();
  // A spare lens in a wall cradle.
  ctx.strokeStyle = '#8a6a42';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(915, 300, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(180, 210, 230, 0.25)';
  ctx.beginPath();
  ctx.arc(915, 300, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220, 235, 245, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(915, 254);
  ctx.lineTo(915, 346);
  ctx.moveTo(869, 300);
  ctx.lineTo(961, 300);
  ctx.stroke();
  // The logbook on its table.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(250, 470, 120, 12);
  ctx.fillRect(262, 482, 10, 60);
  ctx.fillRect(348, 482, 10, 60);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(272, 448, 76, 24);
  ctx.strokeStyle = '#8a6a42';
  ctx.lineWidth = 2;
  ctx.strokeRect(272, 448, 76, 24);
  ctx.beginPath();
  ctx.moveTo(310, 448);
  ctx.lineTo(310, 472);
  ctx.stroke();
  // The stair door, back down to the dock.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(90, 480, 100, 160);
  ctx.fillStyle = PALETTE.lampAmber;
  ctx.beginPath();
  ctx.arc(174, 560, 4, 0, Math.PI * 2);
  ctx.fill();
}
