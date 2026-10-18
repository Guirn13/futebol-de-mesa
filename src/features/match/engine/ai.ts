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
  medium: 0.18,
  hard: 0.055,
  expert: 0.008,
};

const POWER_NOISE_BY_DIFFICULTY: Record<AIDifficulty, number> = {
  medium: 0.14,
  hard: 0.06,
  expert: 0.015,
};

const CONTACT_DIST = PIECE_RADIUS + BALL_RADIUS;
const PIECE_CLEARANCE = PIECE_RADIUS * 2 + 2;
const BALL_CLEARANCE = PIECE_RADIUS + BALL_RADIUS + 3;

function minSegmentClearance(
  from: Vec,
  to: Vec,
  pieces: PieceState[],
  ignoreId: string,
): number {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  if (len < 1) return Infinity;
  const ux = dx / len;
  const uy = dy / len;

  let minPerp = Infinity;
  for (const p of pieces) {
    if (p.id === ignoreId) continue;
    const px = p.x - from.x;
    const py = p.y - from.y;
    const proj = px * ux + py * uy;
    if (proj <= 0 || proj >= len) continue;
    const perp = Math.abs(px * -uy + py * ux);
    if (perp < minPerp) minPerp = perp;
  }
  return minPerp;
}

function isSegmentBlocked(
  from: Vec,
  to: Vec,
  pieces: PieceState[],
  ignoreId: string,
  clearanceRadius: number,
): boolean {
  return minSegmentClearance(from, to, pieces, ignoreId) < clearanceRadius;
}

function getGoalTargets(difficulty: AIDifficulty, targetGoalX: number): Vec[] {
  const goalHalf = (GOAL_BOTTOM - GOAL_TOP) / 2;

  if (difficulty === 'medium') {
    const offset = (Math.random() - 0.5) * 2 * (goalHalf * 0.36);
    return [{ x: targetGoalX, y: CENTER.y + offset }];
  }

  const ratios =
    difficulty === 'expert'
      ? [0, -0.2, 0.2, -0.4, 0.4, -0.53, 0.53]
      : [0, -0.25, 0.25, -0.48, 0.48];

  return ratios.map((r) => ({
    x: targetGoalX,
    y: CENTER.y + goalHalf * r,
  }));
}

function getTacticalPassTargets(
  ball: Vec,
  targetGoalX: number,
  ownGoalX: number,
  attackDir: number,
): Vec[] {
  const isDangerZone = Math.abs(ball.x - ownGoalX) < 250;
  if (isDangerZone) {
    return [
      { x: ball.x + attackDir * 280, y: FIELD.top + 85 },
      { x: ball.x + attackDir * 280, y: FIELD.bottom - 85 },
      { x: CENTER.x + attackDir * 120, y: ball.y < CENTER.y ? FIELD.top + 95 : FIELD.bottom - 95 },
    ];
  }

  return [
    { x: targetGoalX - attackDir * 155, y: CENTER.y - 85 },
    { x: targetGoalX - attackDir * 155, y: CENTER.y + 85 },
    { x: targetGoalX - attackDir * 130, y: CENTER.y },
  ];
}

function getBankShotTargets(ball: Vec, targetGoalX: number): Vec[] {
  const wallRestitution = 0.7;
  const topWallY = FIELD.top + BALL_RADIUS;
  const bottomWallY = FIELD.bottom - BALL_RADIUS;

  const topMirrorY = topWallY - (CENTER.y - topWallY) / wallRestitution;
  const topRatio = (topWallY - ball.y) / (topMirrorY - ball.y);
  const topBounceX = ball.x + (targetGoalX - ball.x) * topRatio;

  const bottomMirrorY = bottomWallY + (bottomWallY - CENTER.y) / wallRestitution;
  const bottomRatio = (bottomWallY - ball.y) / (bottomMirrorY - ball.y);
  const bottomBounceX = ball.x + (targetGoalX - ball.x) * bottomRatio;

  return [
    { x: topBounceX, y: topWallY },
    { x: bottomBounceX, y: bottomWallY },
  ];
}

interface CandidatePlan {
  piece: PieceState;
  aimPoint: Vec;
  score: number;
  powerMultiplier: number;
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
  const attackDir = targetGoalX < ownGoalX ? -1 : 1;
  const isBallNearOwnGoal = Math.abs(ball.x - ownGoalX) < 220;

