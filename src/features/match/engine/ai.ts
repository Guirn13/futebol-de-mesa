import {
  BALL_RADIUS,
  CENTER,
  FIELD,
  GOAL_BOTTOM,
  GOAL_TOP,
  MAX_SHOT_SPEED,
  PIECE_RADIUS,
  type Team,
  type Vec,
} from '../../../core';
import type { PieceState, WorldSnapshot } from '../types';

export type AIDifficulty = 'medium' | 'hard' | 'expert';

export interface AIShot {
  pieceId: string;
  velocity: Vec;
}

const ANGLE_NOISE_BY_DIFFICULTY: Record<AIDifficulty, number> = {
  medium: 0.16,
  hard: 0.07,
  expert: 0.025,
};

const POWER_NOISE_BY_DIFFICULTY: Record<AIDifficulty, number> = {
  medium: 0.12,
  hard: 0.08,
  expert: 0.04,
};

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

  const candidateTargetYs = [
    CENTER.y - goalHalf * 0.68,
    CENTER.y - goalHalf * 0.35,
    CENTER.y,
    CENTER.y + goalHalf * 0.35,
    CENTER.y + goalHalf * 0.68,
  ];

  const opponents = snapshot.pieces.filter((p) => p.team !== aiTeam);
  let bestY = CENTER.y;
  let bestClearance = -Infinity;

  for (const cy of candidateTargetYs) {
    const target: Vec = { x: targetGoalX, y: cy };
    const isBlocked = isPathBlocked(snapshot.ball, target, opponents, '');
    let minKeeperDist = Infinity;
    for (const opp of opponents) {
      if (Math.abs(opp.x - targetGoalX) < 160) {
        const d = Math.hypot(opp.x - targetGoalX, opp.y - cy);
        if (d < minKeeperDist) minKeeperDist = d;
      }
    }
    const score = (isBlocked ? -120 : 0) + minKeeperDist + (Math.random() - 0.5) * 8;
    if (score > bestClearance) {
      bestClearance = score;
      bestY = cy;
    }
  }

  const jitter = difficulty === 'expert' ? 4 : 10;
  return bestY + (Math.random() - 0.5) * jitter;
}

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

  const ballToGoalX = targetGoal.x - ball.x;
  const ballToGoalY = targetGoal.y - ball.y;
  const ballToGoalLen = Math.hypot(ballToGoalX, ballToGoalY) || 1;
  const ballToGoalUnitX = ballToGoalX / ballToGoalLen;
  const ballToGoalUnitY = ballToGoalY / ballToGoalLen;

  const impactDist = PIECE_RADIUS + BALL_RADIUS - (difficulty === 'expert' ? 1 : 2);
  const idealContactPoint: Vec = {
    x: ball.x - ballToGoalUnitX * impactDist,
    y: ball.y - ballToGoalUnitY * impactDist,
  };

  const isBallNearOwnGoal = Math.abs(ball.x - ownGoalX) < 220;

  let bestPiece = myPieces[0];
  let bestScore = -Infinity;
  let bestAimTarget: Vec = ball;

  for (const p of myPieces) {
    const dx = idealContactPoint.x - p.x;
    const dy = idealContactPoint.y - p.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;

    const alignment = ux * ballToGoalUnitX + uy * ballToGoalUnitY;
    const isBlockedToBall = isPathBlocked(p, idealContactPoint, snapshot.pieces, p.id);
    const isBlockedBallToGoal = isPathBlocked(ball, targetGoal, snapshot.pieces, p.id);

    const alignmentThreshold = difficulty === 'expert' ? 0.05 : 0.15;
    const aimPoint = alignment > alignmentThreshold ? idealContactPoint : ball;

    let score =
      alignment * (difficulty === 'expert' ? 165 : difficulty === 'hard' ? 140 : 120) -
      dist * 0.22;
    if (isBlockedToBall) score -= difficulty === 'expert' ? 85 : 55;
    if (!isBlockedBallToGoal && alignment > 0.35) {
      score += difficulty === 'expert' ? 45 : difficulty === 'hard' ? 25 : 0;
    }

    if (difficulty !== 'medium' && isBallNearOwnGoal && alignment > 0) {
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

  const angleNoise = (Math.random() - 0.5) * ANGLE_NOISE_BY_DIFFICULTY[difficulty];
  const finalAngle = baseAngle + angleNoise;

  const minPower = difficulty === 'expert' ? 0.68 : difficulty === 'hard' ? 0.6 : 0.52;
  const maxPower = difficulty === 'expert' ? 1.0 : difficulty === 'hard' ? 0.96 : 0.92;
  const powerBoost = difficulty === 'expert' ? 0.44 : difficulty === 'hard' ? 0.38 : 0.32;
  const basePower = Math.min(maxPower, Math.max(minPower, rawDist / 360 + powerBoost));

  const powerNoise = (Math.random() - 0.5) * POWER_NOISE_BY_DIFFICULTY[difficulty];
  const speed = Math.min(1, Math.max(0.48, basePower + powerNoise)) * MAX_SHOT_SPEED;

  return {
    pieceId: bestPiece.id,
    velocity: {
      x: Math.cos(finalAngle) * speed,
      y: Math.sin(finalAngle) * speed,
    },
  };
}
