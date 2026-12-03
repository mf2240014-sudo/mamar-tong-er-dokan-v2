import {
  ActiveCharacter,
  FloatingText,
  FlyingCoin,
  JuiceParticle,
  MamaMood,
  Particle,
  PoliceOfficerEntity,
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
  timerLeftSec?: number;
  timerMaxSec?: number;
  isTimerActive?: boolean;
  isRushHour?: boolean;
  isTwistEscape?: boolean;
  twistTimeLeft?: number;
  twistTimeMax?: number;
}

export interface SceneRenderResult {
  bubbleRect: BubbleHitRect | null;
  replayBtnRect: BubbleHitRect | null;
}

const BN_FONT_STACK = '"Hind Siliguri", "Noto Sans Bengali", sans-serif';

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
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = '';

    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth) {
        if (current) {
          lines.push(current);
          current = '';
        }
        if (ctx.measureText(w).width > maxWidth) {
          let chunk = '';
          for (const ch of w) {
            if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
              lines.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          current = chunk;
        } else {
          current = w;
        }
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }

  return lines.length > 0 ? lines : [text];
}

export interface PortraitSceneMetrics {
  isCompact: boolean;
  roadY: number;
  sidewalkY: number;
  counterTopY: number;
  frontLipY: number;
  roofTopY: number;
  roofBottomY: number;
  charScale: number;
  faceY: number;
  bottomReservePx: number;
}