  const goalTargets = getGoalTargets(difficulty, targetGoalX);
  const minCutAlignment =
    difficulty === 'expert' ? 0.42 : difficulty === 'hard' ? 0.36 : 0.22;

  let bestPlan: CandidatePlan | null = null;

  // 1. Avalia chutes diretos ao gol para cada combinação (peça, ponto do gol)
  for (const p of myPieces) {
    const isGoalkeeper = p.number === 1;

    for (const targetGoal of goalTargets) {
      const bgDx = targetGoal.x - ball.x;
      const bgDy = targetGoal.y - ball.y;
      const bgLen = Math.hypot(bgDx, bgDy) || 1;
      const bgUx = bgDx / bgLen;
      const bgUy = bgDy / bgLen;

      const contactPoint: Vec = {
        x: ball.x - bgUx * CONTACT_DIST,
        y: ball.y - bgUy * CONTACT_DIST,
      };

      const dx = contactPoint.x - p.x;
      const dy = contactPoint.y - p.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;

      const alignment = ux * bgUx + uy * bgUy;
      if (alignment < minCutAlignment) continue;

      const pieceToBallBlocked = isSegmentBlocked(
        p,
        contactPoint,
        snapshot.pieces,
        p.id,
        PIECE_CLEARANCE,
      );
      const ballToGoalClearance = minSegmentClearance(
        ball,
        targetGoal,
        snapshot.pieces,
        p.id,
      );
      const ballToGoalBlocked = ballToGoalClearance < BALL_CLEARANCE;

      let score =
        alignment * (difficulty === 'expert' ? 190 : difficulty === 'hard' ? 155 : 115) -
        dist * 0.24 -
        bgLen * (difficulty === 'expert' ? 0.08 : 0.04);

      if (pieceToBallBlocked) {
        score -= difficulty === 'expert' ? 150 : difficulty === 'hard' ? 110 : 50;
      }

      if (ballToGoalBlocked) {
        score -= difficulty === 'expert' ? 130 : difficulty === 'hard' ? 95 : 35;
      } else {
        const clearanceBonus = Math.min(45, (ballToGoalClearance - BALL_CLEARANCE) * 1.1);
        score +=
          difficulty === 'expert'
            ? 65 + clearanceBonus
            : difficulty === 'hard'
              ? 40 + clearanceBonus * 0.6
              : 10;
      }

      // Evita tirar o goleiro do gol, exceto se a bola estiver perigosa perto da própria área
      if (isGoalkeeper) {
        if (isBallNearOwnGoal && alignment > 0.55 && !pieceToBallBlocked) {
          score += difficulty === 'expert' ? 25 : 15;
        } else {
          score -= difficulty === 'expert' ? 260 : difficulty === 'hard' ? 210 : 75;
        }
      } else if (isBallNearOwnGoal && alignment > 0.45) {
        score += difficulty === 'expert' ? 45 : difficulty === 'hard' ? 30 : 10;
      }

      const randomSpread = difficulty === 'expert' ? 2 : difficulty === 'hard' ? 8 : 22;
      score += (Math.random() - 0.5) * randomSpread;

      if (!bestPlan || score > bestPlan.score) {
        bestPlan = {
          piece: p,
          aimPoint: contactPoint,
          score,
          powerMultiplier: difficulty === 'expert' ? 1.0 : difficulty === 'hard' ? 0.92 : 0.78,
        };
      }
    }
  }

  // 2. Se não houver chute direto limpo (todos bloqueados ou sem ângulo), avalia passes ofensivos, tabelas ou chutão
  const needsTacticalAlternative =
    !bestPlan || (difficulty !== 'medium' && bestPlan.score < 0);

