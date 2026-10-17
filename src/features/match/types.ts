import type { KitDesign, Phase, Team, Vec } from '../../core';

export interface PieceState {
  id: string;
  team: Team;
  number: number;
  x: number;
  y: number;
}

export interface AimState {
  pieceId: string;
  from: Vec;
  to: Vec;
  power: number;
}

export interface WorldSnapshot {
  pieces: PieceState[];
  ball: Vec;
}

export interface DrawState extends WorldSnapshot {
  aim: AimState | null;
  hoverId: string | null;
  currentTeam: Team;
  phase: Phase;
  kits: Record<Team, KitDesign>;
}
