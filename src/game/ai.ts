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

export type AIDifficulty = 'medium' | 'hard' | 'expert';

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
 * Escolhe o ponto Y ideal no gol adversário:
 * Em dificuldades 'hard' e 'expert', analisa a posição das peças adversárias perto do gol
 * e mira no canto mais aberto.
 */
function pickGoalTargetY(
  snapshot: WorldSnapshot,
  aiTeam: Team,
  targetGoalX: number,
  difficulty: AIDifficulty,
): number {
  const goalHalf = (GOAL_BOTTOM - GOAL_TOP) / 2;

  if (difficulty === 'medium') {
    const spread = goalHalf * 0.55;
    return CENTER.y + (Math.random() - 0.5) * 2 * spread;
  }

  // Candidatos de mira dentro da baliza (canto superior, centro-alto, centro, centro-baixo, canto inferior)
  const candidates = [
    CENTER.y - goalHalf * 0.68,
    CENTER.y - goalHalf * 0.35,
    CENTER.y,
    CENTER.y + goalHalf * 0.35,
    CENTER.y + goalHalf * 0.68,
  ];

  const opponents = snapshot.pieces.filter((p) => p.team !== aiTeam);
  let bestY = CENTER.y;
  let bestClearance = -Infinity;

  for (const cy of candidates) {
    const target: Vec = { x: targetGoalX, y: cy };
    const blocked = isPathBlocked(snapshot.ball, target, opponents, '');
    let minKeeperDist = Infinity;
    for (const opp of opponents) {
      if (Math.abs(opp.x - targetGoalX) < 160) {
        const d = Math.hypot(opp.x - targetGoalX, opp.y - cy);
        if (d < minKeeperDist) minKeeperDist = d;
      }
    }
    const score = (blocked ? -120 : 0) + minKeeperDist + (Math.random() - 0.5) * 8;
    if (score > bestClearance) {
      bestClearance = score;
      bestY = cy;
    }
  }

  const jitter = difficulty === 'expert' ? 4 : 10;
  return bestY + (Math.random() - 0.5) * jitter;
}

/**
 * Calcula a jogada da máquina de acordo com a dificuldade ('medium', 'hard' ou 'expert').
 * - 'medium' (Quartas de final / Amistoso): precisão moderada com leve desvio humano.
 * - 'hard' (Semifinal): mira no canto livre do goleiro, chutes mais fortes e menor margem de erro.
 * - 'expert' (Grande Final): precisão cirúrgica, potência máxima em finalizações e cobertura defensiva.
 */
export function computeAIShot(
  snapshot: WorldSnapshot,
  aiTeam: Team = 'blue',
  difficulty: AIDifficulty = 'medium',
): AIShot | null {
  const myPieces = snapshot.pieces.filter((p) => p.team === aiTeam);
  if (myPieces.length === 0) return null;

  const { ball } = snapshot;
  const targetGoalX = aiTeam === 'blue' ? FIELD.left : FIELD.right;
  const ownGoalX = aiTeam === 'blue' ? FIELD.right : FIELD.left;

  const targetGoal: Vec = {
    x: targetGoalX,
    y: pickGoalTargetY(snapshot, aiTeam, targetGoalX, difficulty),
  };

  // Vetor da bola até o gol alvo.
  const b2gX = targetGoal.x - ball.x;
  const b2gY = targetGoal.y - ball.y;
  const b2gLen = Math.hypot(b2gX, b2gY) || 1;
  const b2gUx = b2gX / b2gLen;
  const b2gUy = b2gY / b2gLen;

  // Ponto de impacto ideal na bola para empurrá-la na direção do gol.
  const impactDist = PIECE_RADIUS + BALL_RADIUS - (difficulty === 'expert' ? 1 : 2);
  const idealContact: Vec = {
    x: ball.x - b2gUx * impactDist,
    y: ball.y - b2gUy * impactDist,
  };

  const ballNearOwnGoal = Math.abs(ball.x - ownGoalX) < 220;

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
    const blockedToBall = isPathBlocked(p, idealContact, snapshot.pieces, p.id);
    const blockedBallToGoal = isPathBlocked(ball, targetGoal, snapshot.pieces, p.id);

    const alignmentThreshold = difficulty === 'expert' ? 0.05 : 0.15;
    const aimPoint = alignment > alignmentThreshold ? idealContact : ball;

    let score = alignment * (difficulty === 'expert' ? 165 : difficulty === 'hard' ? 140 : 120) - dist * 0.22;
    if (blockedToBall) score -= difficulty === 'expert' ? 85 : 55;
    if (!blockedBallToGoal && alignment > 0.35) {
      score += difficulty === 'expert' ? 45 : difficulty === 'hard' ? 25 : 0;
    }

    // Na dificuldade difícil/especialista, prioriza afastar o perigo quando a bola está na própria área.
    if (difficulty !== 'medium' && ballNearOwnGoal && alignment > 0) {
      score += 35;
    }

    const randomSpread = difficulty === 'expert' ? 4 : difficulty === 'hard' ? 8 : 14;
    score += (Math.random() - 0.5) * randomSpread;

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

  // Desvio angular diminui conforme a fase avança:
  // medium: ~ ±4.5° (0.16 rad) | hard: ~ ±2.0° (0.07 rad) | expert: ~ ±0.7° (0.025 rad)
  const noiseRange =
    difficulty === 'expert' ? 0.025 : difficulty === 'hard' ? 0.07 : 0.16;
  const angleNoise = (Math.random() - 0.5) * noiseRange;
  const finalAngle = baseAngle + angleNoise;

  const minPower = difficulty === 'expert' ? 0.68 : difficulty === 'hard' ? 0.6 : 0.52;
  const maxPower = difficulty === 'expert' ? 1.0 : difficulty === 'hard' ? 0.96 : 0.92;
  const powerBoost = difficulty === 'expert' ? 0.44 : difficulty === 'hard' ? 0.38 : 0.32;
  const basePower = Math.min(maxPower, Math.max(minPower, rawDist / 360 + powerBoost));

  const powerNoiseRange =
    difficulty === 'expert' ? 0.04 : difficulty === 'hard' ? 0.08 : 0.12;
  const powerNoise = (Math.random() - 0.5) * powerNoiseRange;
  const speed = Math.min(1, Math.max(0.48, basePower + powerNoise)) * MAX_SHOT_SPEED;

  return {
    pieceId: bestPiece.id,
    velocity: {
      x: Math.cos(finalAngle) * speed,
      y: Math.sin(finalAngle) * speed,
    },
  };
}

export function computeMediumAIShot(snapshot: WorldSnapshot, aiTeam: Team = 'blue'): AIShot | null {
  return computeAIShot(snapshot, aiTeam, 'medium');
}