  if (needsTacticalAlternative) {
    const tacticalTargets = [
      ...getTacticalPassTargets(ball, targetGoalX, ownGoalX, attackDir),
      ...(difficulty === 'expert' ? getBankShotTargets(ball, targetGoalX) : []),
    ];

    for (const p of myPieces) {
      const isGoalkeeper = p.number === 1;

      for (const target of tacticalTargets) {
        const btDx = target.x - ball.x;
        const btDy = target.y - ball.y;
        const btLen = Math.hypot(btDx, btDy) || 1;
        const btUx = btDx / btLen;
        const btUy = btDy / btLen;

        // Nunca empurra a bola na direção do próprio gol
        if (btUx * attackDir < 0.15) continue;

        const contactPoint: Vec = {
          x: ball.x - btUx * CONTACT_DIST,
          y: ball.y - btUy * CONTACT_DIST,
        };

        const dx = contactPoint.x - p.x;
        const dy = contactPoint.y - p.y;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;

        const alignment = ux * btUx + uy * btUy;
        if (alignment < 0.45) continue;

        const pieceBlocked = isSegmentBlocked(
          p,
          contactPoint,
          snapshot.pieces,
          p.id,
          PIECE_CLEARANCE,
        );
        if (pieceBlocked) continue;

        const ballBlocked = isSegmentBlocked(
          ball,
          target,
          snapshot.pieces,
          p.id,
          BALL_CLEARANCE,
        );

        let score = alignment * 115 - dist * 0.22 - (ballBlocked ? 55 : 0);
        if (isBallNearOwnGoal) score += 45;
        if (isGoalkeeper && !isBallNearOwnGoal) score -= 220;

        if (!bestPlan || score > bestPlan.score) {
          bestPlan = {
            piece: p,
            aimPoint: contactPoint,
            score,
            powerMultiplier: isBallNearOwnGoal ? 0.95 : 0.82,
          };
        }
      }
    }
  }

  // 3. Caso todas as peças estejam à frente da bola (sem ângulo para chutar para frente),
  //    recua uma peça defensivamente sem tocar na bola na direção do próprio gol.
  if (!bestPlan) {
    const recoveryPoint: Vec = {
      x: Math.min(FIELD.right - 45, Math.max(FIELD.left + 45, ball.x - attackDir * 85)),
      y:
        ball.y < CENTER.y
          ? Math.min(FIELD.bottom - 55, ball.y + 75)
          : Math.max(FIELD.top + 55, ball.y - 75),
    };

    let bestRecoveryPiece = myPieces[0];
    let bestRecoveryScore = -Infinity;

    for (const p of myPieces) {
      if (p.number === 1 && !isBallNearOwnGoal) continue;
      const dist = Math.hypot(recoveryPoint.x - p.x, recoveryPoint.y - p.y);
      const hitsBallTowardOwnGoal =
        minSegmentClearance(p, recoveryPoint, [{ ...p, id: 'ball', x: ball.x, y: ball.y }], '') <
        CONTACT_DIST + 8;
      const score = -dist - (hitsBallTowardOwnGoal ? 500 : 0);
      if (score > bestRecoveryScore) {
        bestRecoveryScore = score;
        bestRecoveryPiece = p;
      }
    }

    bestPlan = {
      piece: bestRecoveryPiece,
      aimPoint: recoveryPoint,
      score: bestRecoveryScore,
      powerMultiplier: 0.7,
    };
  }

  const { piece: bestPiece, aimPoint: bestAimTarget, powerMultiplier } = bestPlan;
  const rawDx = bestAimTarget.x - bestPiece.x;
  const rawDy = bestAimTarget.y - bestPiece.y;
  const rawDist = Math.hypot(rawDx, rawDy) || 1;
  const baseAngle = Math.atan2(rawDy, rawDx);

  const angleNoise = (Math.random() - 0.5) * ANGLE_NOISE_BY_DIFFICULTY[difficulty];
  const finalAngle = baseAngle + angleNoise;

  const minPower = difficulty === 'expert' ? 0.74 : difficulty === 'hard' ? 0.62 : 0.48;
  const maxPower = difficulty === 'expert' ? 1.0 : difficulty === 'hard' ? 0.94 : 0.82;
  const powerBoost = difficulty === 'expert' ? 0.46 : difficulty === 'hard' ? 0.38 : 0.28;
  const basePower =
    Math.min(maxPower, Math.max(minPower, rawDist / 340 + powerBoost)) * powerMultiplier;

  const powerNoise = (Math.random() - 0.5) * POWER_NOISE_BY_DIFFICULTY[difficulty];
  const speed = Math.min(1, Math.max(0.45, basePower + powerNoise)) * MAX_SHOT_SPEED;

  return {
    pieceId: bestPiece.id,
    velocity: {
      x: Math.cos(finalAngle) * speed,
      y: Math.sin(finalAngle) * speed,
    },
  };
}
