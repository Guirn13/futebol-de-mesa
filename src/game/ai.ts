import {
  BALL_RADIUS,
  CENTER,
  FIELD,
  GOAL_BOTTOM,
  GOAL_TOP,
  MAX_SHOT_SPEED,
  PIECE_RADIUS,
} from './config';
import type { PieceState, Team, Vec, WorldSnapshot } from './types';

export interface AIShot {
  pieceId: string;
  velocity: Vec;
}

/** Verifica se há outra peça obstruindo o caminho reto entre `from` e `to`. */
function isPathBlocked(from: Vec, to: Vec, pieces: PieceState[], ignoreId: string): boolean {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  if (len < 1) return false;
  const ux = dx / len;
  const uy = dy / len;

  for (const p of pieces) {
    if (p.id === ignoreId) continue;
    const px = p.x - from.x;
    const py = p.y - from.y;
    const proj = px * ux + py * uy;
    if (proj <= 0 || proj >= len) continue;
    const perp = Math.abs(px * -uy + py * ux);
    if (perp < PIECE_RADIUS * 1.9) return true;
  }
  return false;
}

/**
 * Calcula uma jogada da máquina em dificuldade MÉDIA para o time indicado (`blue`, que ataca para a esquerda).
 * Combina escolha tática de peça (melhor ângulo para o gol) com uma leve imprecisão humana.
 */
export function computeMediumAIShot(snapshot: WorldSnapshot, aiTeam: Team = 'blue'): AIShot | null {
  const myPieces = snapshot.pieces.filter((p) => p.team === aiTeam);
  if (myPieces.length === 0) return null;

  const { ball } = snapshot;
  const targetGoalX = aiTeam === 'blue' ? FIELD.left : FIELD.right;

  // Ponto alvo dentro do gol adversário com leve variação vertical.
  const goalSpread = (GOAL_BOTTOM - GOAL_TOP) * 0.28;
  const targetGoal: Vec = {
    x: targetGoalX,
    y: CENTER.y + (Math.random() - 0.5) * 2 * goalSpread,
  };

  // Vetor da bola até o gol alvo.
  const b2gX = targetGoal.x - ball.x;
  const b2gY = targetGoal.y - ball.y;
  const b2gLen = Math.hypot(b2gX, b2gY) || 1;
  const b2gUx = b2gX / b2gLen;
  const b2gUy = b2gY / b2gLen;

  // Ponto de impacto ideal na bola para empurrá-la na direção do gol.
  const impactDist = PIECE_RADIUS + BALL_RADIUS - 2;
  const idealContact: Vec = {
    x: ball.x - b2gUx * impactDist,
    y: ball.y - b2gUy * impactDist,
  };

  let bestPiece = myPieces[0];
  let bestScore = -Infinity;
  let bestAimTarget: Vec = ball;

  for (const p of myPieces) {
    const dx = idealContact.x - p.x;
    const dy = idealContact.y - p.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;

    // Alinhamento entre a direção (peça -> ponto de contato) e (bola -> gol).
    const alignment = ux * b2gUx + uy * b2gUy; // -1 a 1
    const blocked = isPathBlocked(p, ball, snapshot.pieces, p.id);

    // Se a peça está bem posicionada atrás da bola, mira no ponto de contato;
    // caso contrário, mira no centro da bola para rebater/disputar.
    const aimPoint = alignment > 0.15 ? idealContact : ball;

    let score = alignment * 120 - dist * 0.22;
    if (blocked) score -= 55;
    // Pequena variação para não repetir sempre a mesma peça em situações parecidas.
    score += (Math.random() - 0.5) * 14;

    if (score > bestScore) {
      bestScore = score;
      bestPiece = p;
      bestAimTarget = aimPoint;
    }
  }

  const rawDx = bestAimTarget.x - bestPiece.x;
  const rawDy = bestAimTarget.y - bestPiece.y;
  const rawDist = Math.hypot(rawDx, rawDy) || 1;
  const baseAngle = Math.atan2(rawDy, rawDx);

  // Dificuldade média: leve desvio angular (~ ±4.5 graus) e força calibrada pela distância.
  const angleNoise = (Math.random() - 0.5) * 0.16;
  const finalAngle = baseAngle + angleNoise;

  const basePower = Math.min(0.92, Math.max(0.52, rawDist / 380 + 0.32));
  const powerNoise = (Math.random() - 0.5) * 0.12;
  const speed = Math.min(1, Math.max(0.45, basePower + powerNoise)) * MAX_SHOT_SPEED;

  return {
    pieceId: bestPiece.id,
    velocity: {
      x: Math.cos(finalAngle) * speed,
      y: Math.sin(finalAngle) * speed,
    },
  };
}

