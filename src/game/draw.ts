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
  PENALTY_AREA,
  PIECE_RADIUS,
  POST_RADIUS,
  TEAM_COLORS,
} from './config';
import type { AimState, DrawState, PieceState, Vec } from './types';

type Ctx = CanvasRenderingContext2D;

const LINE_COLOR = 'rgba(255, 255, 255, 0.35)';
const PITCH_LIGHT = '#00be62';
const PITCH_DARK = '#00a856';
const PITCH_SIDE_COLOR = '#007d40';

// Mesa elevada minimalista (bloco verde com espessura 3D limpa e sombra suave).
const TABLE_DEPTH = 10;

export function drawGame(ctx: Ctx, state: DrawState): void {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawTableAndField(ctx);
  drawGoals(ctx);

  if (state.aim) drawDragLine(ctx, state.aim);

  const canAim = state.phase === 'aiming';
  for (const piece of state.pieces) {
    drawPiece(ctx, piece, {
      active: canAim && piece.team === state.currentTeam,
      hover: canAim && state.hoverId === piece.id,
      selected: state.aim?.pieceId === piece.id,
    });
  }
  drawBall(ctx, state.ball);

  if (state.aim) drawAimArrow(ctx, state.aim);
}

/** Desenha o campo minimalista elevado: sombra, espessura frontal, faixas claras/escuras e marcações sutis. */
function drawTableAndField(ctx: Ctx): void {
  const { left, right, top, bottom } = FIELD;
  const w = FIELD_WIDTH;
  const h = FIELD_HEIGHT;

  // Sombra projetada no fundo escuro (dá a sensação de campo elevado).
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = PITCH_SIDE_COLOR;
  ctx.fillRect(left, top, w, h + TABLE_DEPTH);
  ctx.restore();

  // Espessura frontal 3D do campo (bloco limpo).
  ctx.fillStyle = PITCH_SIDE_COLOR;
  ctx.fillRect(left, bottom, w, TABLE_DEPTH);

  // Gramado em faixas alternadas (verde claro e verde escuro).
  const stripes = 10;
  const stripeW = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? PITCH_LIGHT : PITCH_DARK;
    ctx.fillRect(left + i * stripeW, top, Math.ceil(stripeW), h);
  }

  // Luz sutil na borda superior para destacar o relevo.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 1.5;
  line(ctx, { x: left, y: top + 0.75 }, { x: right, y: top + 0.75 });

  // Marcações minimalistas e discretas.
  ctx.strokeStyle = LINE_COLOR;
  ctx.lineWidth = 2;

  // Linha central e círculo central.
  line(ctx, { x: CENTER.x, y: top }, { x: CENTER.x, y: bottom });
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, CENTER_CIRCLE_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  dot(ctx, CENTER, 3);

  // Grandes áreas simplificadas.
  for (const side of [-1, 1]) {
    const lineX = side < 0 ? left : right;
    const paX = side < 0 ? lineX : lineX - PENALTY_AREA.depth;
    ctx.strokeRect(paX, CENTER.y - PENALTY_AREA.height / 2, PENALTY_AREA.depth, PENALTY_AREA.height);
  }
}

function drawGoals(ctx: Ctx): void {
  for (const side of [-1, 1]) {
    const lineX = side < 0 ? FIELD.left : FIELD.right;
    const backX = lineX + side * GOAL_DEPTH;
    const x0 = Math.min(lineX, backX);

    // Sombra e espessura 3D da caixa do gol.
    ctx.fillStyle = '#0f0f0f';
    ctx.fillRect(x0, GOAL_BOTTOM, GOAL_DEPTH, TABLE_DEPTH * 0.7);

    // Fundo minimalista do gol.
    ctx.fillStyle = 'rgba(0, 190, 98, 0.18)';
    ctx.fillRect(x0, GOAL_TOP, GOAL_DEPTH, GOAL_WIDTH);

    // Contorno limpo do gol.
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lineX, GOAL_TOP);
    ctx.lineTo(backX, GOAL_TOP);
    ctx.lineTo(backX, GOAL_BOTTOM);
    ctx.lineTo(lineX, GOAL_BOTTOM);
    ctx.stroke();

    // Traves.
    for (const y of [GOAL_TOP, GOAL_BOTTOM]) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(lineX, y, POST_RADIUS, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawPiece(
  ctx: Ctx,
  piece: PieceState,
  opts: { active: boolean; hover: boolean; selected: boolean },
): void {
  const colors = TEAM_COLORS[piece.team];
  const { x, y } = piece;
  const r = PIECE_RADIUS;

  // Anel discreto indicando peça ativa/selecionada.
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

  // Sombra suave da peça.
  ctx.beginPath();
  ctx.arc(x, y + 5, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fill();

  // Espessura 3D do botão (cilindro flat).
  ctx.beginPath();
  ctx.arc(x, y + 3, r, 0, Math.PI * 2);
  ctx.fillStyle = piece.team === 'black' ? '#0a0a0d' : '#10378f';
  ctx.fill();

  // Topo flat do botão.
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = colors.main;
  ctx.fill();

  // Anel interno fino.
  ctx.beginPath();
  ctx.arc(x, y, r - 4, 0, Math.PI * 2);
  ctx.strokeStyle = piece.team === 'black' ? 'rgba(255, 176, 0, 0.5)' : 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Número do jogador (amarelo no Time Preto, branco no Time Azul).
  ctx.fillStyle = piece.team === 'black' ? '#ffb000' : '#ffffff';
  ctx.font = '800 14px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(piece.number), x, y + 0.5);
}

function drawBall(ctx: Ctx, ball: Vec): void {
  const r = BALL_RADIUS;

  // Sombra.
  ctx.beginPath();
  ctx.arc(ball.x, ball.y + 3, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fill();

  // Bola minimalista branca.
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}

function drawDragLine(ctx: Ctx, aim: AimState): void {
  ctx.save();
  ctx.setLineDash([4, 5]);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1.5;
  line(ctx, aim.from, aim.to);
  ctx.restore();
}

function drawAimArrow(ctx: Ctx, aim: AimState): void {
  const dx = aim.from.x - aim.to.x;
  const dy = aim.from.y - aim.to.y;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const ux = dx / len;
  const uy = dy / len;

  const color = '#ffb000';
  const start = { x: aim.from.x + ux * (PIECE_RADIUS + 6), y: aim.from.y + uy * (PIECE_RADIUS + 6) };
  const arrowLen = 16 + aim.power * 110;
  const end = { x: start.x + ux * arrowLen, y: start.y + uy * arrowLen };

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  line(ctx, start, { x: end.x - ux * 8, y: end.y - uy * 8 });

  // Ponta da seta.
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
