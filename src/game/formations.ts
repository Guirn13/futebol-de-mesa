import { FIELD, FIELD_HEIGHT, FIELD_WIDTH, PIECE_RADIUS } from './config';
import type { Team, Vec } from './types';

export type FormationId = '2-1-1' | '1-2-1' | '1-1-2' | '3-0-1' | '2-0-2';

export type PieceRole = 'goalkeeper' | 'defender' | 'midfielder' | 'striker';

export interface FormationPosition {
  role: PieceRole;
  /** Coordenada X normalizada (0 = linha de fundo própria, 1 = linha de fundo adversária). */
  x: number;
  /** Coordenada Y normalizada (0 = lateral superior, 1 = lateral inferior). */
  y: number;
}

export interface Formation {
  id: FormationId;
  name: string;
  tag: string;
  description: string;
  breakdown: string;
  positions: FormationPosition[];
}

export type MatchFormations = Record<Team, FormationId>;

export const DEFAULT_FORMATIONS: MatchFormations = {
  black: '1-2-1',
  blue: '1-2-1',
};

export const FORMATIONS: Formation[] = [
  {
    id: '2-1-1',
    name: 'Equilibrada',
    tag: 'Equilíbrio',
    breakdown: '2 defensores · 1 meia · 1 atacante',
    description: 'Equilíbrio entre proteção da área e apoio ao ataque.',
    positions: [
      { role: 'goalkeeper', x: 0.055, y: 0.5 },
      { role: 'defender', x: 0.19, y: 0.28 },
      { role: 'defender', x: 0.19, y: 0.72 },
      { role: 'midfielder', x: 0.31, y: 0.5 },
      { role: 'striker', x: 0.41, y: 0.5 },
    ],
  },
  {
    id: '1-2-1',
    name: 'Posse de Bola',
    tag: 'Padrão',
    breakdown: '1 defensor · 2 meias · 1 atacante',
    description: 'Mais opções de passe e tabelas pelo centro do campo.',
    positions: [
      { role: 'goalkeeper', x: 0.055, y: 0.5 },
      { role: 'defender', x: 0.17, y: 0.5 },
      { role: 'midfielder', x: 0.29, y: 0.26 },
      { role: 'midfielder', x: 0.29, y: 0.74 },
      { role: 'striker', x: 0.41, y: 0.5 },
    ],
  },
  {
    id: '1-1-2',
    name: 'Ofensiva',
    tag: 'Pressão',
    breakdown: '1 defensor · 1 meia · 2 atacantes',
    description: 'Prioriza finalizações rápidas e presença no ataque.',
    positions: [
      { role: 'goalkeeper', x: 0.055, y: 0.5 },
      { role: 'defender', x: 0.17, y: 0.5 },
      { role: 'midfielder', x: 0.29, y: 0.5 },
      { role: 'striker', x: 0.41, y: 0.31 },
      { role: 'striker', x: 0.41, y: 0.69 },
    ],
  },
  {
    id: '3-0-1',
    name: 'Defensiva',
    tag: 'Retranca',
    breakdown: '3 defensores · 0 meias · 1 atacante',
    description: 'Fecha a entrada da própria área e joga no contra-ataque.',
    positions: [
      { role: 'goalkeeper', x: 0.055, y: 0.5 },
      { role: 'defender', x: 0.18, y: 0.22 },
      { role: 'defender', x: 0.155, y: 0.5 },
      { role: 'defender', x: 0.18, y: 0.78 },
      { role: 'striker', x: 0.39, y: 0.5 },
    ],
  },
  {
    id: '2-0-2',
    name: 'Clássica',
    tag: 'Direta',
    breakdown: '2 defensores · 0 meias · 2 atacantes',
    description: 'Duas linhas diretas de defesa e ataque.',
    positions: [
      { role: 'goalkeeper', x: 0.055, y: 0.5 },
      { role: 'defender', x: 0.21, y: 0.3 },
      { role: 'defender', x: 0.21, y: 0.7 },
      { role: 'striker', x: 0.38, y: 0.37 },
      { role: 'striker', x: 0.38, y: 0.63 },
    ],
  },
];

export function getFormation(id: FormationId): Formation {
  return FORMATIONS.find((f) => f.id === id) ?? FORMATIONS[0];
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Converte as coordenadas normalizadas (0..1) de uma formação para posições reais
 * em pixels no campo do Matter.js / Canvas, espelhando automaticamente o time 'blue'.
 */
export function resolveFormationPositions(formationId: FormationId, team: Team): Vec[] {
  const formation = getFormation(formationId);
  const minX = FIELD.left + PIECE_RADIUS + 4;
  const maxX = FIELD.right - PIECE_RADIUS - 4;
  const minY = FIELD.top + PIECE_RADIUS + 4;
  const maxY = FIELD.bottom - PIECE_RADIUS - 4;

  return formation.positions.map((pos) => {
    const normX = team === 'black' ? pos.x : 1 - pos.x;
    const normY = pos.y;
    const rawX = FIELD.left + normX * FIELD_WIDTH;
    const rawY = FIELD.top + normY * FIELD_HEIGHT;
    return {
      x: clamp(rawX, minX, maxX),
      y: clamp(rawY, minY, maxY),
    };
  });
}

