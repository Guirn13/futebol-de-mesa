import type { Team, Vec } from './types';

// Dimensões lógicas do canvas (o canvas é escalado via CSS).
export const CANVAS_WIDTH = 1000;
export const CANVAS_HEIGHT = 640;

// Retângulo do campo de jogo.
export const FIELD = { left: 70, top: 40, right: 930, bottom: 600 };
export const FIELD_WIDTH = FIELD.right - FIELD.left;
export const FIELD_HEIGHT = FIELD.bottom - FIELD.top;
export const CENTER: Vec = {
  x: (FIELD.left + FIELD.right) / 2,
  y: (FIELD.top + FIELD.bottom) / 2,
};

// Gols.
export const GOAL_WIDTH = 150;
export const GOAL_DEPTH = 45;
export const GOAL_TOP = CENTER.y - GOAL_WIDTH / 2;
export const GOAL_BOTTOM = CENTER.y + GOAL_WIDTH / 2;
export const POST_RADIUS = 5;

// Marcações.
export const CENTER_CIRCLE_RADIUS = 70;
export const PENALTY_AREA = { depth: 130, height: 320 };
export const GOAL_AREA = { depth: 50, height: 200 };
export const PENALTY_SPOT_DISTANCE = 95;

// Corpos.
export const PIECE_RADIUS = 20;
export const BALL_RADIUS = 10;
export const WALL_THICKNESS = 60;
export const PIECES_PER_TEAM = 5;

// Física.
export const TIMESTEP = 1000 / 60;
/** Subpassos por quadro para evitar que corpos rápidos atravessem traves. */
export const SUBSTEPS = 3;
export const PIECE_PHYSICS = {
  restitution: 0.75,
  friction: 0,
  frictionStatic: 0,
  frictionAir: 0.022,
  density: 0.004,
};
export const BALL_PHYSICS = {
  restitution: 0.85,
  friction: 0,
  frictionStatic: 0,
  frictionAir: 0.014,
  density: 0.0012,
};
export const WALL_RESTITUTION = 0.7;
/** Restituição usada na correção numérica de limites. */
export const BOUNDS_RESTITUTION = 0.7;
export const MAX_BALL_SPEED = 26;

// Controle do chute.
export const MAX_DRAG = 160;
export const MIN_DRAG = 10;
export const MAX_SHOT_SPEED = 22;
export const PICK_TOLERANCE = 6;

// Fim da jogada.
export const STOP_SPEED = 0.08;
export const SETTLE_FRAMES = 20;

// Regras.
export const GOALS_TO_WIN = 3;
export const GOAL_PAUSE_MS = 1600;
export const FIRST_TEAM: Team = 'black';

export const TEAM_NAMES: Record<Team, string> = {
  black: 'Preto',
  blue: 'Azul',
};

export const TEAM_COLORS: Record<Team, { main: string; light: string; ring: string }> = {
  black: { main: '#1b1b20', light: '#4a4a55', ring: '#d9d9d9' },
  blue: { main: '#1c56d6', light: '#5b8cff', ring: '#e8f0ff' },
};

/** Formação de saída do time que defende o lado esquerdo (Preto). */
export const LEFT_FORMATION: Vec[] = [
  { x: FIELD.left + 45, y: CENTER.y },
  { x: FIELD.left + 190, y: CENTER.y - 110 },
  { x: FIELD.left + 190, y: CENTER.y + 110 },
  { x: CENTER.x - 140, y: CENTER.y - 70 },
  { x: CENTER.x - 140, y: CENTER.y + 70 },
];

/** Formação espelhada para o time que defende o lado direito (Azul). */
export const RIGHT_FORMATION: Vec[] = LEFT_FORMATION.map((p) => ({
  x: 2 * CENTER.x - p.x,
  y: p.y,
}));

export function otherTeam(team: Team): Team {
  return team === 'black' ? 'blue' : 'black';
}

