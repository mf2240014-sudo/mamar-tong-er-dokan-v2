import {
  ActiveCharacter,
  FloatingText,
  FlyingCoin,
  JuiceParticle,
  MamaMood,
  Particle,
  PoliceOfficerEntity,
  RainDrop,
  SlapEffect,
  TrafficVehicle,
} from '../types/game';

export interface BubbleHitRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SimpleSceneState {
  width: number;
  height: number;
  timeSec: number;
  character: ActiveCharacter | null;
  policeOfficer: PoliceOfficerEntity;
  slapEffect: SlapEffect;
  screenShakeTimer: number;
  mamaShoutText: string | null;
  mamaMood: MamaMood;
  moralToastText: string | null;
  particles: Particle[];
  juiceParticles: JuiceParticle[];
  coins: FlyingCoin[];
  floatingTexts: FloatingText[];
  traffic: TrafficVehicle[];
  isRaining: boolean;
  rainDrops: RainDrop[];
  lightningFlash: number;
}

export interface SceneRenderResult {
  bubbleRect: BubbleHitRect | null;
  replayBtnRect: BubbleHitRect | null;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export interface PortraitSceneMetrics {
  isCompact: boolean;
  roadY: number;
  sidewalkY: number;
  counterTopY: number;
  roofTopY: number;
  roofBottomY: number;
  charScale: number;
  faceY: number;
  bottomReservePx: number;
}

export function getPortraitSceneMetrics(width: number, height: number): PortraitSceneMetrics {
  const isCompact = width < 430;
  const bottomReservePx = 140;
  const roadY = Math.round(height * 0.21);
  const sidewalkY = Math.round(height * 0.35);
  const roofTopY = 54;
  const roofBottomY = 88;
  const counterTopY = Math.max(
    Math.round(height * 0.52),
    Math.min(Math.round(height * 0.59), height - 224)
  );
  const maxByHeight = Math.max(1.35, (counterTopY - (roofBottomY + 118)) / 106);
  const maxByWidth = Math.max(1.35, width / 215);
  const charScale = Math.min(2.15, Math.max(1.38, Math.min(maxByHeight, maxByWidth)));
  const faceY = counterTopY + 10 - 82 * charScale;
  return {
    isCompact,
    roadY,
    sidewalkY,
    counterTopY,
    roofTopY,
    roofBottomY,
    charScale,
    faceY,
    bottomReservePx,
  };
}

export function renderFaceToFaceScene(
  ctx: CanvasRenderingContext2D,
  state: SimpleSceneState
): SceneRenderResult {
  const { width, height, timeSec: t } = state;
  const metrics = getPortraitSceneMetrics(width, height);
  const { isCompact, roadY, sidewalkY, counterTopY, roofTopY, roofBottomY, charScale, bottomReservePx } =
    metrics;
  let result: SceneRenderResult = { bubbleRect: null, replayBtnRect: null };

  const stallW = Math.min(468, width - 12);
  const stallLeft = (width - stallW) / 2;
  const stallRight = stallLeft + stallW;

  ctx.save();
  if (state.screenShakeTimer > 0) {
    const amp = state.screenShakeTimer * 26;
    ctx.translate(Math.sin(t * 76) * amp, Math.cos(t * 62) * amp * 0.7);
  }

  // 1. Evening Dhaka Sky Gradient (Dark Monsoon Storm when raining!)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, roadY + 24);
  if (state.isRaining) {
    skyGrad.addColorStop(0, '#090D1C');
    skyGrad.addColorStop(0.55, '#17233B');
    skyGrad.addColorStop(1, '#2D3E55');
  } else {
    skyGrad.addColorStop(0, '#171130');
    skyGrad.addColorStop(0.55, '#41234E');
    skyGrad.addColorStop(1, '#CC683C');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-24, -24, width + 48, height + 48);

  if (state.isRaining) {
    // Rolling Monsoon Storm Clouds
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    const cloudSpan = Math.ceil(width / 150) + 2;
    for (let c = 0; c < cloudSpan; c++) {
      const cx = ((c * 165 + t * 18) % (width + 200)) - 100;
      const cy = 22 + (c % 2) * 16;
      ctx.beginPath();
      ctx.arc(cx, cy, 44, 0, Math.PI * 2);
      ctx.arc(cx + 36, cy + 6, 36, 0, Math.PI * 2);
      ctx.arc(cx - 32, cy + 8, 32, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else {
    // Twinkling Stars & Crescent Moon
    ctx.fillStyle = '#FEF3C7';
    for (let i = 0; i < 20; i++) {
      const sx = (i * 193 + 37) % Math.max(100, width);
      const sy = (i * 83 + 22) % Math.max(60, roadY * 0.65);
      ctx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t * 1.4 + i));
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 2) + 1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const moonX = width * 0.87;
    const moonY = Math.max(76, roadY * 0.38);
    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2A1A3E';
    ctx.beginPath();
    ctx.arc(moonX + 6, moonY - 4, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Old Dhaka Skyline Buildings with Arched Windows
  const buildingCount = Math.ceil(width / 96) + 1;
  for (let i = 0; i < buildingCount; i++) {
    const bx = i * 96 - 10;
    const bh = 58 + ((i * 47) % 82);
    const by = roadY - bh;
    ctx.fillStyle = i % 2 === 0 ? '#231938' : '#2C1F42';
    ctx.fillRect(bx, by, 94, bh + 12);

    if (i % 3 === 1) {
      ctx.fillStyle = '#342350';
      ctx.beginPath();
      ctx.arc(bx + 47, by, 18, Math.PI, 0);
      ctx.fill();
    }

    ctx.fillStyle = '#FBBF24';
    for (let wy = by + 14; wy < roadY - 14; wy += 18) {
      for (let wx = bx + 12; wx < bx + 80; wx += 22) {
        if ((wx + wy + i) % 5 !== 0) {
          ctx.globalAlpha = 0.52;
          ctx.beginPath();
          ctx.arc(wx + 4.5, wy + 4, 4.5, Math.PI, 0);
          ctx.rect(wx, wy + 4, 9, 7);
          ctx.fill();
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  // 3. Asphalt Road & Glowing Street Lamps
  const roadGrad = ctx.createLinearGradient(0, roadY, 0, sidewalkY);
  roadGrad.addColorStop(0, '#272434');
  roadGrad.addColorStop(1, '#1E1B29');
  ctx.fillStyle = roadGrad;
  ctx.fillRect(0, roadY, width, sidewalkY - roadY + 12);

  ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([22, 18]);
  ctx.beginPath();
  ctx.moveTo(0, roadY + (sidewalkY - roadY) * 0.52);
  ctx.lineTo(width, roadY + (sidewalkY - roadY) * 0.52);
  ctx.stroke();
  ctx.setLineDash([]);

  [width * 0.16, width * 0.52, width * 0.86].forEach((lx) => {
    const postTop = roadY - 58;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx, roadY + 4);
    ctx.lineTo(lx, postTop);
    ctx.lineTo(lx + 14, postTop + 4);
    ctx.stroke();

    const glow = ctx.createRadialGradient(lx + 14, postTop + 6, 2, lx + 14, postTop + 6, 62);
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.72)');
    glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx + 14, postTop + 6, 62, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(lx + 14, postTop + 6, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // 4. Passing Colorful Dhaka Rickshaws & CNGs
  state.traffic.forEach((v) => drawTrafficVehicle(ctx, v));

  // 5. Sidewalk / Stall Interior Warmth
  ctx.fillStyle = '#473D4A';
  ctx.fillRect(0, sidewalkY, width, counterTopY - sidewalkY + 14);
  ctx.fillStyle = '#6B5E6E';
  ctx.fillRect(0, sidewalkY, width, 6);

  // Wooden Stall Posts & Warm Ambient Stall Glow
  ctx.fillStyle = '#5C2D14';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.5;
  ctx.fillRect(stallLeft + 8, roofBottomY - 6, 14, counterTopY - roofBottomY + 12);
  ctx.strokeRect(stallLeft + 8, roofBottomY - 6, 14, counterTopY - roofBottomY + 12);
  ctx.fillRect(stallRight - 22, roofBottomY - 6, 14, counterTopY - roofBottomY + 12);
  ctx.strokeRect(stallRight - 22, roofBottomY - 6, 14, counterTopY - roofBottomY + 12);

  const warmGlow = ctx.createRadialGradient(
    width / 2,
    roofBottomY + 60,
    25,
    width / 2,
    counterTopY - 30,
    stallW * 0.55
  );
  warmGlow.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
  warmGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = warmGlow;
  ctx.fillRect(stallLeft, roofBottomY, stallW, counterTopY - roofBottomY);

  // Hanging Bananas on Left Post
  ctx.save();
  ctx.translate(stallLeft + 44, roofBottomY + 14);
  ctx.rotate(Math.sin(t * 1.6) * 0.04);
  for (let b = 0; b < 4; b++) {
    ctx.fillStyle = b % 2 === 0 ? '#FACC15' : '#EAB308';
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(-6 + b * 4, 15, 4.5, 14, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Biscuit Glass Jar on Right Shelf
  drawShelfBiscuitJar(ctx, stallRight - 56, roofBottomY + 34);

  // 6. Tin Roof, Signboard & Glowing Fairy Lights
  drawTinRoofAndLights(ctx, stallLeft, stallRight, roofTopY, roofBottomY, isCompact, t);

  // 7. Big Center-Stage Expressive Cartoon Character! (Upper-Middle Zone)
  if (state.character) {
    drawBigExpressiveCharacter(ctx, state.character, counterTopY + 10, charScale, t);
  }

  // Police Officer Rushing In with Handcuffs
  if (state.policeOfficer.active) {
    drawBigPoliceOfficer(ctx, state.policeOfficer, counterTopY + 10, charScale * 0.94, t);
  }

  // 8. Clean Wooden Stall Counter + Atmospheric Props (Kettle & Singara Plate)
  drawCleanCounter(ctx, width, height, counterTopY, isCompact, t);

  // 9. Particles (Kettle Steam)
  state.particles.forEach((p) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // 9b. Dhaka Monsoon Rain Streaks & Road Splashes
  if (state.isRaining && state.rainDrops.length > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const drop of state.rainDrops) {
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - drop.len * 0.24, drop.y + drop.len);
    }
    ctx.stroke();

    // Subtle puddle splashes on road / counter edge
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)';
    ctx.lineWidth = 1.2;
    for (let s = 0; s < 8; s++) {
      const sx = ((s * 173 + Math.floor(t * 95)) % Math.max(120, width));
      const sy = roadY + 18 + ((s * 31) % Math.max(20, sidewalkY - roadY - 12));
      const r = 3 + ((t * 14 + s * 2.1) % 6);
      ctx.beginPath();
      ctx.ellipse(sx, sy, r, r * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    if (state.lightningFlash > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(224, 242, 254, ${Math.min(0.32, state.lightningFlash)})`;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }

  // 10. Giant Comic Speech Bubble at Top of Stall (Upper-Middle Customer Dialogue)
  if (
    state.character &&
    state.character.bubbleVisible &&
    (state.character.phase === 'walking_in' ||
      state.character.phase === 'interacting' ||
      state.character.phase === 'reacting')
  ) {
    result = drawTopComicBubble(
      ctx,
      state.character,
      width,
      roofBottomY + 12,
      isCompact,
      t
    );
  }

  // 11. Dynamic Mama Reaction Bubble (Lower-Middle Tea Stall Counter Zone, above thumb buttons)
  let mamaBottomY = counterTopY + 42;
  if (state.mamaShoutText) {
    mamaBottomY = drawMamaShoutBanner(
      ctx,
      width,
      height,
      counterTopY,
      bottomReservePx,
      state.mamaShoutText,
      state.mamaMood,
      isCompact,
      t
    );
  }

  // 12. Moral Tip Banner (Educational Takeaway — cleanly visible without overlapping Mama or thumb buttons)
  if (state.moralToastText) {
    drawMoralBanner(
      ctx,
      width,
      height,
      counterTopY,
      bottomReservePx,
      state.mamaShoutText ? mamaBottomY + 6 : counterTopY + 44,
      state.moralToastText,
      isCompact
    );
  }

  // 13. Giant Cartoon Slap Hand & "ঠাস!! THWACK!"
  if (state.slapEffect.active) {
    drawSlapEffect(ctx, state.slapEffect);
  }

  // 14. Flying Taka Coins
  state.coins.forEach((coin) => {
    const p = coin.progress;
    if (p < 0) return;
    const inv = 1 - p;
    const ctrlX = (coin.startX + coin.targetX) * 0.5;
    const ctrlY = Math.min(coin.startY, coin.targetY) - 110;
    const cx = inv * inv * coin.startX + 2 * inv * p * ctrlX + p * p * coin.targetX;
    const cy = inv * inv * coin.startY + 2 * inv * p * ctrlY + p * p * coin.targetY;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#78350F';
    ctx.font = 'bold 16px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('৳', 0, 1);
    ctx.restore();
  });

  // 14b. Expressive Visual Juice Particles (Hearts, Golden Steam Swirls, Sweat Drops, Dust Clouds, Coin Fireworks)
  if (state.juiceParticles.length > 0) {
    drawJuiceParticles(ctx, state.juiceParticles, t);
  }

  // 15. Floating Bonus / Feedback Text
  state.floatingTexts.forEach((ft) => {
    const alpha = Math.min(1, ft.life / (ft.maxLife * 0.45));
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.font = `700 ${isCompact ? 18 : 22}px "Hind Siliguri", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#1A0F0A';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    if (ft.subtext) {
      ctx.font = '700 14px "JetBrains Mono", monospace';
      ctx.strokeText(ft.subtext, ft.x, ft.y + 22);
      ctx.fillStyle = '#FEF08A';
      ctx.fillText(ft.subtext, ft.x, ft.y + 22);
    }
    ctx.restore();
  });

  ctx.restore();
  return result;
}

function drawShelfBiscuitJar(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, x - 16, y - 16, 32, 34, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#059669';
  drawRoundedRect(ctx, x - 13, y - 22, 26, 6, 3);
  ctx.fill();
  ctx.stroke();
  for (let b = 0; b < 3; b++) {
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x - 10, y + 6 - b * 7, 20, 4.5);
  }
  ctx.restore();
}

function drawTinRoofAndLights(
  ctx: CanvasRenderingContext2D,
  stallLeft: number,
  stallRight: number,
  roofTopY: number,
  roofBottomY: number,
  isCompact: boolean,
  t: number
) {
  const roofW = stallRight - stallLeft;
  const roofGrad = ctx.createLinearGradient(0, roofTopY, 0, roofBottomY);
  roofGrad.addColorStop(0, '#475569');
  roofGrad.addColorStop(0.7, '#64748B');
  roofGrad.addColorStop(1, '#334155');
  ctx.fillStyle = roofGrad;
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.6;

  ctx.beginPath();
  ctx.moveTo(stallLeft + 14, roofTopY);
  ctx.lineTo(stallRight - 14, roofTopY);
  ctx.lineTo(stallRight + 6, roofBottomY);
  ctx.lineTo(stallLeft - 6, roofBottomY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.lineWidth = 2;
  const ribs = Math.floor(roofW / 24);
  for (let i = 1; i < ribs; i++) {
    const rxTop = stallLeft + 14 + (i * (roofW - 28)) / ribs;
    const rxBot = stallLeft - 6 + (i * (roofW + 12)) / ribs;
    ctx.beginPath();
    ctx.moveTo(rxTop, roofTopY + 2);
    ctx.lineTo(rxBot, roofBottomY - 2);
    ctx.stroke();
  }

  const signW = Math.min(310, roofW * 0.72);
  const signH = 26;
  const signX = (stallLeft + stallRight - signW) / 2;
  const signY = roofBottomY - signH + 6;
  ctx.fillStyle = '#B91C1C';
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 2.4;
  drawRoundedRect(ctx, signX, signY, signW, signH, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FEF9C3';
  ctx.font = `700 ${isCompact ? 12 : 14}px "Hind Siliguri", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('মামার টং দোকান · চা ও সিঙ্গারা', signX + signW / 2, signY + signH / 2 + 1, signW - 14);

  const bulbCount = Math.max(10, Math.floor(roofW / 44));
  const bulbColors = ['#FACC15', '#EF4444', '#10B981', '#F59E0B', '#38BDF8'];
  for (let i = 1; i < bulbCount; i++) {
    const bx = stallLeft + (i * roofW) / bulbCount;
    const sag = Math.sin((i / bulbCount) * Math.PI) * 9;
    const by = roofBottomY + 6 + sag + Math.sin(t * 2.5 + i) * 1.1;
    const color = bulbColors[i % bulbColors.length];
    const pulse = 0.65 + 0.35 * Math.sin(t * 4 + i * 1.3);

    const bulbGlow = ctx.createRadialGradient(bx, by, 1, bx, by, 18);
    bulbGlow.addColorStop(0, color);
    bulbGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = pulse * 0.55;
    ctx.fillStyle = bulbGlow;
    ctx.beginPath();
    ctx.arc(bx, by, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTrafficVehicle(ctx: CanvasRenderingContext2D, v: TrafficVehicle) {
  ctx.save();
  ctx.translate(v.x, v.y);
  ctx.scale(v.direction, 1);

  if (v.kind === 'rickshaw') {
    [-18, 18].forEach((wx) => {
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(wx, -8, 10, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.fillStyle = v.colorPrimary;
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-28, -14);
    ctx.lineTo(-26, -38);
    ctx.quadraticCurveTo(-8, -42, -2, -24);
    ctx.lineTo(-2, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = v.colorAccent;
    ctx.fillRect(-25, -28, 18, 5);

    ctx.fillStyle = '#1E1B29';
    ctx.beginPath();
    ctx.arc(10, -32, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(7, -27, 6, 12);
  } else {
    ctx.fillStyle = '#059669';
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, -28, -32, 54, 22, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-22, -28, 22, 10);

    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(-16, -8, 7, 0, Math.PI * 2);
    ctx.arc(16, -8, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCleanCounter(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  counterTopY: number,
  isCompact: boolean,
  t: number
) {
  const topGrad = ctx.createLinearGradient(0, counterTopY, 0, counterTopY + 34);
  topGrad.addColorStop(0, '#9A5226');
  topGrad.addColorStop(1, '#6E3514');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, counterTopY, width, height - counterTopY);

  ctx.fillStyle = '#C2743D';
  ctx.fillRect(0, counterTopY, width, 6);
  ctx.fillStyle = '#1A0F0A';
  ctx.fillRect(0, counterTopY + 6, width, 3);

  // Decorative Brass Kettle on left side of counter
  const kx = Math.max(46, width * 0.14);
  const ky = counterTopY + 20;
  ctx.save();
  ctx.translate(kx, ky);
  ctx.scale(isCompact ? 0.74 : 0.84, isCompact ? 0.74 : 0.84);
  // Blue gas stove flame
  ctx.fillStyle = '#334155';
  drawRoundedRect(ctx, -24, 10, 48, 9, 3);
  ctx.fill();
  for (let f = -14; f <= 14; f += 7) {
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.ellipse(f, 9, 2.8, 3 + Math.sin(t * 16 + f) * 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass kettle body
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.6;
  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.arc(0, -14, 17, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, 21, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Decorative Crispy Singara Plate on right side of counter
  const px = Math.min(width - 48, width * 0.86);
  const py = counterTopY + 22;
  ctx.save();
  ctx.translate(px, py);
  ctx.scale(isCompact ? 0.78 : 0.88, isCompact ? 0.78 : 0.88);
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(0, 5, 28, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  [-9, 9].forEach((sx) => {
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(sx - 11, 5);
    ctx.lineTo(sx, -16);
    ctx.lineTo(sx + 11, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
}

function drawGullyGangGroup(
  ctx: CanvasRenderingContext2D,
  char: ActiveCharacter,
  groundY: number,
  scale: number,
  t: number
) {
  const members = [
    { dx: -54, dy: -2, s: 0.72, shirt: '#F97316', hair: '#1E1B29', style: 'spiky', chain: true },
    { dx: 52, dy: -2, s: 0.72, shirt: '#EC4899', hair: '#312E81', style: 'cap', chain: false },
    { dx: -20, dy: 4, s: 0.78, shirt: '#0EA5E9', hair: '#0F172A', style: 'pomp', chain: true },
    { dx: 18, dy: 5, s: 0.8, shirt: '#EF4444', hair: '#1E1B29', style: 'bandana', chain: true },
  ];

  const isEmbarrassed =
    char.expression === 'sweating' ||
    char.expression === 'nervous' ||
    char.expression === 'crying';
  const isSmugWin = char.expression === 'happy';
  const isWalking = char.phase === 'walking_in' || char.phase === 'walking_out';

  members.forEach((m, idx) => {
    const swaggerBob = isWalking
      ? Math.abs(Math.sin(char.walkPhase + idx * 0.9)) * 7
      : isEmbarrassed
      ? Math.sin(t * 20 + idx) * 1.1
      : Math.sin(t * 3.8 + idx * 1.4) * 2.8;

    ctx.save();
    ctx.translate(char.x + m.dx * scale, groundY + m.dy * scale - swaggerBob);
    ctx.scale(scale * m.s, scale * m.s);

    if (!isEmbarrassed && !isWalking) {
      ctx.rotate(Math.sin(t * 2.8 + idx) * 0.04);
    }

    const skinColor = idx % 2 === 0 ? '#CE8755' : '#D99364';

    // Flashy Shirt Torso
    ctx.fillStyle = m.shirt;
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 2.6;
    drawRoundedRect(ctx, -22, -60, 44, 62, 11);
    ctx.fill();
    ctx.stroke();

    // Popped collar + flashy stripe
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-16, -60, 6, 12);
    ctx.fillRect(10, -60, 6, 12);

    // Gold chain swagger
    if (m.chain) {
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, -49, 10, 0.1, Math.PI - 0.1);
      ctx.stroke();
    }

    // Swagger Arms
    const armBounce = isEmbarrassed
      ? 0.25
      : isSmugWin
      ? -1.1 + Math.sin(t * 10 + idx) * 0.25
      : Math.sin(t * 4.5 + idx) * 0.22;

    ctx.save();
    ctx.translate(-22, -50);
    ctx.rotate(-0.2 + armBounce * 0.4);
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 9.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-6, 23);
    ctx.stroke();
    ctx.strokeStyle = skinColor;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(22, -50);
    ctx.rotate(0.2 - armBounce);
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 9.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(7, 23);
    ctx.stroke();
    ctx.strokeStyle = skinColor;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();

    // Head
    const headY = -81;
    const headR = 20;
    ctx.fillStyle = skinColor;
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair / Cap / Bandana
    if (m.style === 'cap') {
      ctx.fillStyle = '#FACC15';
      drawRoundedRect(ctx, -20, headY - 21, 40, 13, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1E1B29';
      drawRoundedRect(ctx, 10, headY - 14, 16, 6, 3);
      ctx.fill();
      ctx.stroke();
    } else if (m.style === 'bandana') {
      ctx.fillStyle = '#1E1B29';
      ctx.beginPath();
      ctx.arc(0, headY - 5, headR, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      drawRoundedRect(ctx, -20, headY - 13, 40, 7, 3);
      ctx.fill();
      ctx.stroke();
    } else if (m.style === 'spiky') {
      ctx.fillStyle = m.hair;
      ctx.beginPath();
      ctx.moveTo(-18, headY - 8);
      ctx.lineTo(-12, headY - 26);
      ctx.lineTo(-3, headY - 18);
      ctx.lineTo(4, headY - 28);
      ctx.lineTo(12, headY - 18);
      ctx.lineTo(18, headY - 24);
      ctx.lineTo(19, headY - 6);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = m.hair;
      ctx.beginPath();
      ctx.ellipse(2, headY - 15, 19, 10, -0.18, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cool Sunglasses (slipping down nervously when rejected!)
    if (isEmbarrassed) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-6.5, headY - 3, 4, 0, Math.PI * 2);
      ctx.arc(6.5, headY - 3, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1A0F0A';
      ctx.beginPath();
      ctx.arc(-6.5, headY - 3, 2, 0, Math.PI * 2);
      ctx.arc(6.5, headY - 3, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    const shadeY = isEmbarrassed ? headY + 1 : headY - 6;
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 1.3;
    drawRoundedRect(ctx, -16, shadeY, 14, 8.5, 2.5);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, 2, shadeY, 14, 8.5, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-2, shadeY + 2.5, 4, 2);

    // Sweat drop if rejected
    if (isEmbarrassed) {
      const dropY = (t * 24 + idx * 3) % 9;
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.ellipse(15, headY - 9 + dropY, 2.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mouth
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 2;
    if (char.talkingTimer > 0 && idx >= 2) {
      ctx.fillStyle = '#7F1D1D';
      ctx.beginPath();
      ctx.ellipse(0, headY + 12, 5.5, 2.5 + Math.abs(Math.sin(t * 22 + idx)) * 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (isEmbarrassed) {
      ctx.beginPath();
      ctx.arc(0, headY + 14, 5, Math.PI + 0.3, -0.3);
      ctx.stroke();
    } else {
      // Cocky smirk / grin
      ctx.beginPath();
      ctx.moveTo(-6, headY + 11);
      ctx.quadraticCurveTo(2, headY + 15, 8, headY + 8);
      ctx.stroke();
    }

    ctx.restore();
  });
}

function drawBigExpressiveCharacter(
  ctx: CanvasRenderingContext2D,
  char: ActiveCharacter,
  groundY: number,
  scale: number,
  t: number
) {
  const persona = char.encounter.personaType;
  if (persona === 'gully_gang') {
    drawGullyGangGroup(ctx, char, groundY, scale, t);
    return;
  }

  const cx = char.x;
  const isHappyBounce = char.phase === 'reacting' && char.expression === 'happy';
  const walkBob =
    char.phase === 'walking_in' || char.phase === 'walking_out'
      ? Math.abs(Math.sin(char.walkPhase)) * (char.scaredRun ? 11 : 6)
      : isHappyBounce
      ? Math.abs(Math.sin(t * 15)) * 14
      : char.expression === 'sweating' || char.expression === 'crying'
      ? Math.sin(t * 28) * 1.8
      : Math.sin(t * 2.2) * 1.8;
  const cy = groundY - walkBob;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (char.slapRecoil > 0) {
    ctx.translate(0, -45);
    ctx.rotate(char.slapRecoil * 0.34);
    ctx.translate(0, 45);
  }

  let shirtColor = '#E2E8F0';
  let skinColor = '#D99364';
  if (persona === 'office_worker') {
    shirtColor = '#BAE6FD';
    skinColor = '#CE8755';
  } else if (persona === 'para_uncle') {
    shirtColor = '#FEF3C7';
    skinColor = '#D69160';
  } else if (persona === 'disguised_kid') {
    // Casual college-style streetwear hoodie — NO school uniform!
    shirtColor = '#0D9488';
    skinColor = '#DCA074';
  } else if (persona === 'rain_customer') {
    shirtColor = '#3B82F6';
    skinColor = '#CE8755';
  } else if (persona === 'good_blogger') {
    shirtColor = '#F59E0B';
    skinColor = '#D99364';
  } else if (persona === 'arrogant_youtuber') {
    shirtColor = '#7C3AED';
    skinColor = '#CE8755';
  } else if (persona === 'chadabaz') {
    shirtColor = '#1E293B';
    skinColor = '#B4693E';
  }

  const isBulky = persona === 'chadabaz';
  const torsoW = isBulky ? 58 : 48;

  // Torso
  ctx.fillStyle = shirtColor;
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.6;
  drawRoundedRect(ctx, -torsoW / 2, -62, torsoW, 64, 12);
  ctx.fill();
  ctx.stroke();

  if (persona === 'school_kid') {
    ctx.fillStyle = char.encounter.category === 'underage_cigarette' ? '#EF4444' : '#2563EB';
    ctx.fillRect(-19, -61, 7, 36);
    ctx.fillRect(12, -61, 7, 36);
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(0, -58);
    ctx.lineTo(-5, -36);
    ctx.lineTo(0, -31);
    ctx.lineTo(5, -36);
    ctx.closePath();
    ctx.fill();
  } else if (persona === 'disguised_kid') {
    // Casual hoodie strings & cool graphic stripe (no uniform!)
    ctx.fillStyle = '#CCFBF1';
    ctx.fillRect(-20, -45, 40, 6);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-6, -60);
    ctx.lineTo(-6, -42);
    ctx.moveTo(6, -60);
    ctx.lineTo(6, -42);
    ctx.stroke();
  } else if (persona === 'rain_customer') {
    // Wet raincoat / drenched collar + gamcha around neck
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-24, -62, 48, 8);
    ctx.fillStyle = '#E11D48';
    ctx.fillRect(-18, -54, 10, 26);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-15, -54, 3, 26);
  } else if (persona === 'office_worker') {
    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath();
    ctx.moveTo(0, -58);
    ctx.lineTo(-5, -32);
    ctx.lineTo(0, -26);
    ctx.lineTo(5, -32);
    ctx.closePath();
    ctx.fill();
  } else if (persona === 'good_blogger') {
    // Neat collar & camera neck strap
    ctx.fillStyle = '#FFFBEB';
    ctx.fillRect(-10, -62, 20, 7);
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-14, -62);
    ctx.lineTo(0, -34);
    ctx.lineTo(14, -62);
    ctx.stroke();
  } else if (persona === 'arrogant_youtuber') {
    // Flashy popped neon collar + gold chain
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-18, -62, 7, 13);
    ctx.fillRect(11, -62, 7, 13);
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, -49, 10.5, 0.1, Math.PI - 0.1);
    ctx.stroke();
  } else if (persona === 'chadabaz') {
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(-24, -62, 48, 10);
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, -50, 11, 0, Math.PI);
    ctx.stroke();
  }

  // Arms
  const rightArmRot =
    char.scaredRun
      ? -2.1 + Math.sin(t * 20) * 0.4
      : char.showIdCard || persona === 'good_blogger' || persona === 'arrogant_youtuber'
      ? -1.25
      : char.showFoodProp
      ? -1.15 + Math.sin(t * 14) * 0.22
      : char.expression === 'happy'
      ? -0.9 + Math.sin(t * 12) * 0.28
      : persona === 'chadabaz' && char.expression !== 'dizzy'
      ? -1.2 + Math.sin(t * 6) * 0.25
      : 0.12;

  ctx.save();
  ctx.translate(-torsoW / 2, -52);
  ctx.rotate(char.scaredRun ? 2.1 - Math.sin(t * 20) * 0.4 : -0.15);
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 10.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-7, 26);
  ctx.stroke();
  ctx.strokeStyle = skinColor;
  ctx.lineWidth = 6.5;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(torsoW / 2, -52);
  ctx.rotate(rightArmRot);
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 10.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(9, 25);
  ctx.stroke();
  ctx.strokeStyle = skinColor;
  ctx.lineWidth = 6.5;
  ctx.stroke();

  // Held ID Card prop in hand!
  if (char.showIdCard) {
    ctx.save();
    ctx.translate(10, 26);
    ctx.rotate(1.25);
    ctx.fillStyle = '#EFF6FF';
    ctx.strokeStyle = '#1D4ED8';
    ctx.lineWidth = 1.6;
    drawRoundedRect(ctx, -12, -8, 24, 16, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#16A34A';
    ctx.fillRect(-9, -4, 6, 8);
    ctx.fillStyle = '#1E3A8A';
    ctx.fillRect(0, -4, 9, 2.5);
    ctx.fillRect(0, 1, 7, 2.5);
    ctx.restore();
  }

  // Genuine Food Blogger's Vlogging Camera with red REC dot!
  if (persona === 'good_blogger') {
    ctx.save();
    ctx.translate(11, 27);
    ctx.rotate(1.22);
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, -12, -9, 24, 17, 3);
    ctx.fill();
    ctx.stroke();
    // Camera lens
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(1, 0, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Red blinking REC dot
    if (Math.sin(t * 7) > -0.3) {
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(-8, -5, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Arrogant YouTuber's Selfie Smartphone!
  if (persona === 'arrogant_youtuber') {
    ctx.save();
    ctx.translate(10, 27);
    ctx.rotate(1.25);
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, -7, -13, 14, 24, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38BDF8';
    drawRoundedRect(ctx, -5, -10, 10, 17, 1.5);
    ctx.fill();
    ctx.restore();
  }
  // Hot Matir Tea Cup or Crispy Singara Plate when served!
  if (char.showFoodProp === 'tea_cup') {
    ctx.save();
    ctx.translate(11, 25);
    ctx.rotate(1.15);
    ctx.fillStyle = '#B45309';
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-7, -7);
    ctx.lineTo(7, -7);
    ctx.lineTo(5, 8);
    ctx.lineTo(-5, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Creamy milk tea surface
    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.ellipse(0, -7, 7, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Golden aromatic steam swirls above cup
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    for (let s = -1; s <= 1; s += 2) {
      const sw = Math.sin(t * 10 + s) * 2.5;
      ctx.beginPath();
      ctx.moveTo(s * 3, -10);
      ctx.quadraticCurveTo(s * 3 + sw, -16, s * 3 - sw * 0.6, -22);
      ctx.stroke();
    }
    ctx.restore();
  } else if (char.showFoodProp === 'singara_plate') {
    ctx.save();
    ctx.translate(12, 26);
    ctx.rotate(1.15);
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 4, 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Two crispy golden singaras
    [-4.5, 4.5].forEach((sx) => {
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.moveTo(sx, -8);
      ctx.lineTo(sx - 6, 3);
      ctx.lineTo(sx + 6, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(Math.sin(t * 10) * 3, -16, -Math.sin(t * 10) * 2, -22);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Big Expressive Head! (Turns red/flushed when furious/angry!)
  const isFurious = char.expression === 'angry';
  const headR = isBulky ? 23 : 21.5;
  const headY = -84;
  ctx.fillStyle = isFurious ? '#F87171' : skinColor;
  ctx.strokeStyle = isFurious ? '#991B1B' : '#1A0F0A';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, headY, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (isFurious) {
    // Glowing angry red cheeks & comic anger vein mark
    ctx.fillStyle = 'rgba(220, 38, 38, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-12, headY + 6, 5.5, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(12, headY + 6, 5.5, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(10, headY - 14);
    ctx.lineTo(14, headY - 10);
    ctx.moveTo(15, headY - 15);
    ctx.lineTo(13, headY - 9);
    ctx.stroke();
  }

  // Hair / Cap / Bandana / Gamcha
  if (persona === 'school_kid') {
    ctx.fillStyle = '#1E1B29';
    ctx.beginPath();
    ctx.arc(0, headY - 4, headR, Math.PI, Math.PI * 2);
    ctx.fill();
  } else if (persona === 'disguised_kid') {
    // Cool backwards baseball cap to look like a varsity dude
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(0, headY - 5, headR, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F97316';
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, -20, headY - 22, 40, 12, 6);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, -28, headY - 14, 14, 5, 2.5);
    ctx.fill();
    ctx.stroke();
  } else if (persona === 'chadabaz') {
    ctx.fillStyle = '#991B1B';
    drawRoundedRect(ctx, -22, headY - 23, 44, 13, 4);
    ctx.fill();
    ctx.stroke();
  } else if (persona === 'para_uncle') {
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath();
    ctx.arc(0, headY - 4, headR - 0.5, Math.PI, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#1E1B29';
    ctx.beginPath();
    ctx.arc(0, headY - 4, headR, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  // Wet rain droplets on soaked customer
  if (char.isRainSoaked || persona === 'rain_customer') {
    ctx.fillStyle = '#7DD3FC';
    const d1 = (t * 22) % 10;
    ctx.beginPath();
    ctx.ellipse(-14, headY - 14 + d1, 2, 3.8, 0, 0, Math.PI * 2);
    ctx.ellipse(15, headY - 10 + ((d1 + 5) % 10), 2, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Facial Expressions: Eyes, Tears, Puppy Eyes, Evil Smirk, Crooked Shades
  const isDizzy = char.expression === 'dizzy';
  const isCrying = char.expression === 'crying';
  const isPuppy = char.expression === 'puppy_eyes';
  const isEvilSmirk = char.expression === 'evil_smirk';

  if (isPuppy) {
    // Huge shiny begging puppy eyes!
    [-7.5, 7.5].forEach((ex) => {
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#1A0F0A';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(ex, headY - 1, 6.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Big glossy highlight sparkles
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex - 2.2, headY - 3, 2.5, 0, Math.PI * 2);
      ctx.arc(ex + 2, headY + 1.5, 1.3, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (char.popOutEyes || isCrying || isDizzy) {
    const eyeR = 6.8;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-7.5, headY - 1, eyeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(7.5, headY - 1, eyeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const pOffX = isDizzy ? Math.cos(t * 14) * 2.5 : 0;
    const pOffY = isDizzy ? Math.sin(t * 14) * 2.5 : 0;
    ctx.fillStyle = '#1A0F0A';
    ctx.beginPath();
    ctx.arc(-7.5 + pOffX, headY - 1 + pOffY, 2.2, 0, Math.PI * 2);
    ctx.arc(7.5 - pOffX, headY - 1 - pOffY, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Big Cartoon Tears pouring down when scolded/crying OR slapped Chadabaz!
    if (isCrying || (persona === 'chadabaz' && isDizzy)) {
      const tearFlow = (t * 20) % 7;
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 1.1;
      [-8, 8].forEach((tx) => {
        ctx.beginPath();
        ctx.ellipse(tx, headY + 9 + tearFlow * 0.5, 3, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }

    if (persona === 'chadabaz' && (isDizzy || isCrying)) {
      // Glowing red slapped cheek!
      ctx.fillStyle = 'rgba(239, 68, 68, 0.72)';
      ctx.beginPath();
      ctx.ellipse(-12, headY + 7, 6.5, 4.5, -0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(4, headY + 7);
      ctx.rotate(0.45);
      ctx.fillStyle = '#0F172A';
      drawRoundedRect(ctx, -14, -4, 12, 7.5, 2);
      ctx.fill();
      drawRoundedRect(ctx, 2, -4, 12, 7.5, 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (persona === 'chadabaz' || persona === 'arrogant_youtuber') {
    const isBustedYoutuber =
      persona === 'arrogant_youtuber' &&
      (char.expression === 'sweating' || char.expression === 'nervous');
    // Eyes peeking above/behind flashy shades
    if (isEvilSmirk || isBustedYoutuber) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-7.5, headY - 5, 3.8, 0, Math.PI * 2);
      ctx.arc(7.5, headY - 5, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1A0F0A';
      ctx.beginPath();
      ctx.arc(-7, headY - 4.5, 1.9, 0, Math.PI * 2);
      ctx.arc(8, headY - 4.5, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
    const shadeY = isBustedYoutuber ? headY + 1 : isEvilSmirk ? headY - 3 : headY - 6;
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = persona === 'arrogant_youtuber' ? '#FACC15' : '#0F172A';
    ctx.lineWidth = persona === 'arrogant_youtuber' ? 1.5 : 0;
    drawRoundedRect(ctx, -17, shadeY, 15, 9.5, 2);
    ctx.fill();
    if (persona === 'arrogant_youtuber') ctx.stroke();
    drawRoundedRect(ctx, 2, shadeY, 15, 9.5, 2);
    ctx.fill();
    if (persona === 'arrogant_youtuber') ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-2, shadeY + 3, 4, 2.5);
  } else if (char.isBlinking) {
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-11, headY - 1);
    ctx.lineTo(-4, headY - 1);
    ctx.moveTo(4, headY - 1);
    ctx.lineTo(11, headY - 1);
    ctx.stroke();
  } else if (char.expression === 'happy') {
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(-7.5, headY + 1, 4.5, Math.PI + 0.3, -0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(7.5, headY + 1, 4.5, Math.PI + 0.3, -0.3);
    ctx.stroke();
  } else {
    const shifty = char.expression === 'nervous' ? Math.sin(t * 4) * 2.2 : 0;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-7.5, headY - 1, 4.4, 0, Math.PI * 2);
    ctx.arc(7.5, headY - 1, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1A0F0A';
    ctx.beginPath();
    ctx.arc(-7.5 + shifty, headY - 1, 2.3, 0, Math.PI * 2);
    ctx.arc(7.5 + shifty, headY - 1, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Expressive Eyebrows
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if ((persona === 'chadabaz' && !isDizzy && !isCrying) || char.expression === 'angry') {
    ctx.moveTo(-14, headY - 13);
    ctx.lineTo(-3, headY - 9);
    ctx.moveTo(14, headY - 14);
    ctx.lineTo(3, headY - 10);
  } else if (char.expression === 'sweating' || char.expression === 'nervous' || isPuppy || isCrying) {
    ctx.moveTo(-13, headY - 8);
    ctx.lineTo(-4, headY - 13);
    ctx.moveTo(13, headY - 8);
    ctx.lineTo(4, headY - 13);
  } else {
    const lift = char.talkingTimer > 0 ? Math.abs(Math.sin(t * 14)) * 2.4 : 0;
    ctx.moveTo(-12, headY - 9 - lift);
    ctx.lineTo(-4, headY - 10 - lift);
    ctx.moveTo(4, headY - 10 - lift);
    ctx.lineTo(12, headY - 9 - lift);
  }
  ctx.stroke();

  // Sweat Beads when nervous / sweating / puppy_eyes
  if (char.expression === 'sweating' || char.expression === 'nervous' || isPuppy) {
    const dropY = (t * 28) % 10;
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(17, headY - 12 + dropY, 2.8, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Glasses & Mustache for Uncle / Office Worker
  if (persona === 'para_uncle') {
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-7.5, headY - 1, 6, 0, Math.PI * 2);
    ctx.arc(7.5, headY - 1, 6, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (persona === 'office_worker' || persona === 'para_uncle') {
    ctx.fillStyle = persona === 'para_uncle' ? '#64748B' : '#1E1B29';
    ctx.beginPath();
    ctx.ellipse(-4, headY + 7, 5, 2, -0.15, 0, Math.PI * 2);
    ctx.ellipse(4, headY + 7, 5, 2, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mouth (Animated Talking / Big Smile / Evil Smirk / Shocked / Pleading)
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.2;
  if (isCrying || isDizzy) {
    ctx.fillStyle = '#7F1D1D';
    const openH = char.talkingTimer > 0 ? 4 + Math.abs(Math.sin(t * 24)) * 4.5 : 6.5;
    ctx.beginPath();
    ctx.ellipse(0, headY + 13, 6, openH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (char.talkingTimer > 0) {
    ctx.fillStyle = '#7F1D1D';
    ctx.beginPath();
    ctx.ellipse(0, headY + 12, 6.5, 2.5 + Math.abs(Math.sin(t * 24)) * 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (isEvilSmirk) {
    ctx.beginPath();
    ctx.moveTo(-7, headY + 12);
    ctx.quadraticCurveTo(2, headY + 16, 10, headY + 8);
    ctx.stroke();
  } else if (isPuppy) {
    ctx.beginPath();
    ctx.arc(0, headY + 14, 5, Math.PI + 0.3, -0.3);
    ctx.stroke();
  } else if (char.expression === 'happy') {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, headY + 10, 8.5, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (char.expression === 'angry' || persona === 'chadabaz') {
    ctx.beginPath();
    ctx.moveTo(-8, headY + 14);
    ctx.lineTo(8, headY + 11);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, headY + 10, 6, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }

  // Dizzy Spinning 4-Point Stars & Little Birds (💫🐦) over Chadabaz's head!
  if (isDizzy) {
    ctx.save();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.ellipse(0, headY - 29, 32, 8.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    for (let s = 0; s < 5; s++) {
      const ang = t * 6.2 + (s * Math.PI * 2) / 5;
      const sx = Math.cos(ang) * 32;
      const sy = headY - 29 + Math.sin(ang) * 8.5;
      ctx.save();
      ctx.translate(sx, sy);
      if (s % 2 === 0) {
        ctx.rotate(t * 5 + s);
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#1A0F0A';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let p = 0; p < 8; p++) {
          const r = p % 2 === 0 ? 7.5 : 2.8;
          const a = (p * Math.PI) / 4;
          if (p === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        const wingFlap = Math.sin(t * 24 + s) * 4.2;
        ctx.fillStyle = '#38BDF8';
        ctx.strokeStyle = '#1A0F0A';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.8, 3.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Little orange beak
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.moveTo(5, -1);
        ctx.lineTo(9, 0.5);
        ctx.lineTo(5, 2);
        ctx.closePath();
        ctx.fill();
        // Flapping wings
        ctx.beginPath();
        ctx.moveTo(-2, -1);
        ctx.lineTo(-6.5, -5.5 + wingFlap);
        ctx.moveTo(2, -1);
        ctx.lineTo(6.5, -5.5 + wingFlap);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawBigPoliceOfficer(
  ctx: CanvasRenderingContext2D,
  officer: PoliceOfficerEntity,
  groundY: number,
  scale: number,
  t: number
) {
  const bob = Math.abs(Math.sin(officer.walkPhase)) * 5;
  ctx.save();
  ctx.translate(officer.x, groundY - bob);
  ctx.scale(scale, scale);

  // Red/Blue Siren Aura
  const flashBlue = Math.sin(t * 18) > 0;
  const aura = ctx.createRadialGradient(0, -65, 8, 0, -65, 72);
  aura.addColorStop(0, flashBlue ? 'rgba(59, 130, 246, 0.45)' : 'rgba(239, 68, 68, 0.45)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -65, 72, 0, Math.PI * 2);
  ctx.fill();

  // Khaki Uniform
  ctx.fillStyle = '#3F6212';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.6;
  drawRoundedRect(ctx, -23, -62, 46, 62, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#451A03';
  ctx.fillRect(-22, -26, 44, 6);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(-4, -27, 8, 8);

  // Handcuffs held out
  ctx.strokeStyle = '#C67D4B';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(22, -48);
  ctx.lineTo(36, -34);
  ctx.stroke();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(42, -34, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(51, -30, 6, 0, Math.PI * 2);
  ctx.stroke();

  // Head & Cap
  ctx.fillStyle = '#C67D4B';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, -82, 19.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1E3A8A';
  drawRoundedRect(ctx, -20, -106, 40, 14, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(0, -99, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1A0F0A';
  ctx.beginPath();
  ctx.arc(-6, -81, 2.4, 0, Math.PI * 2);
  ctx.arc(6, -81, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-7, -74, 14, 3);

  if (officer.shoutVisible && officer.shoutTimer > 0) {
    const policeLine = 'অ্যাই চান্দাবাজ! হাত উপরে তোল—চল থানায় চল হিরো!';
    ctx.font = '700 10.5px "Hind Siliguri", sans-serif';
    const pLines = wrapTextLines(ctx, policeLine, 176);
    const pLineH = 14;
    const pbW = 192;
    const pbH = Math.max(30, pLines.length * pLineH + 12);
    const pbY = -114 - pbH;

    ctx.fillStyle = '#1A0F0A';
    drawRoundedRect(ctx, -pbW / 2 + 2, pbY + 2, pbW, pbH, 9);
    ctx.fill();
    ctx.fillStyle = '#EFF6FF';
    ctx.strokeStyle = '#1D4ED8';
    ctx.lineWidth = 2.4;
    drawRoundedRect(ctx, -pbW / 2, pbY, pbW, pbH, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1E3A8A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const pStartY = pbY + pbH / 2 - ((pLines.length - 1) * pLineH) / 2;
    pLines.forEach((l, i) => {
      ctx.fillText(l, 0, pStartY + i * pLineH);
    });
  }
  ctx.restore();
}

function drawTopComicBubble(
  ctx: CanvasRenderingContext2D,
  char: ActiveCharacter,
  width: number,
  topY: number,
  isCompact: boolean,
  t: number
): SceneRenderResult {
  ctx.save();
  const isNervousOrSweating =
    char.expression === 'crying' ||
    char.expression === 'sweating' ||
    char.expression === 'nervous' ||
    char.expression === 'puppy_eyes' ||
    char.expression === 'angry';
  const isChadabazThreat = char.encounter.category === 'chadabaz' && char.expression !== 'dizzy';
  const isDanger = char.encounter.category === 'chadabaz' || isNervousOrSweating;

  const jitterX = isNervousOrSweating
    ? Math.sin(t * 28) * 1.4
    : isChadabazThreat
    ? Math.sin(t * 34) * 1.8
    : 0;
  const bounce =
    char.talkingTimer > 0
      ? Math.abs(Math.sin(t * (isChadabazThreat ? 20 : 14))) * 3.5
      : Math.sin(t * 2.5) * 1.2;
  const bw = Math.min(width - 20, 448);
  const bx = (width - bw) / 2 + jitterX;
  const by = topY - bounce;

  const fontSize = isCompact ? 14 : 15.5;
  ctx.font = `700 ${fontSize}px "Hind Siliguri", sans-serif`;
  const lines = wrapTextLines(ctx, char.speechBn, bw - 30);
  const lineH = isCompact ? 19 : 21;
  const headerH = 26;
  const bh = headerH + lines.length * lineH + 18;

  // Hard Comic Offset Shadow
  ctx.fillStyle = '#1A0F0A';
  drawRoundedRect(ctx, bx + 5, by + 5, bw, bh, 18);
  ctx.fill();

  ctx.fillStyle = isDanger ? '#FEF2F2' : char.expression === 'happy' ? '#ECFDF5' : '#FFFDF7';
  ctx.strokeStyle = isDanger ? '#DC2626' : char.expression === 'happy' ? '#059669' : '#1A0F0A';
  ctx.lineWidth = isChadabazThreat ? 4 : 3.2;
  drawRoundedRect(ctx, bx, by, bw, bh, 18);
  ctx.fill();
  ctx.stroke();

  // Tail pointing down to character
  const tailX = Math.max(bx + 36, Math.min(bx + bw - 36, char.x));
  ctx.fillStyle = isDanger ? '#FEF2F2' : '#FFFDF7';
  ctx.beginPath();
  ctx.moveTo(tailX - 11, by + bh - 1);
  ctx.lineTo(tailX, by + bh + 13);
  ctx.lineTo(tailX + 11, by + bh - 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Character Name & Role Subheader
  ctx.fillStyle = isDanger ? '#DC2626' : '#B45309';
  ctx.font = `700 ${isCompact ? 11.5 : 12.5}px "Hind Siliguri", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(
    `${char.encounter.nameBn} · ${char.encounter.roleLabelBn}`,
    bx + 16,
    by + 10,
    bw - 135
  );

  // "আবার শুনুন (Replay Voice)" Badge Button on top-right of speech bubble
  const rW = isCompact ? 96 : 108;
  const rH = 22;
  const rX = bx + bw - rW - 10;
  const rY = by + 7;
  ctx.fillStyle = '#FEF08A';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.8;
  drawRoundedRect(ctx, rX, rY, rW, rH, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1F1915';
  ctx.font = `700 ${isCompact ? 10.5 : 11.5}px "Hind Siliguri", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🔊 আবার শুনুন', rX + rW / 2, rY + rH / 2 + 0.5, rW - 8);

  // Large Bengali Speech Dialogue
  ctx.fillStyle = isDanger ? '#7F1D1D' : '#1F1915';
  ctx.font = `700 ${fontSize}px "Hind Siliguri", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  lines.forEach((line, idx) => {
    ctx.fillText(line, bx + bw / 2, by + 34 + idx * lineH, bw - 26);
  });

  ctx.restore();
  return {
    bubbleRect: { x: bx, y: by, w: bw, h: bh },
    replayBtnRect: { x: rX, y: rY, w: rW, h: rH },
  };
}

function drawMamaShoutBanner(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  counterTopY: number,
  bottomReservePx: number,
  text: string,
  mamaMood: MamaMood,
  isCompact: boolean,
  t: number
): number {
  const isAngry = mamaMood === 'angry';
  ctx.save();
  const bw = Math.min(width - 20, 448);
  const fullText = `মামা: "${text}"`;
  ctx.font = `700 ${isCompact ? 12.5 : 13.5}px "Hind Siliguri", sans-serif`;
  const lines = wrapTextLines(ctx, fullText, bw - 64);
  const lineH = isCompact ? 16.5 : 18;
  const bh = Math.max(52, lines.length * lineH + 18);
  const bx = (width - bw) / 2;
  const bounce = Math.sin(t * (isAngry ? 12 : 6)) * 1.8;
  const preferredY = counterTopY + 44;
  const maxSafeY = Math.max(counterTopY + 8, height - bottomReservePx - bh - 6);
  const by = Math.min(preferredY, maxSafeY) + bounce;

  ctx.fillStyle = '#1A0F0A';
  drawRoundedRect(ctx, bx + 4, by + 4, bw, bh, 14);
  ctx.fill();

  ctx.fillStyle = isAngry ? '#B91C1C' : '#065F46';
  ctx.strokeStyle = isAngry ? '#FACC15' : '#6EE7B7';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, bx, by, bw, bh, 14);
  ctx.fill();
  ctx.stroke();

  const faceX = bx + 26;
  const faceY = by + bh / 2;
  // Mama's dynamic face: fiery red when shouting angrily, warm cheerful tone when happy!
  ctx.fillStyle = isAngry ? '#EF4444' : '#D99364';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(faceX, faceY, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#1A0F0A';
  ctx.fillStyle = '#1A0F0A';
  if (isAngry) {
    // Furrowed angry eyebrows + open shouting mouth
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(faceX - 8, faceY - 6);
    ctx.lineTo(faceX - 2, faceY - 3);
    ctx.moveTo(faceX + 8, faceY - 6);
    ctx.lineTo(faceX + 2, faceY - 3);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(faceX - 4.5, faceY - 1, 2, 0, Math.PI * 2);
    ctx.arc(faceX + 4.5, faceY - 1, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7F1D1D';
    ctx.beginPath();
    ctx.ellipse(faceX, faceY + 7, 5.5, 3 + Math.abs(Math.sin(t * 22)) * 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Cheerful smiling eyes & warm big smile!
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(faceX - 4.5, faceY - 1, 3, Math.PI + 0.3, -0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(faceX + 4.5, faceY - 1, 3, Math.PI + 0.3, -0.3);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(faceX, faceY + 4, 6, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = isAngry ? '#FEF08A' : '#ECFDF5';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = by + bh / 2 - ((lines.length - 1) * lineH) / 2;
  lines.forEach((line, idx) => {
    ctx.fillText(line, bx + 20 + (bw - 24) / 2, startY + idx * lineH, bw - 62);
  });
  ctx.restore();
  return by + bh;
}

function drawMoralBanner(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  _counterTopY: number,
  bottomReservePx: number,
  desiredTopY: number,
  text: string,
  isCompact: boolean
) {
  ctx.save();
  const bw = Math.min(width - 24, 440);
  ctx.font = `700 ${isCompact ? 11.5 : 12.5}px "Hind Siliguri", sans-serif`;
  const lines = wrapTextLines(ctx, `শিক্ষা: ${text}`, bw - 22).slice(0, 2);
  const lineH = isCompact ? 15 : 16.5;
  const bh = lines.length * lineH + 14;
  // Skip drawing if Mama's reaction banner already occupies the counter above thumb buttons
  if (desiredTopY + bh > height - bottomReservePx - 4) {
    ctx.restore();
    return;
  }
  const bx = (width - bw) / 2;
  const by = desiredTopY;

  ctx.fillStyle = '#065F46';
  ctx.strokeStyle = '#6EE7B7';
  ctx.lineWidth = 2.4;
  drawRoundedRect(ctx, bx, by, bw, bh, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ECFDF5';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = by + bh / 2 - ((lines.length - 1) * lineH) / 2;
  lines.forEach((line, idx) => {
    ctx.fillText(line, bx + bw / 2, startY + idx * lineH, bw - 18);
  });
  ctx.restore();
}

function drawSlapEffect(ctx: CanvasRenderingContext2D, slap: SlapEffect) {
  const p = slap.progress;
  ctx.save();

  const startOffset = -190 * slap.direction;
  const endOffset = 70 * slap.direction;
  const handOffset =
    p < 0.35
      ? startOffset + (0 - startOffset) * (p / 0.35)
      : endOffset * ((p - 0.35) / 0.65);

  const hx = slap.targetX + handOffset;
  const hy = slap.targetY - Math.sin(p * Math.PI) * 16;
  ctx.globalAlpha = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1;

  if (p >= 0.22) {
    const burstScale = Math.min(1.45, 0.65 + (p - 0.22) * 2.1);
    ctx.save();
    ctx.translate(slap.targetX, slap.targetY);
    ctx.scale(burstScale, burstScale);

    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    const spikes = 10;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? 58 : 26;
      const ang = (i * Math.PI) / spikes;
      if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
      else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 24px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#1A0F0A';
    ctx.strokeText('ঠাস!', 0, -6);
    ctx.fillStyle = '#DC2626';
    ctx.fillText('ঠাস!', 0, -6);

    ctx.font = '700 11.5px "Fredoka", sans-serif';
    ctx.strokeText('(THWACK!)', 0, 16);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('(THWACK!)', 0, 16);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(hx, hy);
  ctx.scale(slap.direction * 1.25, 1.25);
  ctx.rotate(p * 0.4 - 0.2);

  ctx.fillStyle = '#E09A6B';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 3.2;
  drawRoundedRect(ctx, -24, -18, 38, 36, 10);
  ctx.fill();
  ctx.stroke();

  for (let f = 0; f < 4; f++) {
    drawRoundedRect(ctx, 10, -17 + f * 9, 22, 8, 4);
    ctx.fill();
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(-4, -18);
  ctx.rotate(-0.6);
  drawRoundedRect(ctx, -5, -16, 10, 18, 5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  ctx.restore();
}

function drawJuiceParticles(
  ctx: CanvasRenderingContext2D,
  particles: JuiceParticle[],
  t: number
) {
  for (const p of particles) {
    const progress = 1 - p.life / p.maxLife;
    const alpha = p.life < p.maxLife * 0.35 ? Math.max(0, p.life / (p.maxLife * 0.35)) : 1;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);

    if (p.kind === 'heart') {
      const pop = progress < 0.2 ? 0.5 + (progress / 0.2) * 0.65 : 1.15 - progress * 0.2;
      const s = p.size * pop;
      ctx.scale(s, s);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#1A0F0A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.bezierCurveTo(-11, -3, -10, -13, 0, -6);
      ctx.bezierCurveTo(10, -13, 11, -3, 0, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.kind === 'golden_steam') {
      const s = p.size * (0.7 + progress * 0.7);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(-s * 0.9, s * 0.2, s * 0.9, -s * 0.4, 0, -s);
      ctx.stroke();
      // Subtle golden sparkle dot
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(s * 0.4, -s * 0.6, 2.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'sweat_drop') {
      const s = p.size;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.1);
      ctx.quadraticCurveTo(s * 0.85, s * 0.2, 0, s * 0.9);
      ctx.quadraticCurveTo(-s * 0.85, s * 0.2, 0, -s * 1.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.arc(-s * 0.2, s * 0.15, s * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'dust_cloud') {
      const s = p.size * (0.75 + progress * 0.85);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.55, 0, Math.PI * 2);
      ctx.arc(-s * 0.45, s * 0.15, s * 0.4, 0, Math.PI * 2);
      ctx.arc(s * 0.45, s * 0.1, s * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (p.kind === 'firework_coin') {
      const spinScaleX = 0.35 + Math.abs(Math.cos(t * 14 + p.x * 0.05)) * 0.65;
      ctx.scale(spinScaleX, 1);
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#1A0F0A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#92400E';
      ctx.font = `bold ${Math.round(p.size * 1.05)}px "Hind Siliguri", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('৳', 0, 1);
    } else if (p.kind === 'spark_star') {
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#1A0F0A';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? p.size : p.size * 0.4;
        const ang = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
        else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }
}