export function getPortraitSceneMetrics(width: number, height: number): PortraitSceneMetrics {
  const isCompact = width < 430;
  const bottomReservePx = Math.max(164, Math.round(height * 0.36));
  const roadY = Math.round(height * 0.27);
  const sidewalkY = Math.round(height * 0.39);
  const roofTopY = 50;
  const roofBottomY = 82;
  const tableDepth = isCompact ? 56 : 62;
  const counterTopY = Math.max(
    Math.round(height * 0.51),
    Math.min(Math.round(height * 0.54), height - 246)
  );
  const frontLipY = counterTopY + tableDepth;
  const bubbleZoneReserve = height < 700 ? 148 : 166;
  const maxByHeight = Math.max(1.18, (counterTopY - (roofBottomY + bubbleZoneReserve)) / 115);
  const maxByWidth = Math.max(1.22, width / 230);
  const charScale = Math.min(1.95, Math.max(1.18, Math.min(maxByHeight, maxByWidth)));
  const faceY = counterTopY + 10 - 82 * charScale;
  return {
    isCompact,
    roadY,
    sidewalkY,
    counterTopY,
    frontLipY,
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
  const {
    isCompact,
    roadY,
    sidewalkY,
    counterTopY,
    frontLipY,
    roofTopY,
    roofBottomY,
    charScale,
    bottomReservePx,
  } = metrics;
  let result: SceneRenderResult = { bubbleRect: null, replayBtnRect: null };

  const stallW = Math.min(468, width - 12);
  const stallLeft = (width - stallW) / 2;
  const stallRight = stallLeft + stallW;

  ctx.save();
  if (state.screenShakeTimer > 0) {
    const amp = state.screenShakeTimer * 26;
    ctx.translate(Math.sin(t * 76) * amp, Math.cos(t * 62) * amp * 0.7);
  }

  // 1-3. Dhaka Mohammadpur Night Alley Background (Tall Apartments, Windows, Balconies, Utility Poles, Wires, Warm Street Lights)
  drawMohammadpurAlleyBackground(ctx, width, height, roadY, sidewalkY, t);

  // 4. Passing Colorful Dhaka Rickshaws & CNGs
  state.traffic.forEach((v) => drawTrafficVehicle(ctx, v));

  // 5. Sidewalk & Wooden Stall Frame + Warm Ambient Tea-Stall Glow
  ctx.fillStyle = '#3E3342';
  ctx.fillRect(0, sidewalkY, width, counterTopY - sidewalkY + 14);
  ctx.fillStyle = '#6B5E6E';
  ctx.fillRect(0, sidewalkY, width, 5);
  ctx.fillStyle = 'rgba(251, 191, 36, 0.10)';
  ctx.fillRect(0, sidewalkY + 5, width, 10);

  // Wooden Stall Side Posts
  ctx.fillStyle = '#5C2D14';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.5;
  ctx.fillRect(stallLeft + 8, roofBottomY - 6, 14, counterTopY - roofBottomY + 12);
  ctx.strokeRect(stallLeft + 8, roofBottomY - 6, 14, counterTopY - roofBottomY + 12);
  ctx.fillRect(stallRight - 22, roofBottomY - 6, 14, counterTopY - roofBottomY + 12);
  ctx.strokeRect(stallRight - 22, roofBottomY - 6, 14, counterTopY - roofBottomY + 12);

  // Warm tungsten hanging bulb glow inside the stall
  const warmGlow = ctx.createRadialGradient(
    width / 2,
    roofBottomY + 58,
    24,
    width / 2,
    counterTopY - 24,
    stallW * 0.56
  );
  warmGlow.addColorStop(0, 'rgba(251, 191, 36, 0.24)');
  warmGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = warmGlow;
  ctx.fillRect(stallLeft, roofBottomY, stallW, counterTopY - roofBottomY);

  // 5b. Wooden Rack Directly Below Signboard: Biscuit Jars, Bread Loaves, Chanachur Jars, Hanging Chips & Ripe Yellow Bananas
  drawStallUpperRack(ctx, stallLeft, stallRight, roofBottomY, isCompact, t);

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

  // 8. Rich Wooden Stall Counter + Glass Tea Cups, Sugar/Condensed Milk, Biscuit & Chanachur Jars, Center Serving Tray
  drawCleanCounter(
    ctx,
    width,
    height,
    counterTopY,
    isCompact,
    t,
    state.character?.showFoodProp ?? null
  );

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

  // 10. Giant Comic Speech Bubble Placed Cleanly Below the Wooden Rack
  if (
    state.character &&
    state.character.bubbleVisible &&
    (state.character.phase === 'walking_in' ||
      state.character.phase === 'interacting' ||
      state.character.phase === 'reacting' ||
      state.character.phase === 'twist_escape')
  ) {
    const bubbleTopOffset = height < 700 ? 33 : 42;
    result = drawTopComicBubble(
      ctx,
      state.character,
      width,
      roofBottomY + bubbleTopOffset,
      isCompact,
      t
    );
  }

  // 10b. Character Overhead Timer Bar (Directly above customer/leader's head, clear of bubble)
  if (
    state.character &&
    (state.isTwistEscape ||
      (state.isTimerActive && state.character.phase === 'interacting'))
  ) {
    const isTwist = Boolean(state.isTwistEscape);
    const maxSec = isTwist ? state.twistTimeMax ?? 2.0 : state.timerMaxSec ?? 6.0;
    const leftSec = isTwist ? state.twistTimeLeft ?? 0 : state.timerLeftSec ?? maxSec;
    const bubbleBottomY = result.bubbleRect
      ? result.bubbleRect.y + result.bubbleRect.h + 4
      : roofBottomY + 46;
    drawCharacterOverheadTimer(
      ctx,
      state.character,
      width,
      counterTopY + 10,
      charScale,
      bubbleBottomY,
      leftSec,
      maxSec,
      isTwist,
      t
    );
  }

  // 10c. Prominent "RUSH HOUR!" Canvas Badge when score >= 1,000
  if (state.isRushHour) {
    drawRushHourBanner(ctx, width, roofTopY, isCompact, t);
  }

  // 11. Dynamic Mama Reaction Bubble (Centered cleanly inside the wooden counter apron when buttons are hidden)
  let mamaBottomY = frontLipY + 18;
  if (state.mamaShoutText) {
    mamaBottomY = drawMamaShoutBanner(
      ctx,
      width,
      height,
      frontLipY,
      state.mamaShoutText,
      state.mamaMood,
      isCompact,
      t
    );
  }

  // 12. Moral Tip Banner (Shown inside apron below Mama shout, or cleanly above apron when buttons are active)
  if (state.moralToastText) {
    drawMoralBanner(
      ctx,
      width,
      height,
      counterTopY,
      frontLipY,
      bottomReservePx,
      state.mamaShoutText ? mamaBottomY + 8 : frontLipY + 10,
      Boolean(state.isTimerActive && !state.mamaShoutText),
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
    ctx.font = `bold 16px ${BN_FONT_STACK}`;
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
    ctx.font = `700 ${isCompact ? 18 : 22}px ${BN_FONT_STACK}`;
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

function drawMohammadpurAlleyBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  roadY: number,
  sidewalkY: number,
  t: number
) {
  // 1. Evening / Night Dhaka Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, roadY + 28);
  skyGrad.addColorStop(0, '#130D28');
  skyGrad.addColorStop(0.55, '#351D4A');
  skyGrad.addColorStop(1, '#8C3F3E');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-24, -24, width + 48, height + 48);

  // Twinkling Stars
  ctx.fillStyle = '#FEF3C7';
  for (let i = 0; i < 24; i++) {
    const sx = (i * 193 + 37) % Math.max(100, width);
    const sy = (i * 71 + 18) % Math.max(60, roadY * 0.56);
    ctx.globalAlpha = 0.3 + 0.55 * Math.abs(Math.sin(t * 1.4 + i));
    ctx.beginPath();
    ctx.arc(sx, sy, (i % 2) + 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Crescent Moon with Soft Warm Halo
  const moonX = width * 0.86;
  const moonY = Math.max(54, roadY * 0.3);
  const moonHalo = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, 36);
  moonHalo.addColorStop(0, 'rgba(253, 230, 138, 0.35)');
  moonHalo.addColorStop(1, 'rgba(253, 230, 138, 0)');
  ctx.fillStyle = moonHalo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 36, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FDE68A';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#24153A';
  ctx.beginPath();
  ctx.arc(moonX + 5.5, moonY - 3.5, 12.5, 0, Math.PI * 2);
  ctx.fill();

  // 2. Distant Skyline Silhouettes (Deep Background Multi-Story Apartments)
  const bgStep = 76;
  const bgCount = Math.ceil(width / bgStep) + 1;
  for (let i = 0; i < bgCount; i++) {
    const bx = i * bgStep - 12;
    const bh = 115 + ((i * 53) % 72);
    const by = roadY - bh;
    ctx.fillStyle = i % 2 === 0 ? '#1C1433' : '#23193D';
    ctx.fillRect(bx, by, bgStep + 4, bh + 8);

    // Rooftop mobile mast / water tank silhouette
    if (i % 2 === 0) {
      ctx.fillStyle = '#150E26';
      ctx.fillRect(bx + 18, by - 11, 14, 11);
      ctx.strokeStyle = '#31234F';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(bx + 54, by);
      ctx.lineTo(bx + 54, by - 18);
      ctx.stroke();
      ctx.fillStyle = Math.sin(t * 3 + i) > 0 ? '#EF4444' : '#7F1D1D';
      ctx.beginPath();
      ctx.arc(bx + 54, by - 19, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. Foreground Dhaka Mohammadpur Alley Buildings (Tall Flats, Balconies, Lit Windows & Grilles)
  const buildingWidths = [88, 96, 84, 98, 90, 92];
  const buildingPalettes = ['#34213E', '#2A1D3D', '#3B253A', '#2E2142', '#37243D'];
  let curX = -10;
  let bIdx = 0;
  while (curX < width + 10) {
    const bw = buildingWidths[bIdx % buildingWidths.length];
    const bh = 104 + ((bIdx * 43 + 19) % 68);
    const by = roadY - bh;
    const bodyCol = buildingPalettes[bIdx % buildingPalettes.length];

    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = '#140C24';
    ctx.lineWidth = 1.6;
    ctx.fillRect(curX, by, bw, bh + 10);
    ctx.strokeRect(curX, by, bw, bh + 10);

    // Concrete rooftop parapet & Dhaka blue/black rooftop water tank
    ctx.fillStyle = '#4A3356';
    ctx.fillRect(curX - 2, by - 4, bw + 4, 6);
    if (bIdx % 2 === 1) {
      // Blue rooftop water tank on small pillars
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(curX + 16, by - 10, 3, 6);
      ctx.fillRect(curX + 27, by - 10, 3, 6);
      ctx.fillStyle = '#0284C7';
      drawRoundedRect(ctx, curX + 13, by - 22, 20, 13, 3);
      ctx.fill();
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else {
      // TV / Dish antenna silhouette
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(curX + bw - 22, by - 4);
      ctx.lineTo(curX + bw - 22, by - 16);
      ctx.moveTo(curX + bw - 28, by - 14);
      ctx.lineTo(curX + bw - 16, by - 18);
      ctx.stroke();
    }

    // Multi-floor lit windows & grilled balconies
    let floorIdx = 0;
    for (let wy = by + 12; wy < roadY - 26; wy += 24) {
      // Balcony slab & iron grille bars on alternate floors
      if ((floorIdx + bIdx) % 2 === 1) {
        ctx.fillStyle = '#201531';
        ctx.fillRect(curX + 8, wy + 12, bw - 16, 4);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
        ctx.fillRect(curX + 10, wy + 2, bw - 20, 10);
        ctx.strokeStyle = '#160E24';
        ctx.lineWidth = 1.1;
        for (let gx = curX + 12; gx <= curX + bw - 12; gx += 7) {
          ctx.beginPath();
          ctx.moveTo(gx, wy + 3);
          ctx.lineTo(gx, wy + 12);
          ctx.stroke();
        }
      }

      for (let wx = curX + 10; wx < curX + bw - 18; wx += 22) {
        const hash = (wx * 7 + wy * 3 + bIdx * 11) % 10;
        if (hash < 6) {
          // Warm lit apartment window
          ctx.fillStyle = hash % 2 === 0 ? '#FBBF24' : '#FDE68A';
          ctx.globalAlpha = 0.72;
          ctx.fillRect(wx, wy, 12, 11);
          ctx.globalAlpha = 1;
          // Window grille crossbars
          ctx.strokeStyle = '#1E1433';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(wx, wy, 12, 11);
          ctx.beginPath();
          ctx.moveTo(wx + 6, wy);
          ctx.lineTo(wx + 6, wy + 11);
          ctx.moveTo(wx, wy + 5.5);
          ctx.lineTo(wx + 12, wy + 5.5);
          ctx.stroke();
        } else if (hash === 7) {
          // Cool fluorescent room glow
          ctx.fillStyle = 'rgba(125, 211, 252, 0.45)';
          ctx.fillRect(wx, wy, 12, 11);
          ctx.strokeStyle = '#1E1433';
          ctx.lineWidth = 1.1;
          ctx.strokeRect(wx, wy, 12, 11);
        } else {
          // Dark unlit window
          ctx.fillStyle = '#160F26';
          ctx.fillRect(wx, wy, 12, 11);
        }
      }
      floorIdx++;
    }

    // Ground-floor alley shop shutters / doorways
    ctx.fillStyle = '#1D1829';
    ctx.fillRect(curX + 8, roadY - 20, bw - 16, 20);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    for (let sy = roadY - 16; sy < roadY; sy += 4) {
      ctx.beginPath();
      ctx.moveTo(curX + 9, sy);
      ctx.lineTo(curX + bw - 9, sy);
      ctx.stroke();
    }

    curX += bw - 2;
    bIdx++;
  }

  // 4. Electric Utility Poles (বৈদ্যুতিক খুঁটি) & Tangled Overhead Wires (তার)
  const poleXs = [width * 0.11, width * 0.56, width * 0.91];
  const poleTops = poleXs.map((_, idx) => roadY - (idx === 1 ? 142 : 130));

  // Overhead drooping wires connecting across poles & to edge buildings
  ctx.save();
  ctx.strokeStyle = '#0F0A1A';
  for (let s = 0; s < 3; s++) {
    const wireOffY = s * 7;
    ctx.lineWidth = s === 0 ? 1.8 : 1.3;
    // Left offscreen to pole 0
    ctx.beginPath();
    ctx.moveTo(-10, poleTops[0] + 10 + wireOffY);
    ctx.quadraticCurveTo(poleXs[0] * 0.45, poleTops[0] + 24 + wireOffY * 1.4, poleXs[0], poleTops[0] + 6 + wireOffY);
    ctx.stroke();

    // Pole 0 to Pole 1
    ctx.beginPath();
    ctx.moveTo(poleXs[0], poleTops[0] + 6 + wireOffY);
    ctx.quadraticCurveTo(
      (poleXs[0] + poleXs[1]) * 0.5,
      Math.max(poleTops[0], poleTops[1]) + 26 + wireOffY * 1.3,
      poleXs[1],
      poleTops[1] + 6 + wireOffY
    );
    ctx.stroke();

    // Pole 1 to Pole 2
    ctx.beginPath();
    ctx.moveTo(poleXs[1], poleTops[1] + 6 + wireOffY);
    ctx.quadraticCurveTo(
      (poleXs[1] + poleXs[2]) * 0.5,
      Math.max(poleTops[1], poleTops[2]) + 24 + wireOffY * 1.2,
      poleXs[2],
      poleTops[2] + 6 + wireOffY
    );
    ctx.stroke();

    // Pole 2 to right offscreen
    ctx.beginPath();
    ctx.moveTo(poleXs[2], poleTops[2] + 6 + wireOffY);
    ctx.quadraticCurveTo(poleXs[2] + 30, poleTops[2] + 18 + wireOffY, width + 12, poleTops[2] + 8 + wireOffY);
    ctx.stroke();
  }
  ctx.restore();

  // Draw utility poles + crossarms + transformer + tangled Dhaka cable loops
  poleXs.forEach((px, idx) => {
    const pTop = poleTops[idx];
    // Concrete/steel pole shaft
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.6;
    ctx.fillRect(px - 3.5, pTop, 7, roadY - pTop + 6);
    ctx.strokeRect(px - 3.5, pTop, 7, roadY - pTop + 6);

    // Steel crossarms & white ceramic insulators
    [pTop + 5, pTop + 16].forEach((armY) => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(px - 15, armY, 30, 3.5);
      [-12, 0, 12].forEach((ix) => {
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(px + ix - 1.5, armY - 3, 3, 3.5);
      });
    });

    // Classic Dhaka tangled black cable loop beside pole
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(px + 6, pTop + 28, 6.5, 0, Math.PI * 2);
    ctx.stroke();

    // Cylindrical pole transformer on middle pole
    if (idx === 1) {
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, px - 10, pTop + 34, 20, 22, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(px - 4, pTop + 42, 8, 5);
    }
  });

  // 5. Asphalt Alley Road & Warm Glowing Street Lights (Warm Street Lights)
  const roadGrad = ctx.createLinearGradient(0, roadY, 0, sidewalkY);
  roadGrad.addColorStop(0, '#272434');
  roadGrad.addColorStop(1, '#1C1927');
  ctx.fillStyle = roadGrad;
  ctx.fillRect(0, roadY, width, sidewalkY - roadY + 12);

  ctx.strokeStyle = 'rgba(253, 224, 71, 0.36)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([22, 18]);
  ctx.beginPath();
  ctx.moveTo(0, roadY + (sidewalkY - roadY) * 0.52);
  ctx.lineTo(width, roadY + (sidewalkY - roadY) * 0.52);
  ctx.stroke();
  ctx.setLineDash([]);

  // Warm Street Lights casting amber cones & road puddles
  [width * 0.14, width * 0.51, width * 0.87].forEach((lx, idx) => {
    const postTop = roadY - 78;
    const bulbX = lx + (idx === 2 ? -14 : 15);
    const bulbY = postTop + 6;

    // Curved gooseneck lamp post
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx, roadY + 4);
    ctx.lineTo(lx, postTop + 6);
    ctx.quadraticCurveTo(lx, postTop, bulbX, bulbY);
    ctx.stroke();

    // Soft downward volumetric warm light cone onto alley & road
    const coneGrad = ctx.createLinearGradient(bulbX, bulbY, bulbX, sidewalkY);
    coneGrad.addColorStop(0, 'rgba(253, 224, 71, 0.24)');
    coneGrad.addColorStop(0.65, 'rgba(251, 146, 60, 0.10)');
    coneGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(bulbX - 6, bulbY + 2);
    ctx.lineTo(bulbX + 6, bulbY + 2);
    ctx.lineTo(bulbX + 54, sidewalkY);
    ctx.lineTo(bulbX - 54, sidewalkY);
    ctx.closePath();
    ctx.fill();

    // Warm sodium street light halo
    const glow = ctx.createRadialGradient(bulbX, bulbY, 2, bulbX, bulbY, 68);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    glow.addColorStop(0.35, 'rgba(251, 191, 36, 0.36)');
    glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bulbX, bulbY, 68, 0, Math.PI * 2);
    ctx.fill();

    // Lamp hood + glowing bulb
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.ellipse(bulbX, bulbY - 2, 7, 3, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#FEF9C3';
    ctx.beginPath();
    ctx.arc(bulbX, bulbY + 1, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Subtle warm light puddle on asphalt road
    ctx.fillStyle = 'rgba(251, 191, 36, 0.11)';
    ctx.beginPath();
    ctx.ellipse(bulbX, roadY + (sidewalkY - roadY) * 0.45, 36, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawShelfSnackJar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: 'biscuits' | 'chanachur' | 'cookies',
  lidColor: string
) {
  ctx.save();
  ctx.translate(x, y);

  // Clear jar body
  ctx.fillStyle = 'rgba(224, 242, 254, 0.46)';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.7;
  drawRoundedRect(ctx, -11, -22, 22, 22, 4.5);
  ctx.fill();
  ctx.stroke();

  // Clip interior contents
  ctx.save();
  drawRoundedRect(ctx, -9.5, -20, 19, 18.5, 3.5);
  ctx.clip();

  if (kind === 'biscuits') {
    const cols = ['#F472B6', '#FBBF24', '#92400E', '#FB7185', '#D97706'];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        ctx.fillStyle = cols[(r * 2 + c) % cols.length];
        ctx.strokeStyle = '#451A03';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(-4.2 + c * 8.4, -5 - r * 5.8, 4.4, 2.7, 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  } else if (kind === 'chanachur') {
    ctx.fillStyle = '#D97706';
    ctx.fillRect(-10, -16, 20, 16);
    const bits = [
      { x: -5, y: -12, c: '#FDE047' },
      { x: 3, y: -13, c: '#EF4444' },
      { x: -1, y: -8, c: '#FEF3C7' },
      { x: 5, y: -7, c: '#22C55E' },
      { x: -6, y: -4, c: '#EF4444' },
      { x: 2, y: -3, c: '#FDE047' },
    ];
    bits.forEach((b) => {
      ctx.fillStyle = b.c;
      ctx.fillRect(b.x - 1.8, b.y - 1.2, 3.6, 2.4);
    });
  } else {
    // Golden round cookies / toast biscuits
    for (let r = 0; r < 3; r++) {
      ctx.fillStyle = r % 2 === 0 ? '#F59E0B' : '#FDE047';
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 0.8;
      drawRoundedRect(ctx, -7, -6 - r * 5, 14, 3.8, 1.5);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();

  // Screw lid
  ctx.fillStyle = lidColor;
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.6;
  drawRoundedRect(ctx, -9.5, -26, 19, 4.5, 2);
  ctx.fill();
  ctx.stroke();

  // Glass shine
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-7, -18);
  ctx.lineTo(-7, -4);
  ctx.stroke();

  ctx.restore();
}

function drawShelfBreadLoaf(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);

  // Poly-pack clear sleeve
  ctx.fillStyle = 'rgba(248, 250, 252, 0.42)';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.6;
  drawRoundedRect(ctx, -15, -20, 30, 20, 5);
  ctx.fill();
  ctx.stroke();

  // Golden baked bread loaf dome inside
  ctx.fillStyle = '#FEF3C7';
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 1.2;
  drawRoundedRect(ctx, -12, -16, 24, 15, 4);
  ctx.fill();
  ctx.stroke();

  // Toasted brown top crust
  ctx.fillStyle = '#B45309';
  drawRoundedRect(ctx, -12, -17, 24, 5.5, 3.5);
  ctx.fill();

  // Sliced bread lines
  ctx.strokeStyle = 'rgba(146, 64, 14, 0.45)';
  ctx.lineWidth = 1;
  [-6, 0, 6].forEach((sx) => {
    ctx.beginPath();
    ctx.moveTo(sx, -13);
    ctx.lineTo(sx, -2);
    ctx.stroke();
  });

  // Classic red Dhaka bakery label band
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(-10, -10, 20, 5);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(-6, -8.5, 12, 2);

  // Poly bag twist tie on side
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(14, -12, 3, 4);

  ctx.restore();
}

function drawHangingChipsStrip(
  ctx: CanvasRenderingContext2D,
  x: number,
  topY: number,
  packetCount: number,
  t: number
) {
  ctx.save();
  ctx.translate(x, topY);
  ctx.rotate(Math.sin(t * 1.9 + x * 0.05) * 0.03);

  const colors = [
    { body: '#EF4444', band: '#FACC15' },
    { body: '#22C55E', band: '#FEF08A' },
    { body: '#0EA5E9', band: '#F97316' },
  ];

  // Vertical hanging plastic strip
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, packetCount * 19 + 4);
  ctx.stroke();

  for (let i = 0; i < packetCount; i++) {
    const py = 12 + i * 20;
    const pal = colors[i % colors.length];

    // Puffed chips packet
    ctx.fillStyle = pal.body;
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 1.6;
    drawRoundedRect(ctx, -10, py - 9, 20, 18, 3);
    ctx.fill();
    ctx.stroke();

    // Diagonal bright stripe + circular chip emblem
    ctx.fillStyle = pal.band;
    ctx.fillRect(-8.5, py - 2.5, 17, 5);
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath();
    ctx.arc(0, py, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Foil crimp highlights top & bottom
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-8, py - 7);
    ctx.lineTo(8, py - 7);
    ctx.stroke();
  }

  ctx.restore();
}

function drawHangingBananaBunch(
  ctx: CanvasRenderingContext2D,
  x: number,
  topY: number,
  t: number
) {
  ctx.save();
  ctx.translate(x, topY);
  ctx.rotate(Math.sin(t * 1.6) * 0.045);

  // Jute rope & green stalk crown
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(0, 7);
  ctx.stroke();

  ctx.fillStyle = '#65A30D';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, -8, 5, 16, 6, 3);
  ctx.fill();
  ctx.stroke();

  // Cluster of 5 plump ripe yellow bananas
  const bananas = [
    { dx: -8, rot: 0.34, len: 14, col: '#EAB308' },
    { dx: -4, rot: 0.18, len: 15.5, col: '#FACC15' },
    { dx: 0, rot: 0.04, len: 16, col: '#FDE047' },
    { dx: 4.5, rot: -0.1, len: 15.5, col: '#FACC15' },
    { dx: 8.5, rot: -0.24, len: 14, col: '#EAB308' },
  ];
  bananas.forEach((b) => {
    ctx.save();
    ctx.translate(b.dx, 10);
    ctx.rotate(b.rot);
    ctx.fillStyle = b.col;
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, b.len * 0.65, 4.1, b.len * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Dark ripe tip
    ctx.fillStyle = '#713F12';
    ctx.beginPath();
    ctx.arc(0, b.len * 1.32, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  ctx.restore();
}

function drawStallUpperRack(
  ctx: CanvasRenderingContext2D,
  stallLeft: number,
  stallRight: number,
  roofBottomY: number,
  isCompact: boolean,
  t: number
) {
  const stallW = stallRight - stallLeft;
  const plankY = roofBottomY + 34;

  // Back wooden support rail & angled brackets
  ctx.save();
  ctx.fillStyle = '#5C2D14';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.8;
  ctx.fillRect(stallLeft + 18, roofBottomY + 7, stallW - 36, 4.5);
  ctx.strokeRect(stallLeft + 18, roofBottomY + 7, stallW - 36, 4.5);

  // Main horizontal wooden display shelf plank directly under signboard
  const shelfGrad = ctx.createLinearGradient(0, plankY, 0, plankY + 8);
  shelfGrad.addColorStop(0, '#B45309');
  shelfGrad.addColorStop(0.55, '#8F481E');
  shelfGrad.addColorStop(1, '#5C2D14');
  ctx.fillStyle = shelfGrad;
  ctx.fillRect(stallLeft + 16, plankY, stallW - 32, 7.5);
  ctx.strokeRect(stallLeft + 16, plankY, stallW - 32, 7.5);

  // Wooden shelf support brackets
  [stallLeft + 34, stallLeft + stallW * 0.34, stallRight - stallW * 0.34, stallRight - 34].forEach(
    (bx) => {
      ctx.fillStyle = '#451A03';
      ctx.beginPath();
      ctx.moveTo(bx - 4, plankY + 7.5);
      ctx.lineTo(bx + 4, plankY + 7.5);
      ctx.lineTo(bx, plankY + 16);
      ctx.closePath();
      ctx.fill();
    }
  );
  ctx.restore();

  // Row of items arranged cleanly across the wooden rack:
  // 1. Hanging bunch of ripe yellow bananas on left post corner
  drawHangingBananaBunch(ctx, stallLeft + 31, roofBottomY + 11, t);

  // 2. Hanging chips strip on inner-left & right-wing
  const chipCount = isCompact ? 2 : 3;
  drawHangingChipsStrip(ctx, stallRight - 30, roofBottomY + 10, chipCount, t);
  if (!isCompact) {
    drawHangingChipsStrip(ctx, stallRight - 53, roofBottomY + 10, 2, t + 1.1);
  }

  // 3. Shelf jars (Colorful Biscuits, Chanachur, Cookies) & Bread Loaves sitting along plankY
  const shelfStart = stallLeft + 52;
  const shelfEnd = stallRight - (isCompact ? 50 : 72);
  const usableW = Math.max(160, shelfEnd - shelfStart);
  const slotPositions = isCompact
    ? [0.06, 0.21, 0.39, 0.56, 0.74, 0.91]
    : [0.05, 0.18, 0.34, 0.50, 0.66, 0.81, 0.94];

  slotPositions.forEach((ratio, idx) => {
    const sx = shelfStart + usableW * ratio;
    if (idx === 1 || idx === 5) {
      drawShelfBreadLoaf(ctx, sx, plankY);
    } else if (idx === 2 || idx === 4) {
      drawShelfSnackJar(ctx, sx, plankY, 'chanachur', '#16A34A');
    } else if (idx === 3) {
      drawShelfSnackJar(ctx, sx, plankY, 'cookies', '#0EA5E9');
    } else {
      drawShelfSnackJar(ctx, sx, plankY, 'biscuits', idx === 0 ? '#DC2626' : '#E11D48');
    }
  });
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
  ctx.font = `700 ${isCompact ? 12 : 14}px ${BN_FONT_STACK}`;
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

function drawCounterGlassTeaCup(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Contact shadow
  ctx.fillStyle = 'rgba(26, 15, 10, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 10, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glass handle on right
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(8, 0, 5.2, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(224, 247, 250, 0.85)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(8, 0, 4.7, -Math.PI * 0.4, Math.PI * 0.4);
  ctx.stroke();

  // Glass body (tapered clear cup)
  const glassGrad = ctx.createLinearGradient(-9, -10, 9, 10);
  glassGrad.addColorStop(0, 'rgba(240, 253, 255, 0.86)');
  glassGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.56)');
  glassGrad.addColorStop(1, 'rgba(224, 242, 254, 0.78)');
  ctx.fillStyle = glassGrad;
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-9, -10);
  ctx.lineTo(9, -10);
  ctx.lineTo(6.8, 10.5);
  ctx.quadraticCurveTo(0, 13, -6.8, 10.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Thick glass bottom base
  ctx.fillStyle = 'rgba(207, 250, 254, 0.75)';
  ctx.beginPath();
  ctx.ellipse(0, 9.5, 6.2, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Top rim
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.beginPath();
  ctx.ellipse(0, -10, 9, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crisp specular glass shine streaks
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5.2, -6);
  ctx.lineTo(-4.1, 6.5);
  ctx.stroke();
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(3.5, -5.5);
  ctx.lineTo(2.8, 3);
  ctx.stroke();

  ctx.restore();
}

function drawCounterSugarJar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft shadow
  ctx.fillStyle = 'rgba(26, 15, 10, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 15, 14, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Spoon sticking slightly out behind lid gap
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(4, -14);
  ctx.lineTo(10, -23);
  ctx.stroke();
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(4, -14);
  ctx.lineTo(10, -23);
  ctx.stroke();

  // Clear jar body filled with sparkling white sugar
  ctx.fillStyle = 'rgba(224, 242, 254, 0.65)';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.2;
  drawRoundedRect(ctx, -12, -13, 24, 27, 5);
  ctx.fill();
  ctx.stroke();

  // White sugar fill inside
  const sugarGrad = ctx.createLinearGradient(0, -4, 0, 13);
  sugarGrad.addColorStop(0, '#FFFFFF');
  sugarGrad.addColorStop(1, '#E2E8F0');
  ctx.fillStyle = sugarGrad;
  ctx.beginPath();
  ctx.moveTo(-10, -2);
  ctx.quadraticCurveTo(0, -7, 10, -2);
  ctx.lineTo(10, 11);
  ctx.lineTo(-10, 11);
  ctx.closePath();
  ctx.fill();

  // Decorative turquoise-cream band ("চিনি")
  ctx.fillStyle = '#0D9488';
  ctx.fillRect(-10.8, 1.5, 21.6, 8);
  ctx.fillStyle = '#FFFDF7';
  ctx.font = `bold 6.5px ${BN_FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('চিনি', 0, 5.8);

  // Lid
  ctx.fillStyle = '#14B8A6';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, -13, -17, 26, 6, 3);
  ctx.fill();
  ctx.stroke();
  // Lid knob
  ctx.fillStyle = '#0F766E';
  ctx.beginPath();
  ctx.arc(0, -18.5, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glass reflection
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-7.5, -9);
  ctx.lineTo(-7.5, 9);
  ctx.stroke();

  ctx.restore();
}

function drawCondensedMilkTin(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Contact shadow
  ctx.fillStyle = 'rgba(26, 15, 10, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 12.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cylindrical tin can body
  const tinGrad = ctx.createLinearGradient(-11, 0, 11, 0);
  tinGrad.addColorStop(0, '#FEF3C7');
  tinGrad.addColorStop(0.35, '#FFFBEB');
  tinGrad.addColorStop(0.78, '#FDE68A');
  tinGrad.addColorStop(1, '#D97706');
  ctx.fillStyle = tinGrad;
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.1;
  drawRoundedRect(ctx, -11, -13, 22, 26, 3);
  ctx.fill();
  ctx.stroke();

  // Classic red condensed milk label band
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(-10, -5, 20, 12);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(-10, -5, 20, 2);
  ctx.fillRect(-10, 5, 20, 2);

  // Tiny white milk drop icon on label
  ctx.fillStyle = '#FFFDF7';
  ctx.beginPath();
  ctx.moveTo(0, -2.5);
  ctx.quadraticCurveTo(3.2, 1.2, 0, 3.5);
  ctx.quadraticCurveTo(-3.2, 1.2, 0, -2.5);
  ctx.fill();

  // Metallic silver top rim & creamy milk inside
  ctx.fillStyle = '#CBD5E1';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, -13, 11, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFBEB';
  ctx.beginPath();
  ctx.ellipse(0, -13, 7.5, 1.9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Vertical metallic sheen
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fillRect(-7, -10, 3.2, 20);

  ctx.restore();
}

function drawCounterSnackGlassJar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  kind: 'biscuits' | 'chanachur'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Contact shadow
  ctx.fillStyle = 'rgba(26, 15, 10, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 16, 4.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Clear glass body
  const jarGrad = ctx.createLinearGradient(-14, -17, 14, 17);
  jarGrad.addColorStop(0, 'rgba(236, 254, 255, 0.72)');
  jarGrad.addColorStop(0.5, 'rgba(224, 242, 254, 0.42)');
  jarGrad.addColorStop(1, 'rgba(207, 250, 254, 0.68)');
  ctx.fillStyle = jarGrad;
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.2;
  drawRoundedRect(ctx, -14, -16, 28, 33, 6);
  ctx.fill();
  ctx.stroke();

  // Clip interior contents inside glass jar
  ctx.save();
  drawRoundedRect(ctx, -12, -13, 24, 28, 4.5);
  ctx.clip();

  if (kind === 'biscuits') {
    // Colorful layered biscuits (golden, chocolate brown, pink cream, orange butter)
    const rows = [
      { y: 10, colors: ['#D97706', '#92400E', '#F472B6'] },
      { y: 3, colors: ['#F59E0B', '#FBBF24', '#78350F'] },
      { y: -4, colors: ['#FB7185', '#D97706', '#FDE047'] },
      { y: -10, colors: ['#FBBF24', '#92400E', '#F472B6'] },
    ];
    rows.forEach((row, rIdx) => {
      row.colors.forEach((col, cIdx) => {
        const bx = -7 + cIdx * 7 + (rIdx % 2 === 0 ? 0 : 1.5);
        ctx.fillStyle = col;
        ctx.strokeStyle = '#451A03';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(bx, row.y, 5.2, 3.6, (cIdx - 1) * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Little biscuit dot holes
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.beginPath();
        ctx.arc(bx - 1.2, row.y - 0.6, 0.8, 0, Math.PI * 2);
        ctx.arc(bx + 1.4, row.y + 0.5, 0.8, 0, Math.PI * 2);
        ctx.fill();
      });
    });
  } else {
    // Chanachur golden base + crunchy spicy bits + roasted peanuts + green peas
    const chanaBase = ctx.createLinearGradient(0, -10, 0, 15);
    chanaBase.addColorStop(0, '#F59E0B');
    chanaBase.addColorStop(1, '#B45309');
    ctx.fillStyle = chanaBase;
    ctx.fillRect(-13, -9, 26, 25);

    const bits = [
      { x: -8, y: -5, c: '#FDE047', w: 5, h: 2.2, r: 0.4 },
      { x: 3, y: -6, c: '#EF4444', w: 4, h: 2.2, r: -0.3 },
      { x: -2, y: -1, c: '#FEF3C7', w: 4.2, h: 2.8, r: 0.2 },
      { x: 7, y: 1, c: '#22C55E', w: 3.2, h: 3.2, r: 0 },
      { x: -7, y: 4, c: '#DC2626', w: 4.5, h: 2, r: 0.6 },
      { x: 1, y: 6, c: '#FDE047', w: 5.2, h: 2.1, r: -0.4 },
      { x: 6, y: 8, c: '#FEF3C7', w: 4.2, h: 2.6, r: 0.3 },
      { x: -5, y: 10, c: '#22C55E', w: 3, h: 3, r: 0 },
      { x: 2, y: 11, c: '#EF4444', w: 4.5, h: 2, r: -0.2 },
      { x: -9, y: 0, c: '#FACC15', w: 4.5, h: 2, r: -0.5 },
    ];
    bits.forEach((b) => {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.r);
      ctx.fillStyle = b.c;
      drawRoundedRect(ctx, -b.w / 2, -b.h / 2, b.w, b.h, 1.2);
      ctx.fill();
      ctx.restore();
    });
  }
  ctx.restore();

  // Jar screw-top lid
  ctx.fillStyle = kind === 'biscuits' ? '#DC2626' : '#16A34A';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.1;
  drawRoundedRect(ctx, -12, -21.5, 24, 6.5, 2.5);
  ctx.fill();
  ctx.stroke();

  // Crisp curved glass highlight
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-9.5, -11);
  ctx.lineTo(-9.5, 11);
  ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(8.5, -10);
  ctx.lineTo(8.5, 6);
  ctx.stroke();

  ctx.restore();
}

function drawCenterWoodenTrayAndOrder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  isCompact: boolean,
  t: number,
  showFoodProp: 'tea_cup' | 'singara_plate' | null
) {
  ctx.save();
  ctx.translate(x, y);
  const trayW = isCompact ? 86 : 102;
  const trayH = isCompact ? 26 : 30;

  // Drop shadow on counter wood
  ctx.fillStyle = 'rgba(26, 15, 10, 0.34)';
  drawRoundedRect(ctx, -trayW / 2 + 2, -trayH / 2 + 4, trayW, trayH, 10);
  ctx.fill();

  // Carved wooden tray outer frame
  const trayGrad = ctx.createLinearGradient(0, -trayH / 2, 0, trayH / 2);
  trayGrad.addColorStop(0, '#D97706');
  trayGrad.addColorStop(0.55, '#B45309');
  trayGrad.addColorStop(1, '#78350F');
  ctx.fillStyle = trayGrad;
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.4;
  drawRoundedRect(ctx, -trayW / 2, -trayH / 2, trayW, trayH, 10);
  ctx.fill();
  ctx.stroke();

  // Tray side handle grips
  ctx.fillStyle = '#451A03';
  drawRoundedRect(ctx, -trayW / 2 + 3, -5, 4, 10, 2);
  ctx.fill();
  drawRoundedRect(ctx, trayW / 2 - 7, -5, 4, 10, 2);
  ctx.fill();

  // Woven bamboo / jute serving mat inside tray
  const matW = trayW - 18;
  const matH = trayH - 9;
  const matGrad = ctx.createLinearGradient(0, -matH / 2, 0, matH / 2);
  matGrad.addColorStop(0, '#FDE68A');
  matGrad.addColorStop(1, '#D4A359');
  ctx.fillStyle = matGrad;
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 1.4;
  drawRoundedRect(ctx, -matW / 2, -matH / 2, matW, matH, 6);
  ctx.fill();
  ctx.stroke();

  // Subtle woven mat lines
  ctx.strokeStyle = 'rgba(120, 53, 15, 0.22)';
  ctx.lineWidth = 1;
  for (let wx = -matW / 2 + 8; wx < matW / 2 - 4; wx += 8) {
    ctx.beginPath();
    ctx.moveTo(wx, -matH / 2 + 2);
    ctx.lineTo(wx, matH / 2 - 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-matW / 2 + 3, 0);
  ctx.lineTo(matW / 2 - 3, 0);
  ctx.stroke();

  // Round coaster target in center of mat
  ctx.fillStyle = '#B91C1C';
  ctx.strokeStyle = '#7F1D1D';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(0, 1, 18, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, 1, 14, 4.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (showFoodProp === 'tea_cup') {
    // Customer's ordered steaming hot milk tea cup sitting on the tray!
    const bob = Math.sin(t * 5.5) * 0.8;
    ctx.save();
    ctx.translate(0, -7 + bob);

    // Ceramic saucer
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 8, 17, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cup handle
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(12, -2, 5.8, -Math.PI * 0.48, Math.PI * 0.48);
    ctx.stroke();
    ctx.strokeStyle = '#FFFDF7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(12, -2, 5.4, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();

    // Hot tea cup body
    const cupGrad = ctx.createLinearGradient(-12, -12, 12, 8);
    cupGrad.addColorStop(0, '#FFFDF7');
    cupGrad.addColorStop(0.6, '#FEF3C7');
    cupGrad.addColorStop(1, '#D97706');
    ctx.fillStyle = cupGrad;
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-12, -12);
    ctx.lineTo(12, -12);
    ctx.lineTo(9, 7);
    ctx.quadraticCurveTo(0, 10, -9, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Frothy creamy milk tea surface inside cup
    ctx.fillStyle = '#C2713A';
    ctx.beginPath();
    ctx.ellipse(0, -12, 12, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.ellipse(-2.5, -12, 5.2, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rising animated hot steam ribbons
    ctx.lineCap = 'round';
    for (let s = -1; s <= 1; s++) {
      const sx = s * 5.5;
      const sway = Math.sin(t * 7 + s * 1.4) * 3.2;
      ctx.strokeStyle = s === 0 ? 'rgba(255, 253, 247, 0.92)' : 'rgba(254, 240, 138, 0.8)';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(sx, -16);
      ctx.bezierCurveTo(
        sx + sway,
        -23,
        sx - sway,
        -30,
        sx + sway * 0.6,
        -37
      );
      ctx.stroke();
    }

    ctx.restore();
  } else if (showFoodProp === 'singara_plate') {
    // Customer's ordered steaming hot singara plate on the center tray!
    const bob = Math.sin(t * 5.5) * 0.8;
    ctx.save();
    ctx.translate(0, -4 + bob);

    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 5, 22, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    [-7, 7].forEach((sx) => {
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.moveTo(sx - 9, 4);
      ctx.lineTo(sx, -12);
      ctx.lineTo(sx + 9, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Small red sauce dot in front
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.ellipse(0, 6.5, 5, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rising warm steam
    ctx.strokeStyle = 'rgba(255, 253, 247, 0.85)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let s = -1; s <= 1; s += 2) {
      const sway = Math.sin(t * 7 + s) * 2.8;
      ctx.beginPath();
      ctx.moveTo(s * 6, -14);
      ctx.quadraticCurveTo(s * 6 + sway, -22, s * 6 - sway * 0.5, -30);
      ctx.stroke();
    }

    ctx.restore();
  }

  ctx.restore();
}

function drawCleanCounter(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  counterTopY: number,
  isCompact: boolean,
  t: number,
  activeFoodProp: 'tea_cup' | 'singara_plate' | null
) {
  const tableDepth = isCompact ? 56 : 62;
  const frontLipY = counterTopY + tableDepth;

  // 1. Rich Wooden Countertop Surface (2.5D angled plane)
  const topGrad = ctx.createLinearGradient(0, counterTopY, 0, frontLipY);
  topGrad.addColorStop(0, '#A95D2D');
  topGrad.addColorStop(0.55, '#8F481E');
  topGrad.addColorStop(1, '#733613');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, counterTopY, width, tableDepth);

  // Lower counter wooden apron panel (rich handcrafted wood wainscoting)
  const apronGrad = ctx.createLinearGradient(0, frontLipY, 0, height);
  apronGrad.addColorStop(0, '#622D10');
  apronGrad.addColorStop(0.45, '#51230B');
  apronGrad.addColorStop(1, '#361505');
  ctx.fillStyle = apronGrad;
  ctx.fillRect(0, frontLipY, width, height - frontLipY);

  // Subtle horizontal wood plank seams & curved wood grain lines on tabletop
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, counterTopY + 7, width, tableDepth - 9);
  ctx.clip();

  // Plank divider lines
  ctx.strokeStyle = 'rgba(42, 16, 4, 0.34)';
  ctx.lineWidth = 1.4;
  [0.34, 0.68].forEach((ratio) => {
    const py = counterTopY + tableDepth * ratio;
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(width, py);
    ctx.stroke();
  });

  // Curved natural wood grain streaks & highlight grains
  for (let i = 0; i < 9; i++) {
    const gy = counterTopY + 11 + i * 5.6;
    const waveOffset = (i % 3) * 45;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(54, 21, 6, 0.24)' : 'rgba(254, 215, 170, 0.11)';
    ctx.lineWidth = i % 3 === 0 ? 1.5 : 1.0;
    ctx.beginPath();
    ctx.moveTo(0, gy);
    for (let x = 24; x <= width + 24; x += 48) {
      const dy = Math.sin((x + waveOffset) * 0.032 + i) * 2.2;
      ctx.lineTo(x, gy + dy);
    }
    ctx.stroke();
  }

  // Subtle wood knots
  ctx.strokeStyle = 'rgba(54, 21, 6, 0.26)';
  ctx.lineWidth = 1.2;
  [width * 0.27, width * 0.72].forEach((knotX, idx) => {
    const knotY = counterTopY + (idx === 0 ? 48 : 22);
    ctx.beginPath();
    ctx.ellipse(knotX, knotY, 10, 3.2, 0.08, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.restore();

  // Vertical wood slat planks & recessed framing molding on counter apron below front lip
  ctx.save();
  ctx.strokeStyle = 'rgba(26, 15, 10, 0.42)';
  ctx.lineWidth = 2;
  const plankW = Math.max(42, width / 8);
  for (let px = plankW; px < width; px += plankW) {
    ctx.beginPath();
    ctx.moveTo(px, frontLipY + 6);
    ctx.lineTo(px, height);
    ctx.stroke();
  }
  // Subtle wood grain waves inside lower apron
  const apronH = Math.max(60, height - frontLipY);
  for (let g = 0; g < 6; g++) {
    const gy = frontLipY + 18 + (g * apronH) / 6;
    ctx.strokeStyle = g % 2 === 0 ? 'rgba(254, 215, 170, 0.06)' : 'rgba(20, 8, 2, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, gy);
    for (let x = 32; x <= width + 32; x += 48) {
      ctx.lineTo(x, gy + Math.sin(x * 0.028 + g) * 2.5);
    }
    ctx.stroke();
  }
  // Outer carpenter border frame & brass nail studs on the apron front
  const framePad = 10;
  if (apronH > 40) {
    ctx.strokeStyle = 'rgba(180, 100, 46, 0.42)';
    ctx.lineWidth = 2.2;
    drawRoundedRect(ctx, framePad, frontLipY + 12, width - framePad * 2, apronH - 22, 10);
    ctx.stroke();
    ctx.fillStyle = '#D97706';
    [
      [framePad + 8, frontLipY + 20],
      [width - framePad - 8, frontLipY + 20],
      [framePad + 8, height - 18],
      [width - framePad - 8, height - 18],
    ].forEach(([nx, ny]) => {
      ctx.beginPath();
      ctx.arc(nx, ny, 2.3, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.restore();

  // Back top trim & front thick wooden counter bevel edge
  ctx.fillStyle = '#C97B42';
  ctx.fillRect(0, counterTopY, width, 5);
  ctx.fillStyle = '#1A0F0A';
  ctx.fillRect(0, counterTopY + 5, width, 2.5);

  ctx.fillStyle = '#C2743D';
  ctx.fillRect(0, frontLipY - 5, width, 6);
  ctx.fillStyle = '#1A0F0A';
  ctx.fillRect(0, frontLipY + 1, width, 3.5);
  // Shadow directly under front edge
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(0, frontLipY + 4.5, width, 6);

  const propScale = isCompact ? 0.76 : 0.88;

  // 2. LEFT SIDE: Brass Kettle + Row of Clean Glass Tea Cups + Sugar Jar + Condensed Milk Tin
  const kx = Math.max(36, width * 0.105);
  const ky = counterTopY + 26;
  ctx.save();
  ctx.translate(kx, ky);
  ctx.scale(isCompact ? 0.72 : 0.82, isCompact ? 0.72 : 0.82);
  // Blue gas stove flame
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.6;
  drawRoundedRect(ctx, -24, 10, 48, 9, 3);
  ctx.fill();
  ctx.stroke();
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
  // Kettle highlight
  ctx.fillStyle = 'rgba(254, 243, 199, 0.4)';
  ctx.beginPath();
  ctx.ellipse(-7, -5, 6, 3.5, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Row of 3 clean glass tea cups beside the kettle
  const cupStep = isCompact ? 15 : 18;
  const cupBaseX = Math.max(kx + 32, width * 0.195);
  drawCounterGlassTeaCup(ctx, cupBaseX, counterTopY + 24, propScale * 0.78);
  drawCounterGlassTeaCup(ctx, cupBaseX + cupStep * 0.55, counterTopY + 35, propScale * 0.82);
  drawCounterGlassTeaCup(ctx, cupBaseX + cupStep * 1.55, counterTopY + 35, propScale * 0.82);

  // Sugar Jar & Condensed Milk Tin next to the cups
  const sugarX = Math.min(width * 0.36, cupBaseX + cupStep * 2.9);
  drawCounterSugarJar(ctx, sugarX, counterTopY + 26, propScale * 0.85);
  drawCondensedMilkTin(
    ctx,
    Math.min(width * 0.405, sugarX + (isCompact ? 18 : 22)),
    counterTopY + 39,
    propScale * 0.84
  );

  // 3. RIGHT SIDE: Two Glass Jars (Colorful Biscuits & Chanachur) + Crispy Singara Plate
  const singaraX = Math.min(width - 36, width * 0.895);
  const singaraY = counterTopY + 33;

  // Chanachur Glass Jar & Colorful Biscuits Glass Jar beside Singara plate
  const biscuitJarX = Math.max(width * 0.755, singaraX - (isCompact ? 42 : 52));
  const chanachurJarX = Math.max(width * 0.655, biscuitJarX - (isCompact ? 27 : 33));
  drawCounterSnackGlassJar(ctx, chanachurJarX, counterTopY + 32, propScale * 0.84, 'chanachur');
  drawCounterSnackGlassJar(ctx, biscuitJarX, counterTopY + 26, propScale * 0.86, 'biscuits');

  // Crispy Singara Plate on right edge
  ctx.save();
  ctx.translate(singaraX, singaraY);
  ctx.scale(isCompact ? 0.74 : 0.85, isCompact ? 0.74 : 0.85);
  ctx.fillStyle = 'rgba(26, 15, 10, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 28, 10, 0, 0, Math.PI * 2);
  ctx.fill();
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

  // 4. DEAD CENTER: Handcrafted Wooden Serving Tray / Mat + Ordered Steaming Tea Cup!
  drawCenterWoodenTrayAndOrder(
    ctx,
    width / 2,
    counterTopY + (isCompact ? 34 : 38),
    isCompact,
    t,
    activeFoodProp
  );
}

interface SkinPalette {
  base: string;
  highlight: string;
  shadow: string;
  deepShadow: string;
  blush: string;
  lip: string;
}

const SKIN_PALETTES: Record<
  'touristFair' | 'fair' | 'warm' | 'medium' | 'tan' | 'deep' | 'flushed',
  SkinPalette
> = {
  touristFair: {
    base: '#F5C4A1',
    highlight: '#FFE2CC',
    shadow: '#D49870',
    deepShadow: '#9F643E',
    blush: 'rgba(232, 114, 98, 0.25)',
    lip: '#C46858',
  },
  fair: {
    base: '#E3A479',
    highlight: '#F6C9A8',
    shadow: '#C27E53',
    deepShadow: '#8F512D',
    blush: 'rgba(225, 102, 82, 0.24)',
    lip: '#B35A4C',
  },
  warm: {
    base: '#D99466',
    highlight: '#EFBA93',
    shadow: '#B46D41',
    deepShadow: '#824622',
    blush: 'rgba(214, 92, 72, 0.23)',
    lip: '#A95042',
  },
  medium: {
    base: '#CE8758',
    highlight: '#E4AC85',
    shadow: '#A76137',
    deepShadow: '#763E1D',
    blush: 'rgba(202, 86, 68, 0.22)',
    lip: '#9C483B',
  },
  tan: {
    base: '#C47C4E',
    highlight: '#DA9F76',
    shadow: '#9B572F',
    deepShadow: '#6D3819',
    blush: 'rgba(188, 78, 60, 0.20)',
    lip: '#914235',
  },
  deep: {
    base: '#B36A3F',
    highlight: '#CC8C64',
    shadow: '#894722',
    deepShadow: '#5D2B10',
    blush: 'rgba(176, 68, 54, 0.20)',
    lip: '#833A2E',
  },
  flushed: {
    base: '#F87171',
    highlight: '#FCA5A5',
    shadow: '#DC2626',
    deepShadow: '#991B1B',
    blush: 'rgba(185, 28, 28, 0.44)',
    lip: '#7F1D1D',
  },
};

const INK_DARK = '#1E120C';

type OutfitArchetype =
  | 'panjabi'
  | 'school_uniform'
  | 'varsity_headphones'
  | 'disguised_hoodie'
  | 'office_smart'
  | 'blogger_camera'
  | 'viral_blogger'
  | 'neta_koti'
  | 'corporate_suit'
  | 'tourist_floral'
  | 'boro_bhai_swag'
  | 'police_uniform';

type HandPose = 'relaxed' | 'gesture' | 'grip' | 'fist';

function resolveSkinPalette(
  persona: ActiveCharacter['encounter']['personaType'],
  isFurious: boolean
): SkinPalette {
  if (isFurious) return SKIN_PALETTES.flushed;
  if (persona === 'foreign_tourist') return SKIN_PALETTES.touristFair;
  if (persona === 'school_kid' || persona === 'disguised_kid' || persona === 'corporate_boss') {
    return SKIN_PALETTES.fair;
  }
  if (persona === 'good_blogger' || persona === 'viral_food_blogger') return SKIN_PALETTES.warm;
  if (persona === 'office_worker' || persona === 'para_uncle' || persona === 'neta_chadabaz') {
    return SKIN_PALETTES.medium;
  }
  if (persona === 'arrogant_youtuber') return SKIN_PALETTES.tan;
  if (persona === 'chadabaz') return SKIN_PALETTES.deep;
  return SKIN_PALETTES.warm;
}

function resolveOutfitArchetype(char: ActiveCharacter): OutfitArchetype {
  const persona = char.encounter.personaType;
  if (persona === 'para_uncle') return 'panjabi';
  if (persona === 'school_kid') {
    return char.encounter.category === 'underage_cigarette'
      ? 'school_uniform'
      : 'varsity_headphones';
  }
  if (persona === 'disguised_kid') return 'disguised_hoodie';
  if (persona === 'office_worker') return 'office_smart';
  if (persona === 'good_blogger') return 'blogger_camera';
  if (persona === 'viral_food_blogger') return 'viral_blogger';
  if (persona === 'neta_chadabaz') return 'neta_koti';
  if (persona === 'corporate_boss') return 'corporate_suit';
  if (persona === 'foreign_tourist') return 'tourist_floral';
  if (persona === 'arrogant_youtuber' || persona === 'chadabaz' || persona === 'gully_gang') {
    return 'boro_bhai_swag';
  }
  return 'office_smart';
}

function drawNeckAndChinShadow(
  ctx: CanvasRenderingContext2D,
  skin: SkinPalette,
  neckW: number,
  headY: number
) {
  const neckGrad = ctx.createLinearGradient(-neckW, -72, neckW, -54);
  neckGrad.addColorStop(0, skin.shadow);
  neckGrad.addColorStop(0.45, skin.base);
  neckGrad.addColorStop(1, skin.shadow);

  ctx.fillStyle = neckGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-neckW, headY + 12);
  ctx.lineTo(-neckW * 1.06, -56);
  ctx.quadraticCurveTo(0, -51, neckW * 1.06, -56);
  ctx.lineTo(neckW, headY + 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft cast shadow under jawline onto neck
  ctx.fillStyle = 'rgba(72, 28, 12, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, headY + 18, neckW * 1.02, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawOverEarHeadphones(ctx: CanvasRenderingContext2D, accentColor: string, sway: number) {
  ctx.save();
  ctx.translate(0, sway * 0.45);

  // Curved matte headband resting naturally around neck/collar
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 6.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -56, 13.5, 0.18, Math.PI - 0.18);
  ctx.stroke();

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.arc(0, -56, 13.5, 0.18, Math.PI - 0.18);
  ctx.stroke();

  // Subtle metallic sliders
  [-1, 1].forEach((side) => {
    const cx = side * 12.2;
    const cy = -47.5;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(side * -0.32);

    // Cushioned leatherette earcup
    const cupGrad = ctx.createLinearGradient(-5, -6, 5, 6);
    cupGrad.addColorStop(0, '#475569');
    cupGrad.addColorStop(0.55, '#1E293B');
    cupGrad.addColorStop(1, '#0F172A');
    ctx.fillStyle = cupGrad;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, -5.2, -6.5, 10.4, 13, 4.5);
    ctx.fill();
    ctx.stroke();

    // Accent ring & brushed metal cap
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.ellipse(side * 1.2, 0, 2.7, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft highlight glint
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.arc(-1.4, -2.5, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  ctx.restore();
}

function drawShoulderGamcha(
  ctx: CanvasRenderingContext2D,
  primaryRed: string,
  t: number,
  seed: number
) {
  const flutter = Math.sin(t * 2.4 + seed) * 1.4;
  ctx.save();

  // Gamcha draped cleanly over left shoulder & down chest
  const gGrad = ctx.createLinearGradient(-26, -61, -2, -16);
  gGrad.addColorStop(0, '#FCA5A5');
  gGrad.addColorStop(0.35, primaryRed);
  gGrad.addColorStop(1, '#991B1B');

  ctx.fillStyle = gGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-22, -57);
  ctx.quadraticCurveTo(-15, -63, -8, -59);
  ctx.quadraticCurveTo(-5, -40, -6 + flutter * 0.4, -18);
  ctx.lineTo(-19 + flutter * 0.6, -16);
  ctx.quadraticCurveTo(-22, -37, -22, -57);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Clip inside gamcha shape for classic Bengali tartan checks
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  for (let y = -58; y <= -16; y += 7) {
    ctx.fillRect(-24, y, 22, 1.8);
  }
  ctx.fillStyle = 'rgba(254, 240, 138, 0.62)';
  for (let x = -21; x <= -6; x += 5) {
    ctx.fillRect(x, -64, 1.5, 50);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(-16, -62, 3, 46);
  ctx.restore();

  // Re-stroke crisp border + fringed bottom tassels
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.7;
  ctx.stroke();

  ctx.strokeStyle = '#F8FAFC';
  ctx.lineWidth = 1.3;
  for (let f = 0; f < 4; f++) {
    const fx = -18 + f * 3.6 + flutter * 0.6;
    ctx.beginPath();
    ctx.moveTo(fx, -17);
    ctx.lineTo(fx + flutter * 0.35, -12.5);
    ctx.stroke();
  }

  ctx.restore();
}

function drawSculptedTorso(
  ctx: CanvasRenderingContext2D,
  archetype: OutfitArchetype,
  torsoW: number,
  lookVariant: number,
  breath: number,
  t: number,
  seed: number,
  overrideShirt?: { top: string; mid: string; shadow: string; collar: string }
) {
  const halfW = torsoW / 2;
  const shoulderY = -55 - breath * 1.1;
  const chestLift = breath * 0.55;

  let topColor = '#F1F5F9';
  let midColor = '#CBD5E1';
  let shadeColor = '#94A3B8';
  let accentColor = '#1E3A8A';

  if (overrideShirt) {
    topColor = overrideShirt.top;
    midColor = overrideShirt.mid;
    shadeColor = overrideShirt.shadow;
    accentColor = overrideShirt.collar;
  } else if (archetype === 'panjabi') {
    const panjabiSchemes = [
      { top: '#FFFBEB', mid: '#FEF3C7', shade: '#E5D39F', acc: '#9A3412' },
      { top: '#F0FDF4', mid: '#DCFCE7', shade: '#A7D7B9', acc: '#0F766E' },
      { top: '#EFF6FF', mid: '#DBEAFE', shade: '#A5C1E8', acc: '#1E3A8A' },
      { top: '#FDF4FF', mid: '#F5E8FF', shade: '#D5BFE6', acc: '#7E22CE' },
    ];
    const s = panjabiSchemes[lookVariant % panjabiSchemes.length];
    topColor = s.top;
    midColor = s.mid;
    shadeColor = s.shade;
    accentColor = s.acc;
  } else if (archetype === 'school_uniform') {
    topColor = '#FFFFFF';
    midColor = '#E2E8F0';
    shadeColor = '#94A3B8';
    accentColor = lookVariant % 2 === 0 ? '#1D4ED8' : '#B91C1C';
  } else if (archetype === 'varsity_headphones') {
    const varsitySchemes = [
      { top: '#3B82F6', mid: '#1D4ED8', shade: '#1E3A8A', acc: '#FACC15' },
      { top: '#10B981', mid: '#059669', shade: '#065F46', acc: '#FDE68A' },
      { top: '#F43F5E', mid: '#E11D48', shade: '#9F1239', acc: '#F8FAFC' },
      { top: '#8B5CF6', mid: '#6D28D9', shade: '#4C1D95', acc: '#38BDF8' },
    ];
    const s = varsitySchemes[lookVariant % varsitySchemes.length];
    topColor = s.top;
    midColor = s.mid;
    shadeColor = s.shade;
    accentColor = s.acc;
  } else if (archetype === 'disguised_hoodie') {
    topColor = '#2DD4BF';
    midColor = '#0D9488';
    shadeColor = '#115E59';
    accentColor = '#F97316';
  } else if (archetype === 'office_smart') {
    const officeSchemes = [
      { top: '#E0F2FE', mid: '#BAE6FD', shade: '#7DD3FC', acc: '#1D4ED8' },
      { top: '#EDE9FE', mid: '#DDD6FE', shade: '#A78BFA', acc: '#4338CA' },
      { top: '#ECFDF5', mid: '#A7F3D0', shade: '#6EE7B7', acc: '#065F46' },
      { top: '#FEF3C7', mid: '#FDE68A', shade: '#F59E0B', acc: '#92400E' },
    ];
    const s = officeSchemes[lookVariant % officeSchemes.length];
    topColor = s.top;
    midColor = s.mid;
    shadeColor = s.shade;
    accentColor = s.acc;
  } else if (archetype === 'blogger_camera') {
    topColor = '#FBBF24';
    midColor = '#F59E0B';
    shadeColor = '#B45309';
    accentColor = '#1E293B';
  } else if (archetype === 'viral_blogger') {
    topColor = '#FB7185';
    midColor = '#F43F5E';
    shadeColor = '#9F1239';
    accentColor = '#0F172A';
  } else if (archetype === 'neta_koti') {
    // Crisp White Panjabi base (sleeve stays crisp white) + Black Koti vest overlay!
    topColor = '#FFFFFF';
    midColor = '#F8FAFC';
    shadeColor = '#CBD5E1';
    accentColor = '#0F172A';
  } else if (archetype === 'corporate_suit') {
    topColor = '#F8FAFC';
    midColor = '#E2E8F0';
    shadeColor = '#94A3B8';
    accentColor = '#B91C1C';
  } else if (archetype === 'tourist_floral') {
    topColor = '#22D3EE';
    midColor = '#06B6D4';
    shadeColor = '#0E7490';
    accentColor = '#FACC15';
  } else if (archetype === 'boro_bhai_swag') {
    if (lookVariant === 99) {
      topColor = '#475569';
      midColor = '#1E293B';
      shadeColor = '#0F172A';
      accentColor = '#DC2626';
    } else {
      topColor = '#8B5CF6';
      midColor = '#6D28D9';
      shadeColor = '#4C1D95';
      accentColor = '#FACC15';
    }
  } else if (archetype === 'police_uniform') {
    topColor = '#65A30D';
    midColor = '#4D7C0F';
    shadeColor = '#365314';
    accentColor = '#FACC15';
  }

  // Sculpted upper-body contour (sloped shoulders + gentle rib taper)
  const torsoGrad = ctx.createLinearGradient(-halfW, -64, halfW, 0);
  torsoGrad.addColorStop(0, topColor);
  torsoGrad.addColorStop(0.45, midColor);
  torsoGrad.addColorStop(1, shadeColor);

  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-9, -60 - breath * 0.8);
  ctx.quadraticCurveTo(-halfW * 0.68, shoulderY - 3, -halfW, shoulderY + 6);
  ctx.quadraticCurveTo(-halfW + 1, -24, -halfW + 3.5, 4);
  ctx.lineTo(halfW - 3.5, 4);
  ctx.quadraticCurveTo(halfW - 1, -24, halfW, shoulderY + 6);
  ctx.quadraticCurveTo(halfW * 0.68, shoulderY - 3, 9, -60 - breath * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle top-left rim light & soft chest fabric fold shadows
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-9, -58 - breath * 0.8);
  ctx.quadraticCurveTo(-halfW * 0.65, shoulderY - 1, -halfW + 2, shoulderY + 6);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-halfW + 7, -34 + chestLift);
  ctx.quadraticCurveTo(-halfW + 11, -24, -halfW + 6, -15);
  ctx.moveTo(halfW - 7, -34 + chestLift);
  ctx.quadraticCurveTo(halfW - 11, -24, halfW - 6, -15);
  ctx.stroke();

  // Outfit-specific crisp tailoring & accessories
  if (archetype === 'panjabi') {
    // Embroidered standing collar & placket
    ctx.fillStyle = accentColor;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.4;
    drawRoundedRect(ctx, -9.5, -62 - breath * 0.8, 19, 6, 2.5);
    ctx.fill();
    ctx.stroke();

    // Vertical placket strip
    ctx.fillStyle = topColor;
    drawRoundedRect(ctx, -4.5, -56 - breath * 0.8, 9, 32, 3);
    ctx.fill();
    ctx.stroke();

    // Fine embroidery dots & buttons
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-3, -54 - breath * 0.8, 6, 28);
    ctx.fillStyle = '#FDE68A';
    for (let b = 0; b < 3; b++) {
      ctx.beginPath();
      ctx.arc(0, -49 + b * 8 - breath * 0.6, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (archetype === 'school_uniform') {
    // Crisp pointed white collar
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-9, -60 - breath * 0.8);
    ctx.lineTo(-2, -52 - breath * 0.6);
    ctx.lineTo(-10, -49 - breath * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, -60 - breath * 0.8);
    ctx.lineTo(2, -52 - breath * 0.6);
    ctx.lineTo(10, -49 - breath * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // School tie with highlight
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.moveTo(-2.8, -54 - breath * 0.6);
    ctx.lineTo(2.8, -54 - breath * 0.6);
    ctx.lineTo(4.2, -31);
    ctx.lineTo(0, -25);
    ctx.lineTo(-4.2, -31);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // School bag backpack straps on shoulders
    ctx.fillStyle = '#1E293B';
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      ctx.moveTo(s * 12, -58 - breath * 0.8);
      ctx.lineTo(s * 18, -53 - breath * 0.8);
      ctx.lineTo(s * 20, -14);
      ctx.lineTo(s * 14, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  } else if (archetype === 'varsity_headphones') {
    // Crew collar + sporty varsity chest stripe
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(-halfW + 3, -34 + chestLift, torsoW - 6, 6);
    ctx.fillStyle = accentColor;
    ctx.fillRect(-halfW + 3, -29 + chestLift, torsoW - 6, 3.2);

    // Backpack straps
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.4;
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      ctx.moveTo(s * 12.5, -58 - breath * 0.8);
      ctx.lineTo(s * 17.5, -53 - breath * 0.8);
      ctx.lineTo(s * 19, -15);
      ctx.lineTo(s * 14, -15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Sleek over-ear headphones resting around neck!
    drawOverEarHeadphones(ctx, accentColor, breath);
  } else if (archetype === 'disguised_hoodie') {
    // Streetwear chest stripe + hood rim + drawstrings + headphones
    ctx.fillStyle = '#CCFBF1';
    ctx.fillRect(-halfW + 3, -36 + chestLift, torsoW - 6, 5.5);

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5.5, -54 - breath * 0.8);
    ctx.lineTo(-6, -37);
    ctx.moveTo(5.5, -54 - breath * 0.8);
    ctx.lineTo(6, -37);
    ctx.stroke();

    drawOverEarHeadphones(ctx, '#F97316', breath);
  } else if (archetype === 'office_smart') {
    // Tailored pointed collar + tie + pocket pen
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-9, -60 - breath * 0.8);
    ctx.lineTo(-2, -51);
    ctx.lineTo(-10, -48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, -60 - breath * 0.8);
    ctx.lineTo(2, -51);
    ctx.lineTo(10, -48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.moveTo(-2.6, -54);
    ctx.lineTo(2.6, -54);
    ctx.lineTo(4.4, -27);
    ctx.lineTo(0, -21);
    ctx.lineTo(-4.4, -27);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Breast pocket + pen
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.strokeRect(7, -39, 9, 10);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(10, -42, 2, 5);
  } else if (archetype === 'blogger_camera' || archetype === 'viral_blogger') {
    // Stylish layered streetwear vest + studio lavalier clip mic + lanyard
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.moveTo(-9, -60 - breath * 0.8);
    ctx.quadraticCurveTo(0, -47, 9, -60 - breath * 0.8);
    ctx.lineTo(9, -56);
    ctx.quadraticCurveTo(0, -44, -9, -56);
    ctx.closePath();
    ctx.fill();

    // Denim / Street Jacket Panels
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.5;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(side * 9.5, -59 - breath * 0.8);
      ctx.lineTo(side * halfW, shoulderY + 6);
      ctx.lineTo(side * (halfW - 3.5), 4);
      ctx.lineTo(side * 8.5, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Studio clip-on wireless mic badge with glowing green indicator!
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, -4.5, -43, 9, 6.5, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(1.8, -39.8, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (archetype === 'neta_koti') {
    // Crisp White Panjabi Standing Collar + Tailored Black Political Koti (Waistcoat)!
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.6;
    drawRoundedRect(ctx, -9.5, -62 - breath * 0.8, 19, 6.5, 2.5);
    ctx.fill();
    ctx.stroke();

    // Black Koti (Mujib-style / Netaji Waistcoat) over White Panjabi
    const kotiGrad = ctx.createLinearGradient(-halfW + 4, -56, halfW - 4, 4);
    kotiGrad.addColorStop(0, '#334155');
    kotiGrad.addColorStop(0.35, '#1E293B');
    kotiGrad.addColorStop(1, '#090D16');
    ctx.fillStyle = kotiGrad;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-10.5, -57 - breath * 0.8);
    ctx.lineTo(-halfW + 4.5, shoulderY + 7);
    ctx.lineTo(-halfW + 3.5, 4);
    ctx.lineTo(halfW - 3.5, 4);
    ctx.lineTo(halfW - 4.5, shoulderY + 7);
    ctx.lineTo(10.5, -57 - breath * 0.8);
    ctx.lineTo(4.5, -45 - breath * 0.5);
    ctx.lineTo(-4.5, -45 - breath * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Vertical center seam + golden metallic buttons
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -45);
    ctx.lineTo(0, 4);
    ctx.stroke();

    ctx.fillStyle = '#FACC15';
    for (let b = 0; b < 4; b++) {
      ctx.beginPath();
      ctx.arc(0, -39 + b * 9.5, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Red/Gold leader pocket square on left chest
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(7.5, -36);
    ctx.lineTo(11.5, -42);
    ctx.lineTo(15.5, -36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(6.5, -36, 10, 2.5);
  } else if (archetype === 'corporate_suit') {
    // Formal White/Ice-Blue Shirt + Crimson Silk Tie + Tailored Charcoal Blazer Vest!
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.7;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(side * 10, -59 - breath * 0.8);
      ctx.lineTo(side * halfW, shoulderY + 6);
      ctx.lineTo(side * (halfW - 3.5), 4);
      ctx.lineTo(side * 6, 4);
      ctx.lineTo(side * 1.5, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Crisp Collar + Silk Power Tie
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-9, -60 - breath * 0.8);
    ctx.lineTo(-2, -51);
    ctx.lineTo(-10, -47);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, -60 - breath * 0.8);
    ctx.lineTo(2, -51);
    ctx.lineTo(10, -47);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-3, -54);
    ctx.lineTo(3, -54);
    ctx.lineTo(4.6, -24);
    ctx.lineTo(0, -17);
    ctx.lineTo(-4.6, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Corporate Employee ID Lanyard Tag
    ctx.fillStyle = '#38BDF8';
    drawRoundedRect(ctx, 8, -32, 8.5, 11, 2);
    ctx.fill();
    ctx.stroke();
  } else if (archetype === 'tourist_floral') {
    // Colorful Hawaiian Tropical Floral Shirt + Travel Backpack Straps
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-8, -59 - breath * 0.8);
    ctx.lineTo(0, -45);
    ctx.lineTo(8, -59 - breath * 0.8);
    ctx.stroke();

    // Bright floral print blossoms across shirt
    const flowers = [
      { fx: -12, fy: -38, c: '#F43F5E' },
      { fx: 11, fy: -29, c: '#FACC15' },
      { fx: -7, fy: -19, c: '#FB923C' },
      { fx: 13, fy: -43, c: '#F472B6' },
      { fx: 2, fy: -32, c: '#A3E635' },
    ];
    flowers.forEach((fl) => {
      ctx.fillStyle = fl.c;
      for (let p = 0; p < 5; p++) {
        const a = (p * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(fl.fx + Math.cos(a) * 2.5, fl.fy + Math.sin(a) * 2.5, 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(fl.fx, fl.fy, 1.3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Sturdy Travel Backpack Straps over shoulders
    ctx.fillStyle = '#EA580C';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.5;
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      ctx.moveTo(s * 12, -57 - breath * 0.8);
      ctx.lineTo(s * 18.5, -52 - breath * 0.8);
      ctx.lineTo(s * 20, -10);
      ctx.lineTo(s * 14, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  } else if (archetype === 'boro_bhai_swag') {
    // Popped street collar lapels + gold chain swagger
    ctx.fillStyle = accentColor;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-11, -60 - breath * 0.8);
    ctx.lineTo(-17, -45);
    ctx.lineTo(-6, -47);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(11, -60 - breath * 0.8);
    ctx.lineTo(17, -45);
    ctx.lineTo(6, -47);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Metallic gold chain
    const chainGrad = ctx.createLinearGradient(-11, -52, 11, -40);
    chainGrad.addColorStop(0, '#FEF08A');
    chainGrad.addColorStop(0.5, '#EAB308');
    chainGrad.addColorStop(1, '#FEF08A');
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(0, -49 - breath * 0.5, 10.5, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.strokeStyle = chainGrad;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  } else if (archetype === 'police_uniform') {
    // Khaki police uniform pockets, whistle lanyard & belt
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.4;
    ctx.fillStyle = '#4D7C0F';
    ctx.fillRect(-16, -42, 10, 11);
    ctx.strokeRect(-16, -42, 10, 11);
    ctx.fillRect(6, -42, 10, 11);
    ctx.strokeRect(6, -42, 10, 11);
    // Brass whistle cord
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-12, -55);
    ctx.quadraticCurveTo(-5, -44, -10, -39);
    ctx.stroke();
    // Sam Browne belt
    ctx.fillStyle = '#451A03';
    ctx.fillRect(-halfW + 3, -24, torsoW - 6, 6);
    ctx.fillStyle = '#FACC15';
    drawRoundedRect(ctx, -4, -25, 8, 8, 1.5);
    ctx.fill();
    ctx.stroke();
  }

  return { sleeveTop: topColor, sleeveMid: midColor, sleeveShade: shadeColor };
}

function drawArticulatedArmAndHand(
  ctx: CanvasRenderingContext2D,
  options: {
    sx: number;
    sy: number;
    upperAngle: number;
    elbowBend: number;
    wristTilt?: number;
    upperLen?: number;
    foreLen?: number;
    skin: SkinPalette;
    sleeveColors: { top: string; mid: string; shade: string };
    longSleeve?: boolean;
    side: -1 | 1;
    handPose: HandPose;
    hasWatch?: boolean;
    drawHeldProp?: () => void;
  }
) {
  const {
    sx,
    sy,
    upperAngle,
    elbowBend,
    wristTilt = 0,
    upperLen = 17,
    foreLen = 15,
    skin,
    sleeveColors,
    longSleeve = false,
    side,
    handPose,
    hasWatch = false,
    drawHeldProp,
  } = options;

  const elbowX = sx + Math.sin(upperAngle) * upperLen;
  const elbowY = sy + Math.cos(upperAngle) * upperLen;
  const foreAngle = upperAngle + elbowBend;
  const wristX = elbowX + Math.sin(foreAngle) * foreLen;
  const wristY = elbowY + Math.cos(foreAngle) * foreLen;

  // 1. Upper Arm + Sleeve
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(-upperAngle);

  // Bare skin upper arm (below short sleeve)
  const uGrad = ctx.createLinearGradient(-4.5, 0, 4.5, upperLen);
  uGrad.addColorStop(0, skin.highlight);
  uGrad.addColorStop(0.55, skin.base);
  uGrad.addColorStop(1, skin.shadow);
  ctx.fillStyle = uGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 2.0;
  drawRoundedRect(ctx, -4.3, -2, 8.6, upperLen + 4, 4.2);
  ctx.fill();
  ctx.stroke();

  // Fitted sleeve cap / cuff
  const sGrad = ctx.createLinearGradient(-5.5, -3, 5.5, 14);
  sGrad.addColorStop(0, sleeveColors.top);
  sGrad.addColorStop(0.6, sleeveColors.mid);
  sGrad.addColorStop(1, sleeveColors.shade);
  ctx.fillStyle = sGrad;
  const sleeveH = longSleeve ? upperLen + 2 : 12.5;
  drawRoundedRect(ctx, -5.2, -3.5, 10.4, sleeveH, 4.5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 2. Forearm (tapering smoothly from elbow to wrist)
  ctx.save();
  ctx.translate(elbowX, elbowY);
  ctx.rotate(-foreAngle);

  if (longSleeve) {
    const cGrad = ctx.createLinearGradient(-4.6, 0, 4.6, foreLen);
    cGrad.addColorStop(0, sleeveColors.top);
    cGrad.addColorStop(0.65, sleeveColors.mid);
    cGrad.addColorStop(1, sleeveColors.shade);
    ctx.fillStyle = cGrad;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-4.6, -1);
    ctx.lineTo(4.6, -1);
    ctx.lineTo(3.8, foreLen - 1.5);
    ctx.lineTo(-3.8, foreLen - 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cuff rim
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(-3.5, foreLen - 4, 7, 2.2);
  } else {
    const fGrad = ctx.createLinearGradient(-4.2, 0, 4.2, foreLen);
    fGrad.addColorStop(0, skin.highlight);
    fGrad.addColorStop(0.5, skin.base);
    fGrad.addColorStop(1, skin.shadow);
    ctx.fillStyle = fGrad;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-4.1, -1.5);
    ctx.quadraticCurveTo(-4.3, foreLen * 0.45, -3.1, foreLen);
    ctx.lineTo(3.1, foreLen);
    ctx.quadraticCurveTo(4.3, foreLen * 0.45, 4.1, -1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Optional metallic wristwatch
  if (hasWatch) {
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, -3.6, foreLen - 4.5, 7.2, 3.2, 1.2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, foreLen - 2.9, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 3. Sculpted Hand (Palm + Articulated Fingers + Thumb)
  ctx.save();
  ctx.translate(wristX, wristY);
  ctx.rotate(-foreAngle + wristTilt);

  // If holding a prop, render prop cleanly inside palm before overlapping fingers
  if (drawHeldProp) {
    ctx.save();
    drawHeldProp();
    ctx.restore();
  }

  const hGrad = ctx.createRadialGradient(-1, 2, 1, 0, 4, 8);
  hGrad.addColorStop(0, skin.highlight);
  hGrad.addColorStop(0.65, skin.base);
  hGrad.addColorStop(1, skin.shadow);

  ctx.fillStyle = hGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.65;

  if (handPose === 'fist') {
    // Confident clenched knuckles
    drawRoundedRect(ctx, -4.4, -1, 8.8, 7.8, 3.2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(72, 28, 12, 0.45)';
    ctx.lineWidth = 1.0;
    for (let k = -2; k <= 2; k += 2) {
      ctx.beginPath();
      ctx.moveTo(k, 2.5);
      ctx.lineTo(k, 6.2);
      ctx.stroke();
    }
    // Folded thumb across fist
    ctx.fillStyle = skin.highlight;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.4;
    drawRoundedRect(ctx, -side * 4.5, 0.5, side * 5.2, 3.4, 1.6);
    ctx.fill();
    ctx.stroke();
  } else if (handPose === 'grip') {
    // Palm behind + curled gripping fingers overlapping prop
    drawRoundedRect(ctx, -3.6, -1, 7.2, 6.4, 2.8);
    ctx.fill();
    ctx.stroke();

    // Thumb resting cleanly on side
    ctx.save();
    ctx.translate(-side * 3.8, 1.8);
    ctx.rotate(side * 0.45);
    drawRoundedRect(ctx, -1.6, -1.5, 3.2, 5.2, 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 3 visible curled fingers across front grip
    for (let f = 0; f < 3; f++) {
      const fx = -2.2 + f * 2.2;
      drawRoundedRect(ctx, fx - 1.1, 3.4, 2.2, 4.2, 1.1);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // Relaxed / Expressive Gesture Hand with Palm, Thumb & 4 Distinct Fingers
    const spread = handPose === 'gesture' ? 0.14 : 0.04;

    // Palm
    ctx.beginPath();
    ctx.moveTo(-3.4, -1);
    ctx.lineTo(3.4, -1);
    ctx.quadraticCurveTo(4.2, 2.8, 3.3, 5.6);
    ctx.lineTo(-3.3, 5.6);
    ctx.quadraticCurveTo(-4.2, 2.8, -3.4, -1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4 contoured fingers
    const fingerHeights = [4.2, 5.2, 4.8, 3.7];
    for (let f = 0; f < 4; f++) {
      const fx = -2.7 + f * 1.8;
      const fh = fingerHeights[f];
      ctx.save();
      ctx.translate(fx, 5.0);
      ctx.rotate((f - 1.5) * spread);
      drawRoundedRect(ctx, -0.95, -0.5, 1.9, fh, 0.95);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Articulated thumb on inner side
    ctx.save();
    ctx.translate(-side * 3.4, 1.6);
    ctx.rotate(side * (handPose === 'gesture' ? 0.65 : 0.35));
    drawRoundedRect(ctx, -1.3, -0.5, 2.6, 5.0, 1.25);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawNaturalMouth(
  ctx: CanvasRenderingContext2D,
  options: {
    x: number;
    y: number;
    talkingTimer: number;
    expression: ActiveCharacter['expression'];
    isChadabaz: boolean;
    lipColor: string;
    t: number;
    idleSeed: number;
  }
) {
  const { x, y, talkingTimer, expression, isChadabaz, lipColor, t, idleSeed } = options;

  ctx.save();
  ctx.translate(x, y);

  if (expression === 'crying' || expression === 'dizzy') {
    const cryPulse = talkingTimer > 0 ? Math.abs(Math.sin(t * 11 + idleSeed)) * 1.4 : 0;
    const openH = 3.6 + cryPulse;
    ctx.fillStyle = '#6B1D1D';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.ellipse(0, 1.2, 5.2, openH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Subtle tongue highlight
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.ellipse(0, 2.8, 2.8, 1.2, 0, 0, Math.PI);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (talkingTimer > 0) {
    // Organic subtle syllable cadence (~6–8Hz varied with brief micro-pauses)
    const syllableWave =
      0.5 +
      0.32 * Math.sin(t * 12.6 + idleSeed) +
      0.18 * Math.sin(t * 19.4 + idleSeed * 1.7);
    const phraseGate = Math.sin(t * 4.3 + idleSeed) > -0.78 ? 1 : 0.14;
    const aperture = Math.max(0.08, Math.min(1, syllableWave * phraseGate));

    const mouthW = 4.6 + aperture * 1.4;
    const mouthH = 0.75 + aperture * 2.25; // Max ~3.0px tall — natural & subtle!

    // Inner mouth cavity
    ctx.fillStyle = '#5E1B1B';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-mouthW, 0);
    ctx.quadraticCurveTo(0, -mouthH * 0.55, mouthW, 0);
    ctx.quadraticCurveTo(0, mouthH * 1.35, -mouthW, 0);
    ctx.closePath();
    ctx.fill();

    // Subtle upper teeth sliver when clearly open
    if (mouthH > 1.65) {
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath();
      ctx.moveTo(-mouthW * 0.68, 0.1);
      ctx.quadraticCurveTo(0, -mouthH * 0.3, mouthW * 0.68, 0.1);
      ctx.lineTo(mouthW * 0.52, mouthH * 0.42);
      ctx.lineTo(-mouthW * 0.52, mouthH * 0.42);
      ctx.closePath();
      ctx.fill();
    }

    // Soft upper lip line & delicate lower lip shadow
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-mouthW, 0);
    ctx.quadraticCurveTo(0, -mouthH * 0.55, mouthW, 0);
    ctx.stroke();

    ctx.strokeStyle = lipColor;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-mouthW * 0.85, mouthH * 0.85);
    ctx.quadraticCurveTo(0, mouthH * 1.45, mouthW * 0.85, mouthH * 0.85);
    ctx.stroke();

    ctx.restore();
    return;
  }

  // Natural Resting / Expressive Mouth (strictly closed/settled when audio ends)
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.85;
  ctx.lineCap = 'round';
  if (expression === 'evil_smirk' || expression === 'smug') {
    ctx.beginPath();
    ctx.moveTo(-5.5, 1.2);
    ctx.quadraticCurveTo(1.5, 3.4, 7.5, -1.2);
    ctx.stroke();
  } else if (expression === 'puppy_eyes' || expression === 'nervous' || expression === 'sweating') {
    ctx.beginPath();
    ctx.moveTo(-4.5, 1.8);
    ctx.quadraticCurveTo(0, -0.4, 4.5, 1.8);
    ctx.stroke();
  } else if (expression === 'happy') {
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.moveTo(-6.8, -0.5);
    ctx.quadraticCurveTo(0, 0.6, 6.8, -0.5);
    ctx.quadraticCurveTo(0, 6.5, -6.8, -0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'angry' || isChadabaz) {
    ctx.beginPath();
    ctx.moveTo(-6.2, 2.2);
    ctx.quadraticCurveTo(0, -0.3, 6.4, 1.0);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-5.2, 0.2);
    ctx.quadraticCurveTo(0, 2.9, 5.2, 0.2);
    ctx.stroke();
  }

  // Soft lower-lip crease shadow
  ctx.strokeStyle = 'rgba(92, 42, 18, 0.28)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-2.5, 4.2);
  ctx.quadraticCurveTo(0, 4.9, 2.5, 4.2);
  ctx.stroke();

  ctx.restore();
}

function drawSculptedHumanHead(
  ctx: CanvasRenderingContext2D,
  options: {
    headY: number;
    rW: number;
    jawRatio: number;
    skin: SkinPalette;
    hairColor: string;
    hairHighlight: string;
    hairStyle:
      | 'para_uncle'
      | 'school_kid'
      | 'varsity'
      | 'backwards_cap'
      | 'rickshaw_tousled'
      | 'office_neat'
      | 'blogger_quiff'
      | 'neta_swept'
      | 'tourist_blonde'
      | 'chadabaz_bandana'
      | 'spiky'
      | 'cap'
      | 'bandana'
      | 'pomp'
      | 'police_cap';
    glasses: 'none' | 'round_specs' | 'sunglasses_gold' | 'sunglasses_dark';
    facialHair: 'none' | 'silver_mustache' | 'neat_mustache' | 'stubble' | 'goatee';
    expression: ActiveCharacter['expression'];
    isBlinking: boolean;
    popOutEyes: boolean;
    talkingTimer: number;
    isChadabaz: boolean;
    headTilt: number;
    t: number;
    idleSeed: number;
  }
) {
  const {
    headY,
    rW,
    jawRatio,
    skin,
    hairColor,
    hairHighlight,
    hairStyle,
    glasses,
    facialHair,
    expression,
    isBlinking,
    popOutEyes,
    talkingTimer,
    isChadabaz,
    headTilt,
    t,
    idleSeed,
  } = options;

  const isFurious = expression === 'angry';
  const isDizzy = expression === 'dizzy';
  const isCrying = expression === 'crying';
  const isPuppy = expression === 'puppy_eyes';
  const isEvilSmirk = expression === 'evil_smirk';
  const isNervous = expression === 'nervous' || expression === 'sweating';

  ctx.save();
  ctx.translate(0, headY + 14);
  ctx.rotate(headTilt);
  ctx.translate(0, -(headY + 14));

  // 1. Sculpted Ears (with inner helix fold)
  [-1, 1].forEach((side) => {
    const ex = side * (rW - 0.5);
    const ey = headY + 1.5;
    ctx.fillStyle = skin.shadow;
    ctx.strokeStyle = isFurious ? '#991B1B' : INK_DARK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 3.8, 6.2, side * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = skin.deepShadow;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(ex - side * 0.4, ey, 2.0, side > 0 ? -1.1 : Math.PI - 1.1, side > 0 ? 1.1 : Math.PI + 1.1);
    ctx.stroke();
  });

  // 2. Sculpted Human Face Silhouette (Cranium -> Cheekbone -> Jawline -> Tapered Chin)
  const jawW = rW * jawRatio;
  const chinW = rW * 0.25;
  const topY = headY - 21;
  const chinY = headY + 21;

  const faceGrad = ctx.createRadialGradient(-rW * 0.28, headY - 7, 3, 0, headY, rW * 1.35);
  faceGrad.addColorStop(0, skin.highlight);
  faceGrad.addColorStop(0.55, skin.base);
  faceGrad.addColorStop(1, skin.shadow);

  ctx.fillStyle = faceGrad;
  ctx.strokeStyle = isFurious ? '#991B1B' : INK_DARK;
  ctx.lineWidth = 2.45;
  ctx.beginPath();
  ctx.moveTo(0, topY);
  ctx.bezierCurveTo(rW * 0.86, topY, rW * 1.02, headY - 12, rW * 0.96, headY - 1);
  ctx.bezierCurveTo(rW * 0.92, headY + 7, jawW * 1.05, headY + 13, jawW, headY + 15.5);
  ctx.quadraticCurveTo(chinW + 2, chinY, 0, chinY);
  ctx.quadraticCurveTo(-(chinW + 2), chinY, -jawW, headY + 15.5);
  ctx.bezierCurveTo(-jawW * 1.05, headY + 13, -rW * 0.92, headY + 7, -rW * 0.96, headY - 1);
  ctx.bezierCurveTo(-rW * 1.02, headY - 12, -rW * 0.86, topY, 0, topY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft cheek warmth & gentle jaw rim shading
  [-1, 1].forEach((side) => {
    const cheekG = ctx.createRadialGradient(
      side * 9.5,
      headY + 5.5,
      0.5,
      side * 9.5,
      headY + 5.5,
      6.2
    );
    cheekG.addColorStop(0, skin.blush);
    cheekG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cheekG;
    ctx.beginPath();
    ctx.arc(side * 9.5, headY + 5.5, 6.2, 0, Math.PI * 2);
    ctx.fill();
  });

  if (isFurious) {
    // Comic anger temple mark
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(9, headY - 13);
    ctx.lineTo(13, headY - 9);
    ctx.moveTo(14, headY - 14);
    ctx.lineTo(12, headY - 8);
    ctx.stroke();
  }

  // Subtle facial stubble for rugged characters
  if (facialHair === 'stubble') {
    ctx.save();
    ctx.fillStyle = 'rgba(30, 18, 12, 0.14)';
    ctx.beginPath();
    ctx.moveTo(-jawW + 2, headY + 8);
    ctx.quadraticCurveTo(0, headY + 23, jawW - 2, headY + 8);
    ctx.quadraticCurveTo(0, headY + 16, -jawW + 2, headY + 8);
    ctx.fill();
    ctx.restore();
  }

  // 3. Layered Eyes & Smooth Natural Blinking
  const eyeX = 6.9;
  const eyeY = headY - 1.5;

  if (isPuppy) {
    [-eyeX, eyeX].forEach((ex) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK_DARK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 5.2, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#1E120C';
      ctx.beginPath();
      ctx.arc(ex, eyeY + 0.3, 4.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex - 1.5, eyeY - 1.6, 1.8, 0, Math.PI * 2);
      ctx.arc(ex + 1.4, eyeY + 1.4, 0.9, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (popOutEyes || isCrying || isDizzy) {
    [-eyeX, eyeX].forEach((ex, i) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK_DARK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 5.6, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const pOffX = isDizzy ? Math.cos(t * 13 + i) * 2.1 : 0;
      const pOffY = isDizzy ? Math.sin(t * 13 + i) * 2.1 : 0;
      ctx.fillStyle = '#3B2314';
      ctx.beginPath();
      ctx.arc(ex + pOffX, eyeY + pOffY, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK_DARK;
      ctx.beginPath();
      ctx.arc(ex + pOffX, eyeY + pOffY, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex + pOffX - 0.8, eyeY + pOffY - 0.8, 0.8, 0, Math.PI * 2);
      ctx.fill();
    });

    if (isCrying || (isChadabaz && isDizzy)) {
      const tearFlow = (t * 18) % 6.5;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 1.0;
      [-eyeX - 0.5, eyeX + 0.5].forEach((tx) => {
        ctx.beginPath();
        ctx.ellipse(tx, eyeY + 8 + tearFlow * 0.45, 2.3, 5.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }

    if (isChadabaz && (isDizzy || isCrying)) {
      // Red slapped cheek + askew sunglasses
      ctx.fillStyle = 'rgba(239, 68, 68, 0.65)';
      ctx.beginPath();
      ctx.ellipse(-10.5, headY + 7.5, 5.8, 3.8, -0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (glasses === 'sunglasses_dark' || glasses === 'sunglasses_gold') {
    const isBusted = expression === 'sweating' || expression === 'nervous';
    // Eyes peeking naturally behind/above sunglasses when shocked or smirking
    if (isEvilSmirk || isBusted) {
      [-eyeX, eyeX].forEach((ex) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(ex, eyeY - 3, 3.8, 2.9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = INK_DARK;
        ctx.beginPath();
        ctx.arc(ex, eyeY - 2.8, 1.7, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  } else if (isBlinking) {
    // Smooth curved closed eyelids + delicate lash fold
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    [-eyeX, eyeX].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, eyeY - 1, 4.2, 0.25, Math.PI - 0.25);
      ctx.stroke();
    });
  } else if (expression === 'happy') {
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 2.3;
    ctx.lineCap = 'round';
    [-eyeX, eyeX].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, eyeY + 2, 4.3, Math.PI + 0.3, -0.3);
      ctx.stroke();
    });
  } else {
    // Detailed almond eyes with upper lid shadow, warm iris, pupil & dual catchlights
    const gazeX = isNervous
      ? Math.sin(t * 4.5 + idleSeed) * 1.9
      : Math.sin(t * 0.9 + idleSeed) * 0.7;
    const gazeY = Math.cos(t * 0.7 + idleSeed) * 0.35;

    [-eyeX, eyeX].forEach((ex) => {
      // Sclera almond
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 4.4, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle upper eyelid shadow inside sclera
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 4.4, 3.6, 0, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = 'rgba(72, 32, 14, 0.16)';
      ctx.fillRect(ex - 5, eyeY - 4.2, 10, 2.2);

      // Iris + Pupil + Specular Glint
      ctx.fillStyle = '#4A2B18';
      ctx.beginPath();
      ctx.arc(ex + gazeX, eyeY + gazeY, 2.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = INK_DARK;
      ctx.beginPath();
      ctx.arc(ex + gazeX, eyeY + gazeY, 1.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex + gazeX - 0.8, eyeY + gazeY - 0.9, 0.82, 0, Math.PI * 2);
      ctx.arc(ex + gazeX + 0.7, eyeY + gazeY + 0.7, 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Crisp upper lash line
      ctx.strokeStyle = INK_DARK;
      ctx.lineWidth = 1.65;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, eyeY + 0.5, 4.3, Math.PI + 0.25, -0.25);
      ctx.stroke();
    });
  }

  // 4. Sculpted Eyebrows
  ctx.fillStyle = hairColor;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.1;
  const talkLift = talkingTimer > 0 ? Math.abs(Math.sin(t * 7.5 + idleSeed)) * 1.3 : 0;
  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.translate(side * eyeX, eyeY - 6.8 - talkLift * 0.7);
    if ((isChadabaz && !isDizzy && !isCrying) || isFurious) {
      ctx.rotate(side * -0.24);
    } else if (isNervous || isPuppy || isCrying) {
      ctx.rotate(side * 0.2);
    } else {
      ctx.rotate(side * -0.05);
    }
    ctx.beginPath();
    ctx.moveTo(-4.8, 0.7);
    ctx.quadraticCurveTo(0, -1.6, 4.8, 0.4);
    ctx.quadraticCurveTo(0, -0.1, -4.8, 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // 5. Contoured Nose (soft bridge shadow + tip highlight)
  ctx.strokeStyle = skin.deepShadow;
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0.4, headY - 2);
  ctx.quadraticCurveTo(2.4, headY + 3.2, 0.6, headY + 5.2);
  ctx.quadraticCurveTo(-1.0, headY + 5.7, -2.0, headY + 4.7);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 240, 224, 0.36)';
  ctx.beginPath();
  ctx.arc(0.4, headY + 3.5, 1.1, 0, Math.PI * 2);
  ctx.fill();

  // 6. Facial Hair (Mustaches & Goatees)
  if (facialHair === 'silver_mustache' || facialHair === 'neat_mustache') {
    const mColor = facialHair === 'silver_mustache' ? '#64748B' : hairColor;
    ctx.fillStyle = mColor;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.0;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(0, headY + 7.4);
      ctx.quadraticCurveTo(side * 4.5, headY + 5.6, side * 7.8, headY + 8.9);
      ctx.quadraticCurveTo(side * 3.5, headY + 9.4, 0, headY + 8.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  } else if (facialHair === 'goatee') {
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.moveTo(-4.5, headY + 15.5);
    ctx.quadraticCurveTo(0, headY + 21.8, 4.5, headY + 15.5);
    ctx.quadraticCurveTo(0, headY + 18, -4.5, headY + 15.5);
    ctx.fill();
  }

  // 7. Subtle Natural Lip-Sync Mouth
  drawNaturalMouth(ctx, {
    x: 0,
    y: headY + 12.2,
    talkingTimer,
    expression,
    isChadabaz,
    lipColor: skin.lip,
    t,
    idleSeed,
  });

  // 8. Spectacles / Sunglasses (drawn cleanly over eyes/nose)
  if (glasses === 'round_specs') {
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.65;
    [-eyeX, eyeX].forEach((ex) => {
      // Soft translucent glass tint & specular shine
      ctx.fillStyle = 'rgba(224, 242, 254, 0.2)';
      ctx.beginPath();
      ctx.arc(ex, eyeY, 5.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(ex - 3.2, eyeY - 2.4);
      ctx.lineTo(ex - 0.8, eyeY - 4.0);
      ctx.stroke();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.65;
    });
    // Bridge & temple arms to ears
    ctx.beginPath();
    ctx.moveTo(-eyeX + 5.7, eyeY - 0.5);
    ctx.quadraticCurveTo(0, eyeY - 2.2, eyeX - 5.7, eyeY - 0.5);
    ctx.moveTo(-eyeX - 5.7, eyeY - 0.5);
    ctx.lineTo(-rW + 1, eyeY - 0.2);
    ctx.moveTo(eyeX + 5.7, eyeY - 0.5);
    ctx.lineTo(rW - 1, eyeY - 0.2);
    ctx.stroke();
  } else if (glasses === 'sunglasses_gold' || glasses === 'sunglasses_dark') {
    ctx.save();
    if (isChadabaz && (isDizzy || isCrying)) {
      ctx.translate(4, 10);
      ctx.rotate(0.42);
    } else if (expression === 'sweating' || expression === 'nervous') {
      ctx.translate(0, 4.2);
    } else if (isEvilSmirk) {
      ctx.translate(0, 1.8);
    }

    const rimColor = glasses === 'sunglasses_gold' ? '#FACC15' : '#64748B';
    const lensGrad = ctx.createLinearGradient(-15, eyeY - 5, 15, eyeY + 5);
    lensGrad.addColorStop(0, '#1E293B');
    lensGrad.addColorStop(0.5, '#0F172A');
    lensGrad.addColorStop(1, '#020617');

    ctx.fillStyle = lensGrad;
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 1.5;
    [-1, 1].forEach((side) => {
      const lx = side > 0 ? 2 : -15.5;
      drawRoundedRect(ctx, lx, eyeY - 4.5, 13.5, 8.2, 2.8);
      ctx.fill();
      ctx.stroke();

      // Diagonal crisp glass shine
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(lx + 2.5, eyeY + 1.8);
      ctx.lineTo(lx + 6.5, eyeY - 2.6);
      ctx.stroke();
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 1.5;
    });

    // Bridge & temple stems
    ctx.beginPath();
    ctx.moveTo(-2, eyeY - 2);
    ctx.lineTo(2, eyeY - 2);
    ctx.moveTo(-15.5, eyeY - 2.5);
    ctx.lineTo(-rW + 1, eyeY - 1);
    ctx.moveTo(15.5, eyeY - 2.5);
    ctx.lineTo(rW - 1, eyeY - 1);
    ctx.stroke();
    ctx.restore();
  }

  // 9. Multi-Layered Sculpted Hair / Caps / Bandana
  const hairGrad = ctx.createLinearGradient(0, headY - 29, 0, headY - 4);
  hairGrad.addColorStop(0, hairHighlight);
  hairGrad.addColorStop(0.55, hairColor);
  hairGrad.addColorStop(1, INK_DARK);
  ctx.fillStyle = hairGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 2.0;

  if (hairStyle === 'para_uncle') {
    // Dignified silver-grey parted elder hair with receding temples
    ctx.beginPath();
    ctx.moveTo(-rW * 0.94, headY - 2);
    ctx.bezierCurveTo(-rW * 1.0, headY - 20, -rW * 0.4, headY - 24, 0, headY - 22.5);
    ctx.bezierCurveTo(rW * 0.4, headY - 24, rW * 1.0, headY - 20, rW * 0.94, headY - 2);
    ctx.quadraticCurveTo(rW * 0.72, headY - 12, 5, headY - 13.5);
    ctx.quadraticCurveTo(-rW * 0.55, headY - 13.5, -rW * 0.94, headY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hairStyle === 'backwards_cap') {
    // Front messy bangs peeking out under backwards cap
    ctx.beginPath();
    ctx.moveTo(-14, headY - 11);
    ctx.lineTo(-9, headY - 5);
    ctx.lineTo(-3, headY - 10);
    ctx.lineTo(3, headY - 5.5);
    ctx.lineTo(11, headY - 11);
    ctx.closePath();
    ctx.fill();
    // Backwards orange/slate cap
    const capGrad = ctx.createLinearGradient(-18, headY - 24, 18, headY - 10);
    capGrad.addColorStop(0, '#FB923C');
    capGrad.addColorStop(1, '#EA580C');
    ctx.fillStyle = capGrad;
    ctx.beginPath();
    ctx.arc(0, headY - 10, rW * 0.96, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Back cap strap & brim pointing left
    ctx.fillStyle = '#1E293B';
    drawRoundedRect(ctx, -rW - 9, headY - 14.5, 13, 5, 2.5);
    ctx.fill();
    ctx.stroke();
  } else if (hairStyle === 'chadabaz_bandana' || hairStyle === 'bandana') {
    const bandColor = hairStyle === 'chadabaz_bandana' ? '#B91C1C' : '#FACC15';
    // Hair top
    ctx.beginPath();
    ctx.arc(0, headY - 7, rW * 0.96, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Bold tied headband
    ctx.fillStyle = bandColor;
    drawRoundedRect(ctx, -rW * 0.96, headY - 16, rW * 1.92, 7.5, 3);
    ctx.fill();
    ctx.stroke();
    // Knot tails on right
    ctx.beginPath();
    ctx.moveTo(rW * 0.9, headY - 13);
    ctx.lineTo(rW + 6, headY - 16);
    ctx.lineTo(rW + 4, headY - 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hairStyle === 'cap') {
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, headY - 10, rW * 0.96, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1E293B';
    drawRoundedRect(ctx, 5, headY - 14, 17, 5, 2.5);
    ctx.fill();
    ctx.stroke();
  } else if (hairStyle === 'police_cap') {
    ctx.fillStyle = '#1E3A8A';
    drawRoundedRect(ctx, -rW * 0.98, headY - 26, rW * 1.96, 13, 4.5);
    ctx.fill();
    ctx.stroke();
    // Visor
    ctx.fillStyle = '#0F172A';
    drawRoundedRect(ctx, -rW * 0.85, headY - 15, rW * 1.7, 4.5, 2);
    ctx.fill();
    ctx.stroke();
    // Gold badge
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, headY - 20, 3.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (hairStyle === 'spiky') {
    ctx.beginPath();
    ctx.moveTo(-rW * 0.92, headY - 5);
    ctx.lineTo(-14, headY - 26);
    ctx.lineTo(-5, headY - 18);
    ctx.lineTo(2, headY - 28);
    ctx.lineTo(10, headY - 18);
    ctx.lineTo(16, headY - 24);
    ctx.lineTo(rW * 0.92, headY - 5);
    ctx.quadraticCurveTo(4, headY - 12, -rW * 0.92, headY - 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hairStyle === 'varsity' || hairStyle === 'blogger_quiff' || hairStyle === 'pomp') {
    // Trendy sculpted college quiff with soft specular strand
    ctx.beginPath();
    ctx.moveTo(-rW * 0.94, headY - 3);
    ctx.bezierCurveTo(-rW * 1.04, headY - 21, -8, headY - 29, 4, headY - 26);
    ctx.bezierCurveTo(16, headY - 25, rW * 1.05, headY - 18, rW * 0.92, headY - 3);
    ctx.quadraticCurveTo(9, headY - 14, -1, headY - 11);
    ctx.quadraticCurveTo(-11, headY - 15, -rW * 0.94, headY - 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hairStyle === 'neta_swept') {
    // Dignified swept-back politician hair with commanding volume
    ctx.beginPath();
    ctx.moveTo(-rW * 0.95, headY - 2);
    ctx.bezierCurveTo(-rW * 1.05, headY - 22, -6, headY - 27, 2, headY - 25.5);
    ctx.bezierCurveTo(14, headY - 26, rW * 1.05, headY - 20, rW * 0.95, headY - 2);
    ctx.quadraticCurveTo(rW * 0.68, headY - 13, 0, headY - 14.5);
    ctx.quadraticCurveTo(-rW * 0.68, headY - 13, -rW * 0.95, headY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hairStyle === 'tourist_blonde') {
    // Sun-kissed golden blonde wavy locks
    ctx.beginPath();
    ctx.moveTo(-rW * 0.98, headY - 1);
    ctx.bezierCurveTo(-rW * 1.12, headY - 24, -4, headY - 31, 6, headY - 27);
    ctx.bezierCurveTo(17, headY - 25, rW * 1.08, headY - 16, rW * 0.95, headY - 1);
    ctx.quadraticCurveTo(10, headY - 13, 2, headY - 8);
    ctx.quadraticCurveTo(-7, headY - 14, -14, headY - 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hairStyle === 'rickshaw_tousled') {
    // Rugged windswept hair with natural front locks
    ctx.beginPath();
    ctx.moveTo(-rW * 0.95, headY - 3);
    ctx.bezierCurveTo(-rW * 0.98, headY - 22, -4, headY - 26, 4, headY - 24);
    ctx.bezierCurveTo(rW * 0.9, headY - 23, rW * 0.98, headY - 15, rW * 0.94, headY - 3);
    ctx.lineTo(8, headY - 11);
    ctx.lineTo(2, headY - 7.5);
    ctx.lineTo(-5, headY - 12);
    ctx.lineTo(-12, headY - 8.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Clean parted schoolboy / office hair
    ctx.beginPath();
    ctx.moveTo(-rW * 0.94, headY - 3);
    ctx.bezierCurveTo(-rW * 0.96, headY - 23, 0, headY - 25, 4, headY - 24);
    ctx.bezierCurveTo(rW * 0.85, headY - 23, rW * 0.98, headY - 15, rW * 0.94, headY - 3);
    ctx.quadraticCurveTo(7, headY - 14, -4, headY - 13);
    ctx.lineTo(-6, headY - 9.5);
    ctx.quadraticCurveTo(-12, headY - 13, -rW * 0.94, headY - 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Glossy hair highlight arc
  if (
    hairStyle !== 'backwards_cap' &&
    hairStyle !== 'cap' &&
    hairStyle !== 'police_cap'
  ) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-2, headY - 14, rW * 0.55, Math.PI + 0.4, -0.5);
    ctx.stroke();
  }

  // Sweat drops when nervous
  if (isNervous || isPuppy) {
    const dropY = (t * 25) % 9;
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(rW - 1, headY - 10 + dropY, 2.3, 4.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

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
    {
      dx: -54,
      dy: -2,
      s: 0.72,
      shirt: { top: '#FB923C', mid: '#EA580C', shadow: '#9A3412', collar: '#FACC15' },
      hair: '#1E1B29',
      hairHi: '#475569',
      style: 'spiky' as const,
      skin: SKIN_PALETTES.medium,
      glasses: 'sunglasses_dark' as const,
    },
    {
      dx: 52,
      dy: -2,
      s: 0.72,
      shirt: { top: '#F472B6', mid: '#DB2777', shadow: '#831843', collar: '#FDE047' },
      hair: '#312E81',
      hairHi: '#6366F1',
      style: 'cap' as const,
      skin: SKIN_PALETTES.warm,
      glasses: 'sunglasses_gold' as const,
    },
    {
      dx: -20,
      dy: 4,
      s: 0.78,
      shirt: { top: '#38BDF8', mid: '#0284C7', shadow: '#075985', collar: '#FACC15' },
      hair: '#0F172A',
      hairHi: '#475569',
      style: 'pomp' as const,
      skin: SKIN_PALETTES.tan,
      glasses: 'sunglasses_gold' as const,
    },
    {
      dx: 18,
      dy: 5,
      s: 0.8,
      shirt: { top: '#F87171', mid: '#DC2626', shadow: '#7F1D1D', collar: '#FDE047' },
      hair: '#1E1B29',
      hairHi: '#475569',
      style: 'bandana' as const,
      skin: SKIN_PALETTES.medium,
      glasses: 'sunglasses_dark' as const,
    },
  ];

  const isEmbarrassed =
    char.expression === 'sweating' ||
    char.expression === 'nervous' ||
    char.expression === 'crying';
  const isSmugWin = char.expression === 'happy';
  const isWalking = char.phase === 'walking_in' || char.phase === 'walking_out';

  members.forEach((m, idx) => {
    const seed = char.idleSeed + idx * 1.9;
    const breath = Math.sin(t * 2.2 + seed);
    const sway = isWalking ? 0 : Math.sin(t * 1.3 + seed) * 1.4;
    const swaggerBob = isWalking
      ? Math.abs(Math.sin(char.walkPhase + idx * 0.9)) * 6.5
      : isEmbarrassed
      ? Math.sin(t * 16 + idx) * 0.9
      : breath * 1.5;

    ctx.save();
    ctx.translate(char.x + m.dx * scale + sway, groundY + m.dy * scale - swaggerBob);
    ctx.scale(scale * m.s, scale * m.s);

    if (!isEmbarrassed && !isWalking) {
      ctx.rotate(Math.sin(t * 1.5 + seed) * 0.025);
    }

    const sleeveColors = drawSculptedTorso(
      ctx,
      'boro_bhai_swag',
      44,
      idx,
      breath,
      t,
      seed,
      m.shirt
    );
    drawNeckAndChinShadow(ctx, m.skin, 7.2, -84);

    // Articulated Idle / Swagger Arms
    const armIdleL = Math.sin(t * 1.8 + seed) * 0.07;
    const armIdleR = Math.sin(t * 1.9 + seed + 1.1) * 0.08;
    const talkGest = char.talkingTimer > 0 && idx >= 2 ? Math.sin(t * 5.2 + idx) * 0.18 : 0;

    drawArticulatedArmAndHand(ctx, {
      sx: -21.5,
      sy: -51 - breath * 0.9,
      upperAngle: isEmbarrassed ? -0.18 : -0.24 + armIdleL,
      elbowBend: isEmbarrassed ? 0.35 : 0.48 + armIdleL * 0.6,
      upperLen: 15,
      foreLen: 13.5,
      skin: m.skin,
      sleeveColors: { top: sleeveColors.sleeveTop, mid: sleeveColors.sleeveMid, shade: sleeveColors.sleeveShade },
      side: -1,
      handPose: isEmbarrassed ? 'relaxed' : 'gesture',
    });

    drawArticulatedArmAndHand(ctx, {
      sx: 21.5,
      sy: -51 - breath * 0.9,
      upperAngle: isSmugWin ? -0.95 + Math.sin(t * 8 + idx) * 0.2 : 0.24 + armIdleR + talkGest,
      elbowBend: isSmugWin ? -0.65 : -0.58 - talkGest * 0.9,
      upperLen: 15,
      foreLen: 13.5,
      skin: m.skin,
      sleeveColors: { top: sleeveColors.sleeveTop, mid: sleeveColors.sleeveMid, shade: sleeveColors.sleeveShade },
      side: 1,
      handPose: isSmugWin ? 'fist' : char.talkingTimer > 0 && idx >= 2 ? 'gesture' : 'relaxed',
      hasWatch: idx === 2 || idx === 3,
    });

    const headTilt = Math.sin(t * 1.05 + seed) * 0.038 + (char.talkingTimer > 0 && idx >= 2 ? Math.sin(t * 4.5 + idx) * 0.04 : 0);
    drawSculptedHumanHead(ctx, {
      headY: -84,
      rW: 18.5,
      jawRatio: 0.68,
      skin: m.skin,
      hairColor: m.hair,
      hairHighlight: m.hairHi,
      hairStyle: m.style,
      glasses: m.glasses,
      facialHair: idx === 3 ? 'goatee' : 'none',
      expression: char.expression,
      isBlinking: char.isBlinking,
      popOutEyes: false,
      talkingTimer: idx >= 2 ? char.talkingTimer : 0,
      isChadabaz: false,
      headTilt,
      t,
      idleSeed: seed,
    });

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

  const seed = char.idleSeed ?? 1.7;
  const variant = char.lookVariant ?? 0;
  const archetype = resolveOutfitArchetype(char);
  const isFurious = char.expression === 'angry';
  const skin = resolveSkinPalette(persona, isFurious);
  const isBulky = persona === 'chadabaz' || persona === 'neta_chadabaz';
  const isYouth = persona === 'school_kid' || persona === 'disguised_kid';
  const torsoW = isBulky ? 56 : isYouth ? 45 : 49;

  // Continuous lifelike idle motion (breathing, subtle sway, grounded shift)
  const isWalking = char.phase === 'walking_in' || char.phase === 'walking_out';
  const isHappyBounce = char.phase === 'reacting' && char.expression === 'happy';
  const breath = Math.sin(t * 2.1 + seed);
  const idleSwayX = isWalking ? 0 : Math.sin(t * 1.15 + seed) * 1.7;
  const bodyLean = isWalking ? 0 : Math.sin(t * 1.15 + seed) * 0.018;

  const walkBob = isWalking
    ? Math.abs(Math.sin(char.walkPhase)) * (char.scaredRun ? 10.5 : 5.5)
    : isHappyBounce
    ? Math.abs(Math.sin(t * 12)) * 10
    : char.expression === 'sweating' || char.expression === 'crying'
    ? Math.sin(t * 18) * 1.1
    : breath * 1.4;

  ctx.save();
  ctx.translate(char.x + idleSwayX, groundY - walkBob);
  ctx.scale(scale, scale);

  if (char.slapRecoil > 0) {
    ctx.translate(0, -45);
    ctx.rotate(char.slapRecoil * 0.34);
    ctx.translate(0, 45);
  } else if (bodyLean !== 0) {
    ctx.rotate(bodyLean);
  }

  // Foreign Tourist: Colorful Travel Backpack visible behind shoulders
  if (persona === 'foreign_tourist') {
    ctx.fillStyle = '#EA580C';
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 2.0;
    drawRoundedRect(ctx, -torsoW / 2 - 7, -56 - breath * 0.8, 12, 34, 5);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, torsoW / 2 - 5, -56 - breath * 0.8, 12, 34, 5);
    ctx.fill();
    ctx.stroke();
    // Rolled sleeping mat / bottle on backpack side
    ctx.fillStyle = '#FACC15';
    drawRoundedRect(ctx, -torsoW / 2 - 8, -50, 7, 14, 3);
    ctx.fill();
    ctx.stroke();
  }

  // 1. Torso & Neck
  const sleeveColors = drawSculptedTorso(
    ctx,
    archetype,
    torsoW,
    persona === 'chadabaz' ? 99 : variant,
    breath,
    t,
    seed
  );
  drawNeckAndChinShadow(ctx, skin, isBulky ? 9.2 : isYouth ? 7.2 : 8.2, -85);

  // 2. Articulated Left & Right Arms + Hands + Held Props
  const isTalking = char.talkingTimer > 0;
  const armBreathL = Math.sin(t * 1.75 + seed) * 0.06;
  const armBreathR = Math.sin(t * 1.85 + seed + 1.2) * 0.065;
  const talkWaveL = isTalking ? Math.sin(t * 4.4 + seed) * 0.12 : 0;
  const talkWaveR = isTalking ? Math.sin(t * 5.1 + seed + 0.7) * 0.16 : 0;

  const hasLeftProp = persona === 'viral_food_blogger' || persona === 'corporate_boss';
  const hasRightProp =
    char.showIdCard ||
    char.showCashInHand ||
    persona === 'good_blogger' ||
    persona === 'arrogant_youtuber' ||
    Boolean(char.showFoodProp);
  const isAggressiveBully =
    (persona === 'chadabaz' ||
      (persona === 'neta_chadabaz' && !char.encounter.isFriendlyNetaBluff)) &&
    char.expression !== 'dizzy';

  const leftUpperAng = char.scaredRun
    ? -1.6 + Math.sin(t * 18) * 0.3
    : persona === 'viral_food_blogger'
    ? -0.58 + armBreathL * 0.5
    : persona === 'corporate_boss'
    ? -0.18 + armBreathL * 0.3
    : -0.22 + armBreathL - talkWaveL * 0.5;
  const leftElbowBend = char.scaredRun
    ? -0.5
    : persona === 'viral_food_blogger'
    ? 1.32 + Math.sin(t * 2.2 + seed) * 0.05
    : persona === 'corporate_boss'
    ? 0.25
    : isTalking
    ? 0.62 + talkWaveL
    : 0.42 + armBreathL * 0.7;

  const drawLeftHeldProp =
    persona === 'viral_food_blogger'
      ? () => {
          // Extended Selfie Stick + Smartphone with live REC dot!
          ctx.save();
          ctx.translate(1, 2);
          ctx.rotate(0.85);
          ctx.fillStyle = '#334155';
          ctx.strokeStyle = INK_DARK;
          ctx.lineWidth = 1.6;
          drawRoundedRect(ctx, -1.6, -32, 3.2, 36, 1.5);
          ctx.fill();
          ctx.stroke();

          // Smartphone holder + horizontal phone screen
          drawRoundedRect(ctx, -9.5, -45, 19, 13, 2.8);
          ctx.fillStyle = '#0F172A';
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#38BDF8';
          drawRoundedRect(ctx, -7.5, -43, 15, 9, 1.5);
          ctx.fill();
          if (Math.sin(t * 8) > -0.35) {
            ctx.fillStyle = '#EF4444';
            ctx.beginPath();
            ctx.arc(-5, -40.5, 1.6, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      : persona === 'corporate_boss'
      ? () => {
          // Executive Leather Briefcase with brass clasp!
          ctx.save();
          ctx.translate(0, 7);
          ctx.rotate(-0.12);
          ctx.strokeStyle = INK_DARK;
          ctx.lineWidth = 1.7;
          // Handle
          ctx.beginPath();
          ctx.arc(0, -1, 4.5, Math.PI, 0);
          ctx.stroke();
          // Briefcase body
          const bGrad = ctx.createLinearGradient(-12, 0, 12, 16);
          bGrad.addColorStop(0, '#78350F');
          bGrad.addColorStop(1, '#451A03');
          ctx.fillStyle = bGrad;
          drawRoundedRect(ctx, -12, 0, 24, 16, 3);
          ctx.fill();
          ctx.stroke();
          // Brass buckle
          ctx.fillStyle = '#FACC15';
          drawRoundedRect(ctx, -2.5, 4.5, 5, 3.2, 1);
          ctx.fill();
          ctx.restore();
        }
      : undefined;

  drawArticulatedArmAndHand(ctx, {
    sx: -torsoW / 2 + 1,
    sy: -52 - breath * 0.9,
    upperAngle: leftUpperAng,
    elbowBend: leftElbowBend,
    skin,
    sleeveColors: {
      top: sleeveColors.sleeveTop,
      mid: sleeveColors.sleeveMid,
      shade: sleeveColors.sleeveShade,
    },
    longSleeve:
      archetype === 'panjabi' ||
      archetype === 'office_smart' ||
      archetype === 'disguised_hoodie' ||
      archetype === 'neta_koti' ||
      archetype === 'corporate_suit',
    side: -1,
    handPose: hasLeftProp
      ? 'grip'
      : isAggressiveBully
      ? 'fist'
      : isTalking
      ? 'gesture'
      : 'relaxed',
    drawHeldProp: drawLeftHeldProp,
  });

  const rightUpperAng = char.scaredRun
    ? 1.6 - Math.sin(t * 18) * 0.3
    : hasRightProp
    ? 0.42 + armBreathR * 0.5
    : char.expression === 'happy'
    ? 0.52 + Math.sin(t * 8) * 0.14
    : isAggressiveBully
    ? 0.36 + armBreathR
    : 0.22 + armBreathR + talkWaveR * 0.5;

  const rightElbowBend = char.scaredRun
    ? 0.5
    : hasRightProp
    ? -1.42 + Math.sin(t * 2.4 + seed) * 0.05
    : char.expression === 'happy'
    ? -1.15 + Math.sin(t * 8) * 0.12
    : isTalking
    ? -0.78 - talkWaveR
    : -0.45 - armBreathR * 0.7;

  const drawHeldProp = hasRightProp
    ? () => {
        if (char.showCashInHand && !char.showFoodProp) {
          // Crisp Bangladeshi 500 Taka Note pulled from pocket!
          ctx.save();
          ctx.translate(1, 2);
          ctx.rotate(-0.85 + Math.sin(t * 4) * 0.06);
          ctx.fillStyle = '#DCFCE7';
          ctx.strokeStyle = '#15803D';
          ctx.lineWidth = 1.6;
          drawRoundedRect(ctx, -14, -7, 26, 13, 2.5);
          ctx.fill();
          ctx.stroke();
          // Second peeking note behind
          ctx.fillStyle = '#BBF7D0';
          drawRoundedRect(ctx, -12, -10, 24, 11, 2.2);
          ctx.fill();
          ctx.stroke();
          // Golden security stripe + ৳500 badge
          ctx.fillStyle = '#166534';
          ctx.font = `bold 8.5px ${BN_FONT_STACK}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('৳৫০০', 0, -4);
          ctx.restore();
        } else if (char.showIdCard) {
          ctx.save();
          ctx.translate(-1, 3);
          ctx.rotate(-0.92);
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
        } else if (persona === 'good_blogger') {
          ctx.save();
          ctx.translate(-1, 3);
          ctx.rotate(-0.95);
          ctx.fillStyle = '#1E293B';
          ctx.strokeStyle = '#0F172A';
          ctx.lineWidth = 1.7;
          drawRoundedRect(ctx, -12, -9, 24, 17, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#38BDF8';
          ctx.strokeStyle = '#E2E8F0';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(1, 0, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (Math.sin(t * 7) > -0.3) {
            ctx.fillStyle = '#EF4444';
            ctx.beginPath();
            ctx.arc(-8, -5, 2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        } else if (persona === 'arrogant_youtuber') {
          ctx.save();
          ctx.translate(-1, 2);
          ctx.rotate(-0.9);
          ctx.fillStyle = '#0F172A';
          ctx.strokeStyle = '#FACC15';
          ctx.lineWidth = 1.7;
          drawRoundedRect(ctx, -7, -13, 14, 24, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#38BDF8';
          drawRoundedRect(ctx, -5, -10, 10, 17, 1.5);
          ctx.fill();
          ctx.restore();
        } else if (char.showFoodProp === 'tea_cup') {
          ctx.save();
          ctx.translate(-2, 4);
          ctx.rotate(-1.0);
          ctx.fillStyle = '#B45309';
          ctx.strokeStyle = INK_DARK;
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.moveTo(-7, -7);
          ctx.lineTo(7, -7);
          ctx.lineTo(5, 8);
          ctx.lineTo(-5, 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FDE68A';
          ctx.beginPath();
          ctx.ellipse(0, -7, 7, 2.4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = '#FACC15';
          ctx.lineWidth = 1.7;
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
          ctx.translate(-2, 5);
          ctx.rotate(-1.0);
          ctx.fillStyle = '#F8FAFC';
          ctx.strokeStyle = INK_DARK;
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.ellipse(0, 4, 13, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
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
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.quadraticCurveTo(Math.sin(t * 10) * 3, -16, -Math.sin(t * 10) * 2, -22);
          ctx.stroke();
          ctx.restore();
        }
      }
    : undefined;

  drawArticulatedArmAndHand(ctx, {
    sx: torsoW / 2 - 1,
    sy: -52 - breath * 0.9,
    upperAngle: rightUpperAng,
    elbowBend: rightElbowBend,
    skin,
    sleeveColors: {
      top: sleeveColors.sleeveTop,
      mid: sleeveColors.sleeveMid,
      shade: sleeveColors.sleeveShade,
    },
    longSleeve:
      archetype === 'panjabi' ||
      archetype === 'office_smart' ||
      archetype === 'disguised_hoodie' ||
      archetype === 'neta_koti' ||
      archetype === 'corporate_suit',
    side: 1,
    handPose: hasRightProp
      ? 'grip'
      : isAggressiveBully
      ? 'fist'
      : isTalking
      ? 'gesture'
      : 'relaxed',
    hasWatch:
      persona === 'office_worker' ||
      persona === 'arrogant_youtuber' ||
      persona === 'chadabaz' ||
      persona === 'corporate_boss' ||
      persona === 'neta_chadabaz',
    drawHeldProp,
  });

  // 3. Sculpted Human Head, Hair, Glasses & Natural Lip-Sync
  let hairColor = '#1E1B29';
  let hairHighlight = '#475569';
  let hairStyle: Parameters<typeof drawSculptedHumanHead>[1]['hairStyle'] = 'office_neat';
  let glasses: Parameters<typeof drawSculptedHumanHead>[1]['glasses'] = 'none';
  let facialHair: Parameters<typeof drawSculptedHumanHead>[1]['facialHair'] = 'none';

  if (persona === 'para_uncle') {
    hairColor = '#94A3B8';
    hairHighlight = '#E2E8F0';
    hairStyle = 'para_uncle';
    glasses = 'round_specs';
    facialHair = 'silver_mustache';
  } else if (persona === 'school_kid') {
    hairStyle = archetype === 'school_uniform' ? 'school_kid' : 'varsity';
  } else if (persona === 'disguised_kid') {
    hairStyle = 'backwards_cap';
  } else if (persona === 'office_worker') {
    hairStyle = 'office_neat';
    facialHair = 'neat_mustache';
  } else if (persona === 'good_blogger' || persona === 'viral_food_blogger') {
    hairStyle = 'blogger_quiff';
    if (persona === 'viral_food_blogger') {
      facialHair = 'stubble';
    }
  } else if (persona === 'neta_chadabaz') {
    hairStyle = 'neta_swept';
    glasses = char.encounter.isFriendlyNetaBluff ? 'none' : 'sunglasses_dark';
    facialHair = 'neat_mustache';
  } else if (persona === 'corporate_boss') {
    hairStyle = 'office_neat';
    glasses = 'round_specs';
    facialHair = 'stubble';
  } else if (persona === 'foreign_tourist') {
    hairColor = '#D97706';
    hairHighlight = '#FDE047';
    hairStyle = 'tourist_blonde';
    glasses = 'sunglasses_gold';
  } else if (persona === 'arrogant_youtuber') {
    hairStyle = 'pomp';
    glasses = 'sunglasses_gold';
    facialHair = 'stubble';
  } else if (persona === 'chadabaz') {
    hairStyle = 'chadabaz_bandana';
    glasses = 'sunglasses_dark';
    facialHair = 'goatee';
  }

  const headTilt =
    Math.sin(t * 0.95 + seed) * 0.032 +
    (isTalking ? Math.sin(t * 4.6 + seed) * 0.038 : 0);

  drawSculptedHumanHead(ctx, {
    headY: -85,
    rW: isBulky ? 21 : isYouth ? 18 : 19.5,
    jawRatio: isBulky ? 0.75 : isYouth ? 0.58 : 0.66,
    skin,
    hairColor,
    hairHighlight,
    hairStyle,
    glasses,
    facialHair,
    expression: char.expression,
    isBlinking: char.isBlinking,
    popOutEyes: char.popOutEyes,
    talkingTimer: char.talkingTimer,
    isChadabaz:
      persona === 'chadabaz' ||
      (persona === 'neta_chadabaz' && !char.encounter.isFriendlyNetaBluff),
    headTilt,
    t,
    idleSeed: seed,
  });

  // 4. Dizzy Spinning 4-Point Stars & Little Birds over Chadabaz's head!
  if (char.expression === 'dizzy') {
    ctx.save();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.ellipse(0, -114, 32, 8.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    for (let s = 0; s < 5; s++) {
      const ang = t * 6.2 + (s * Math.PI * 2) / 5;
      const sx = Math.cos(ang) * 32;
      const sy = -114 + Math.sin(ang) * 8.5;
      ctx.save();
      ctx.translate(sx, sy);
      if (s % 2 === 0) {
        ctx.rotate(t * 5 + s);
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = INK_DARK;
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
        ctx.strokeStyle = INK_DARK;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.8, 3.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.moveTo(5, -1);
        ctx.lineTo(9, 0.5);
        ctx.lineTo(5, 2);
        ctx.closePath();
        ctx.fill();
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
  const isMoving = officer.phase !== 'arresting';
  const breath = Math.sin(t * 2.4 + 3.1);
  const bob = isMoving ? Math.abs(Math.sin(officer.walkPhase)) * 5 : breath * 1.4;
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

  const skin = SKIN_PALETTES.tan;
  const sleeveColors = drawSculptedTorso(ctx, 'police_uniform', 48, 0, breath, t, 3.1);
  drawNeckAndChinShadow(ctx, skin, 8.2, -84);

  drawArticulatedArmAndHand(ctx, {
    sx: -23,
    sy: -51 - breath * 0.9,
    upperAngle: -0.25 + Math.sin(t * 2 + 1) * 0.05,
    elbowBend: 0.45,
    skin,
    sleeveColors: {
      top: sleeveColors.sleeveTop,
      mid: sleeveColors.sleeveMid,
      shade: sleeveColors.sleeveShade,
    },
    side: -1,
    handPose: 'fist',
  });

  drawArticulatedArmAndHand(ctx, {
    sx: 23,
    sy: -51 - breath * 0.9,
    upperAngle: 0.55 + Math.sin(t * 3.5) * 0.06,
    elbowBend: -0.95,
    skin,
    sleeveColors: {
      top: sleeveColors.sleeveTop,
      mid: sleeveColors.sleeveMid,
      shade: sleeveColors.sleeveShade,
    },
    side: 1,
    handPose: 'grip',
    drawHeldProp: () => {
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(4, 3, 5.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(13, 7, 5.5, 0, Math.PI * 2);
      ctx.stroke();
    },
  });

  const officerBlink = (t % 3.6) > 3.46;
  drawSculptedHumanHead(ctx, {
    headY: -84,
    rW: 19,
    jawRatio: 0.72,
    skin,
    hairColor: '#1E1B29',
    hairHighlight: '#475569',
    hairStyle: 'police_cap',
    glasses: 'none',
    facialHair: 'neat_mustache',
    expression: 'angry',
    isBlinking: officerBlink,
    popOutEyes: false,
    talkingTimer: officer.shoutVisible && officer.shoutTimer > 0 ? 1 : 0,
    isChadabaz: false,
    headTilt: Math.sin(t * 1.6) * 0.025,
    t,
    idleSeed: 3.1,
  });

  if (officer.shoutVisible && officer.shoutTimer > 0) {
    const policeLine = 'অ্যাই চান্দাবাজ! হাত উপরে তোল—চল থানায় চল হিরো!';
    ctx.font = `700 11px ${BN_FONT_STACK}`;
    const pLines = wrapTextLines(ctx, policeLine, 176);
    const pLineH = 15;
    const pbW = 196;
    const pbH = Math.max(32, pLines.length * pLineH + 14);
    const pbY = -118 - pbH;

    ctx.fillStyle = INK_DARK;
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

  const fontSize = isCompact ? 13.5 : 15;
  ctx.font = `700 ${fontSize}px ${BN_FONT_STACK}`;
  const lines = wrapTextLines(ctx, char.speechBn, bw - 34);
  const lineH = isCompact ? 19 : 21;
  const headerH = 26;
  const bh = headerH + lines.length * lineH + 14;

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
  ctx.fillStyle = isDanger ? '#FEF2F2' : char.expression === 'happy' ? '#ECFDF5' : '#FFFDF7';
  ctx.beginPath();
  ctx.moveTo(tailX - 9, by + bh - 2);
  ctx.lineTo(tailX, by + bh + 10);
  ctx.lineTo(tailX + 9, by + bh - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const showReplayBtn = Boolean(char.canReplayVoice) && char.phase === 'interacting';

  // "আবার শুনুন (Replay Voice)" Badge Button on top-right of speech bubble (ONLY if matching MP3 voice exists)
  const rW = isCompact ? 98 : 110;
  const rH = 23;
  const rX = bx + bw - rW - 10;
  const rY = by + 6;

  // Character Name, Role & Expression Emoji Subheader (safely truncated before Replay button when visible)
  ctx.fillStyle = isDanger ? '#DC2626' : '#B45309';
  ctx.font = `700 ${isCompact ? 11.5 : 12.5}px ${BN_FONT_STACK}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const maxHeaderW = showReplayBtn ? bw - rW - 34 : bw - 32;
  const emojiHint = char.encounter.expressionEmoji ? `${char.encounter.expressionEmoji} ` : '';
  let headerLabel = `${emojiHint}${char.encounter.nameBn} · ${char.encounter.roleLabelBn}`;
  if (ctx.measureText(headerLabel).width > maxHeaderW) {
    while (headerLabel.length > 4 && ctx.measureText(headerLabel + '…').width > maxHeaderW) {
      headerLabel = headerLabel.slice(0, -1);
    }
    headerLabel += '…';
  }
  ctx.fillText(headerLabel, bx + 16, by + 9);

  if (showReplayBtn) {
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, rX, rY, rW, rH, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1F1915';
    ctx.font = `700 ${isCompact ? 10.5 : 11.5}px ${BN_FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🔊 আবার শুনুন', rX + rW / 2, rY + rH / 2 + 0.5);
  }

  // Large Bengali Speech Dialogue (crisp natural kerning — no fillText maxWidth squashing)
  ctx.fillStyle = isDanger ? '#7F1D1D' : '#1F1915';
  ctx.font = `700 ${fontSize}px ${BN_FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  lines.forEach((line, idx) => {
    ctx.fillText(line, bx + bw / 2, by + 32 + idx * lineH);
  });

  ctx.restore();
  return {
    bubbleRect: { x: bx, y: by, w: bw, h: bh },
    replayBtnRect: showReplayBtn ? { x: rX, y: rY, w: rW, h: rH } : null,
  };
}

function drawCharacterOverheadTimer(
  ctx: CanvasRenderingContext2D,
  char: ActiveCharacter,
  canvasWidth: number,
  groundY: number,
  charScale: number,
  bubbleBottomY: number,
  leftSec: number,
  maxSec: number,
  isTwist: boolean,
  t: number
) {
  const ratio = Math.max(0, Math.min(1, maxSec > 0 ? leftSec / maxSec : 0));
  const barW = isTwist ? 138 : 118;
  const barH = 15;
  const cx = Math.max(barW / 2 + 12, Math.min(canvasWidth - barW / 2 - 12, char.x));
  // Position directly above character's head, without colliding with the speech bubble
  const headCrownY = groundY - 115 * charScale;
  const bx = cx - barW / 2;
  const by = Math.max(bubbleBottomY + 2, headCrownY - 21);

  const isUrgent = isTwist || ratio <= 0.34;
  const pulse = isUrgent ? 0.5 + 0.5 * Math.sin(t * 18) : 0;

  ctx.save();

  // Comic drop shadow
  ctx.fillStyle = '#1A0F0A';
  drawRoundedRect(ctx, bx + 2, by + 2, barW, barH, 6);
  ctx.fill();

  // Dark track background
  ctx.fillStyle = isUrgent ? '#450A0A' : '#0F172A';
  ctx.strokeStyle = isUrgent && pulse > 0.45 ? '#FACC15' : '#1A0F0A';
  ctx.lineWidth = 2.2;
  drawRoundedRect(ctx, bx, by, barW, barH, 6);
  ctx.fill();
  ctx.stroke();

  // Rapidly shrinking progress fill
  const fillW = Math.max(0, (barW - 4) * ratio);
  if (fillW > 2) {
    const fillColor = isUrgent
      ? '#EF4444'
      : ratio <= 0.6
      ? '#F59E0B'
      : '#10B981';
    ctx.fillStyle = fillColor;
    drawRoundedRect(ctx, bx + 2, by + 2, fillW, barH - 4, 4);
    ctx.fill();

    // Gloss highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    drawRoundedRect(ctx, bx + 2, by + 2, fillW, (barH - 4) * 0.45, 3);
    ctx.fill();
  }

  // Crisp countdown label inside bar
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 10px "JetBrains Mono", ${BN_FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2.8;
  const labelText = isTwist
    ? `🛑 ${leftSec.toFixed(1)}s!`
    : `⏱ ${leftSec.toFixed(1)}s`;
  ctx.strokeText(labelText, cx, by + barH / 2 + 0.5);
  ctx.fillText(labelText, cx, by + barH / 2 + 0.5);

  ctx.restore();
}

function drawRushHourBanner(
  ctx: CanvasRenderingContext2D,
  width: number,
  roofTopY: number,
  isCompact: boolean,
  t: number
) {
  ctx.save();
  const pulse = 0.85 + 0.15 * Math.sin(t * 10);
  const bw = isCompact ? 148 : 168;
  const bh = 22;
  const bx = width - bw - 10;
  const by = Math.max(44, roofTopY - 12);

  ctx.translate(bx + bw / 2, by + bh / 2);
  ctx.scale(pulse, pulse);

  ctx.fillStyle = '#1A0F0A';
  drawRoundedRect(ctx, -bw / 2 + 2, -bh / 2 + 2, bw, bh, 7);
  ctx.fill();

  const grad = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
  grad.addColorStop(0, '#DC2626');
  grad.addColorStop(0.5, '#F97316');
  grad.addColorStop(1, '#DC2626');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, -bw / 2, -bh / 2, bw, bh, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FEF9C3';
  ctx.font = `800 ${isCompact ? 11 : 12}px "Fredoka", ${BN_FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('⚡ RUSH HOUR! ⚡', 0, 1);

  ctx.restore();
}

function drawMamaShoutBanner(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frontLipY: number,
  text: string,
  mamaMood: MamaMood,
  isCompact: boolean,
  t: number
): number {
  const isAngry = mamaMood === 'angry';
  ctx.save();
  const bw = Math.min(width - 24, 444);
  const fullText = `মামা: "${text}"`;
  const fontSize = isCompact ? 12.5 : 13.5;
  ctx.font = `700 ${fontSize}px ${BN_FONT_STACK}`;
  const textAreaLeft = 48;
  const textAreaRightPad = 14;
  const lines = wrapTextLines(ctx, fullText, bw - textAreaLeft - textAreaRightPad);
  const lineH = isCompact ? 18 : 20;
  const bh = Math.max(58, lines.length * lineH + 22);
  const bx = (width - bw) / 2;
  const bounce = Math.sin(t * (isAngry ? 12 : 6)) * 1.8;
  const apronCenterY = frontLipY + Math.max(18, (height - frontLipY - bh) * 0.34);
  const by = Math.min(apronCenterY, height - bh - 22) + bounce;

  ctx.fillStyle = '#1A0F0A';
  drawRoundedRect(ctx, bx + 4, by + 4, bw, bh, 14);
  ctx.fill();

  ctx.fillStyle = isAngry ? '#B91C1C' : '#065F46';
  ctx.strokeStyle = isAngry ? '#FACC15' : '#6EE7B7';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, bx, by, bw, bh, 14);
  ctx.fill();
  ctx.stroke();

  const faceX = bx + 27;
  const faceY = by + bh / 2;
  // Mama's sculpted mini portrait badge with soft shading & natural lip cadence
  const mamaGrad = ctx.createRadialGradient(faceX - 4, faceY - 5, 2, faceX, faceY, 16);
  if (isAngry) {
    mamaGrad.addColorStop(0, '#FCA5A5');
    mamaGrad.addColorStop(0.55, '#F87171');
    mamaGrad.addColorStop(1, '#DC2626');
  } else {
    mamaGrad.addColorStop(0, '#EFBA93');
    mamaGrad.addColorStop(0.55, '#D99466');
    mamaGrad.addColorStop(1, '#B46D41');
  }
  ctx.fillStyle = mamaGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(faceX, faceY - 14.5);
  ctx.bezierCurveTo(faceX + 12, faceY - 14.5, faceX + 14.5, faceY - 4, faceX + 13.5, faceY + 3);
  ctx.quadraticCurveTo(faceX + 10, faceY + 14, faceX, faceY + 15);
  ctx.quadraticCurveTo(faceX - 10, faceY + 14, faceX - 13.5, faceY + 3);
  ctx.bezierCurveTo(faceX - 14.5, faceY - 4, faceX - 12, faceY - 14.5, faceX, faceY - 14.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mama's hair + trimmed mustache
  ctx.fillStyle = '#1E1B29';
  ctx.beginPath();
  ctx.arc(faceX, faceY - 5.5, 12.2, Math.PI + 0.15, -0.15);
  ctx.fill();

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.ellipse(faceX - 3.2, faceY + 3.2, 3.6, 1.3, -0.15, 0, Math.PI * 2);
  ctx.ellipse(faceX + 3.2, faceY + 3.2, 3.6, 1.3, 0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK_DARK;
  ctx.fillStyle = INK_DARK;
  if (isAngry) {
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(faceX - 8, faceY - 6);
    ctx.lineTo(faceX - 2, faceY - 3.2);
    ctx.moveTo(faceX + 8, faceY - 6);
    ctx.lineTo(faceX + 2, faceY - 3.2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(faceX - 4.5, faceY - 1, 1.8, 0, Math.PI * 2);
    ctx.arc(faceX + 4.5, faceY - 1, 1.8, 0, Math.PI * 2);
    ctx.fill();

    const mOpen = 1.6 + Math.abs(Math.sin(t * 11)) * 1.8;
    ctx.fillStyle = '#6B1D1D';
    ctx.beginPath();
    ctx.ellipse(faceX, faceY + 7.5, 4.6, mOpen, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(faceX - 4.5, faceY - 1, 2.8, Math.PI + 0.3, -0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(faceX + 4.5, faceY - 1, 2.8, Math.PI + 0.3, -0.3);
    ctx.stroke();

    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.arc(faceX, faceY + 5.5, 5.2, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = isAngry ? '#FEF08A' : '#ECFDF5';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = by + bh / 2 - ((lines.length - 1) * lineH) / 2;
  const textCenterX = bx + textAreaLeft + (bw - textAreaLeft - textAreaRightPad) / 2;
  lines.forEach((line, idx) => {
    ctx.fillText(line, textCenterX, startY + idx * lineH);
  });
  ctx.restore();
  return by + bh;
}

function drawMoralBanner(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  _counterTopY: number,
  frontLipY: number,
  _bottomReservePx: number,
  desiredTopY: number,
  isButtonsVisible: boolean,
  text: string,
  isCompact: boolean
) {
  if (isButtonsVisible) return;
  ctx.save();
  const bw = Math.min(width - 28, 436);
  ctx.font = `700 ${isCompact ? 11.5 : 12.5}px ${BN_FONT_STACK}`;
  const lines = wrapTextLines(ctx, `শিক্ষা: ${text}`, bw - 28).slice(0, 2);
  const lineH = isCompact ? 16 : 18;
  const bh = lines.length * lineH + 16;
  const by = Math.max(frontLipY + 8, Math.min(desiredTopY, height - bh - 14));
  if (by + bh > height - 8) {
    ctx.restore();
    return;
  }
  const bx = (width - bw) / 2;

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
    ctx.fillText(line, bx + bw / 2, startY + idx * lineH);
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

    ctx.font = `700 24px ${BN_FONT_STACK}`;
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
      ctx.font = `bold ${Math.round(p.size * 1.05)}px ${BN_FONT_STACK}`;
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
