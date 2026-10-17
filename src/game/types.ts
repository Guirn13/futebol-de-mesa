export type Team = 'black' | 'blue';

/** Fase da partida. */
export type Phase = 'aiming' | 'moving' | 'goal' | 'over';

export interface Vec {
  x: number;
  y: number;
}

export interface Score {
  black: number;
  blue: number;
}

export interface PieceState {
  id: string;
  team: Team;
  number: number;
  x: number;
  y: number;
}

export interface AimState {
  pieceId: string;
  /** Centro da peça selecionada. */
  from: Vec;
  /** Posição atual do ponteiro. */
  to: Vec;
  /** Força normalizada (0 a 1). */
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
}

