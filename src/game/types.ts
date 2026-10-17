export type Team = 'black' | 'blue';

/** Modo de jogo: 2 jogadores locais ('pvp'), contra a máquina ('cpu') ou mata-mata ('tournament'). */
export type GameMode = 'pvp' | 'cpu' | 'tournament';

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

export type KitPattern = 'solid' | 'v-stripes' | 'h-stripes' | 'chest-band' | 'sash';

export interface KitDesign {
  label: string;
  pattern: KitPattern;
  colors: string[];
  ringColor: string;
  numberColor: string;
  sideColor: string;
}

export interface Club {
  id: string;
  name: string;
  shortName: string;
  headerColor: string;
  kits: {
    1: KitDesign;
    2: KitDesign;
  };
}

export interface TeamSelection {
  clubId: string;
  kit: 1 | 2;
}

export type MatchSelections = Record<Team, TeamSelection>;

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
  kits: Record<Team, KitDesign>;
}
