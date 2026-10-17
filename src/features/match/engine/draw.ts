import {
  BALL_RADIUS,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  CENTER,
  CENTER_CIRCLE_RADIUS,
  FIELD,
  FIELD_HEIGHT,
  FIELD_WIDTH,
  GOAL_BOTTOM,
  GOAL_DEPTH,
  GOAL_TOP,
  GOAL_WIDTH,
  MAX_DRAG,
  MIN_DRAG,
  PENALTY_AREA,
  PIECE_RADIUS,
  POST_RADIUS,
  type KitDesign,
  type Vec,
} from '../../../core';
import type { AimState, DrawState, PieceState } from '../types';

type Ctx = CanvasRenderingContext2D;

const LINE_COLOR = 'rgba(255, 255, 255, 0.35)';
const PITCH_LIGHT = '#00be62';
const PITCH_DARK = '#00a856';
const PITCH_SIDE_COLOR = '#007d40';
const TABLE_DEPTH = 10;
const PITCH_STRIPE_COUNT = 10;

export function drawGame(ctx: Ctx, state: DrawState): void {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawTableAndField(ctx);
  drawGoals(ctx);

  if (state.aim) drawDragLine(ctx, state.aim);

  const canAim = state.phase === 'aiming';
  for (const piece of state.pieces) {
    drawPiece(ctx, piece, state.kits[piece.team], {
      active: canAim && piece.team === state.currentTeam,
      hover: canAim && state.hoverId === piece.id,
      selected: state.aim?.pieceId === piece.id,
    });
  }
  drawBall(ctx, state.ball);

  if (state.aim) drawAimArrow(ctx, state.aim);
}

function drawTableAndField(ctx: Ctx): void {
  const { left, right, top, bottom } = FIELD;
  const w = FIELD_WIDTH;
  const h = FIELD_HEIGHT;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = PITCH_SIDE_COLOR;
  ctx.fillRect(left, top, w, h + TABLE_DEPTH);
  ctx.restore();

  ctx.fillStyle = PITCH_SIDE_COLOR;
  ctx.fillRect(left, bottom, w, TABLE_DEPTH);

  const stripeW = w / PITCH_STRIPE_COUNT;
  for (let i = 0; i < PITCH_STRIPE_COUNT; i++) {
    ctx.fillStyle = i % 2 === 0 ? PITCH_LIGHT : PITCH_DARK;
    ctx.fillRect(left + i * stripeW, top, Math.ceil(stripeW), h);
  }

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 1.5;
  line(ctx, { x: left, y: top + 0.75 }, { x: right, y: top + 0.75 });

  ctx.strokeStyle = LINE_COLOR;
  ctx.lineWidth = 2;

  line(ctx, { x: CENTER.x, y: top }, { x: CENTER.x, y: bottom });
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, CENTER_CIRCLE_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  dot(ctx, CENTER, 3);

  for (const side of [-1, 1]) {
    const lineX = side < 0 ? left : right;
    const paX = side < 0 ? lineX : lineX - PENALTY_AREA.depth;
    ctx.strokeRect(
      paX,
      CENTER.y - PENALTY_AREA.height / 2,
      PENALTY_AREA.depth,
      PENALTY_AREA.height,
    );
  }
}

function drawGoals(ctx: Ctx): void {
  for (const side of [-1, 1]) {
    const lineX = side < 0 ? FIELD.left : FIELD.right;
    const backX = lineX + side * GOAL_DEPTH;
    const x0 = Math.min(lineX, backX);

    ctx.fillStyle = '#0f0f0f';
    ctx.fillRect(x0, GOAL_BOTTOM, GOAL_DEPTH, TABLE_DEPTH * 0.7);

    ctx.fillStyle = 'rgba(0, 190, 98, 0.18)';
    ctx.fillRect(x0, GOAL_TOP, GOAL_DEPTH, GOAL_WIDTH);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lineX, GOAL_TOP);
    ctx.lineTo(backX, GOAL_TOP);
    ctx.lineTo(backX, GOAL_BOTTOM);
    ctx.lineTo(lineX, GOAL_BOTTOM);
    ctx.stroke();

    for (const y of [GOAL_TOP, GOAL_BOTTOM]) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(lineX, y, POST_RADIUS, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawKitPattern(ctx: Ctx, x: number, y: number, r: number, kit: KitDesign): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();

  const { pattern, colors } = kit;
  if (pattern === 'solid') {
    ctx.fillStyle = colors[0];
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  } else if (pattern === 'v-stripes') {
    const count = colors.length === 3 ? 6 : 5;
    const w = (r * 2) / count;
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(x - r + i * w, y - r, Math.ceil(w), r * 2);
    }
  } else if (pattern === 'h-stripes') {
    const count = 5;
    const h = (r * 2) / count;
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(x - r, y - r + i * h, r * 2, Math.ceil(h));
    }
  } else if (pattern === 'chest-band') {
    ctx.fillStyle = colors[0];
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    const bandH = r * 0.28;
    ctx.fillStyle = colors[1];
    ctx.fillRect(x - r, y - bandH - 1.5, r * 2, bandH);
    ctx.fillStyle = colors[2] ?? '#16161a';
    ctx.fillRect(x - r, y + 1.5, r * 2, bandH);
  } else if (pattern === 'sash') {
    ctx.fillStyle = colors[0];
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.strokeStyle = colors[1];
    ctx.lineWidth = r * 0.55;
    ctx.beginPath();
    ctx.moveTo(x - r, y + r);
    ctx.lineTo(x + r, y - r);
    ctx.stroke();
  }

  ctx.restore();
}

function drawPiece(
  ctx: Ctx,
  piece: PieceState,
  kit: KitDesign,
  opts: { active: boolean; hover: boolean; selected: boolean },
): void {
  const { x, y } = piece;
  const r = PIECE_RADIUS;

  if (opts.active || opts.selected) {
    ctx.beginPath();
    ctx.arc(x, y, r + (opts.selected ? 6 : opts.hover ? 5 : 3), 0, Math.PI * 2);
    ctx.strokeStyle = opts.selected
      ? '#ffb000'
      : opts.hover
        ? 'rgba(255, 176, 0, 0.85)'
        : 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = opts.selected || opts.hover ? 2.5 : 1.5;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(x, y + 5, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x, y + 3, r, 0, Math.PI * 2);
  ctx.fillStyle = kit.sideColor;
  ctx.fill();

  drawKitPattern(ctx, x, y, r, kit);

  ctx.beginPath();
  ctx.arc(x, y, r - 3.5, 0, Math.PI * 2);
  ctx.strokeStyle = kit.ringColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (kit.pattern !== 'solid') {
    ctx.beginPath();
    ctx.arc(x, y, 8.5, 0, Math.PI * 2);
    ctx.fillStyle =
      kit.colors[0] === '#f5f5f7'
        ? 'rgba(245, 245, 247, 0.88)'
        : 'rgba(22, 22, 26, 0.82)';
    ctx.fill();
  }

  const isLightBadge = kit.pattern === 'solid' && kit.colors[0] === '#f5f5f7';
  const defaultNumColor = piece.team === 'black' ? '#ffb000' : '#ffffff';
  ctx.fillStyle = isLightBadge ? kit.numberColor : defaultNumColor;
  ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(piece.number), x, y + 0.5);
}

function drawBall(ctx: Ctx, ball: Vec): void {
  const r = BALL_RADIUS;

  ctx.beginPath();
  ctx.arc(ball.x, ball.y + 3, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.clip();

  const innerR = r * 0.44;
  ctx.fillStyle = '#1b1b1b';
  ctx.strokeStyle = '#1b1b1b';
  ctx.lineWidth = 1.2;

  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    const px = ball.x + Math.cos(a) * innerR;
    const py = ball.y + Math.sin(a) * innerR;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    ctx.beginPath();
    ctx.moveTo(ball.x + Math.cos(a) * innerR, ball.y + Math.sin(a) * innerR);
    ctx.lineTo(ball.x + Math.cos(a) * r, ball.y + Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.restore();

  ctx.beginPath();
  ctx.arc(ball.x, ball.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#1b1b1b';
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

function drawDragLine(ctx: Ctx, aim: AimState): void {
  const dx = aim.to.x - aim.from.x;
  const dy = aim.to.y - aim.from.y;
  const rawLen = Math.hypot(dx, dy);
  if (rawLen < 1) return;

  const effectiveLen =
    rawLen > MAX_DRAG
      ? MAX_DRAG + rubberband(rawLen - MAX_DRAG, MAX_DRAG)
      : rawLen;
  const endPoint: Vec = {
    x: aim.from.x + (dx / rawLen) * effectiveLen,
    y: aim.from.y + (dy / rawLen) * effectiveLen,
  };

  ctx.save();
  ctx.setLineDash([4, 5]);
  ctx.strokeStyle =
    rawLen < MIN_DRAG
      ? 'rgba(255, 255, 255, 0.22)'
      : 'rgba(255, 255, 255, 0.48)';
  ctx.lineWidth = 1.5;
  line(ctx, aim.from, endPoint);
  ctx.restore();
}

function drawAimArrow(ctx: Ctx, aim: AimState): void {
  const dx = aim.from.x - aim.to.x;
  const dy = aim.from.y - aim.to.y;
  const len = Math.hypot(dx, dy);
  if (len < MIN_DRAG) return;
  const ux = dx / len;
  const uy = dy / len;

  const color = '#ffb000';
  const start = {
    x: aim.from.x + ux * (PIECE_RADIUS + 6),
    y: aim.from.y + uy * (PIECE_RADIUS + 6),
  };
  const arrowLen = 16 + aim.power * 110;
  const end = { x: start.x + ux * arrowLen, y: start.y + uy * arrowLen };

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  line(ctx, start, { x: end.x - ux * 8, y: end.y - uy * 8 });

  ctx.beginPath();
  ctx.moveTo(end.x, end.y);
  ctx.lineTo(end.x - ux * 12 - uy * 6, end.y - uy * 12 + ux * 6);
  ctx.lineTo(end.x - ux * 12 + uy * 6, end.y - uy * 12 - ux * 6);
  ctx.closePath();
  ctx.fill();
  ctx.lineCap = 'butt';
}

function line(ctx: Ctx, a: Vec, b: Vec): void {
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

function dot(ctx: Ctx, p: Vec, r: number): void {
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fillStyle = LINE_COLOR;
  ctx.fill();
}
