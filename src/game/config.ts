import type { Club, KitDesign, MatchSelections, Team, Vec } from './types';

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
export const MATCH_DURATION_SECONDS = 5 * 60;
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

/** 10 clubes brasileiros com Uniforme 1 (titular) e Uniforme 2 (reserva). */
export const CLUBS: Club[] = [
  {
    id: 'atletico-mg',
    name: 'Atlético Mineiro',
    shortName: 'CAM',
    headerColor: '#ffb000',
    kits: {
      1: {
        label: 'Listrado preto e branco',
        pattern: 'v-stripes',
        colors: ['#16161a', '#ffffff'],
        ringColor: '#ffb000',
        numberColor: '#ffb000',
        sideColor: '#0a0a0d',
      },
      2: {
        label: 'Branco',
        pattern: 'solid',
        colors: ['#f5f5f7'],
        ringColor: '#16161a',
        numberColor: '#16161a',
        sideColor: '#b8b8c0',
      },
    },
  },
  {
    id: 'flamengo',
    name: 'Flamengo',
    shortName: 'FLA',
    headerColor: '#ff3b3b',
    kits: {
      1: {
        label: 'Listrado vermelho e preto',
        pattern: 'h-stripes',
        colors: ['#d61f26', '#16161a'],
        ringColor: '#ffffff',
        numberColor: '#ffffff',
        sideColor: '#0a0a0d',
      },
      2: {
        label: 'Branco com detalhes vermelhos',
        pattern: 'solid',
        colors: ['#f5f5f7'],
        ringColor: '#d61f26',
        numberColor: '#d61f26',
        sideColor: '#9e191e',
      },
    },
  },
  {
    id: 'palmeiras',
    name: 'Palmeiras',
    shortName: 'PAL',
    headerColor: '#2ee67a',
    kits: {
      1: {
        label: 'Verde',
        pattern: 'solid',
        colors: ['#006437'],
        ringColor: '#ffffff',
        numberColor: '#ffffff',
        sideColor: '#004224',
      },
      2: {
        label: 'Branco',
        pattern: 'solid',
        colors: ['#f5f5f7'],
        ringColor: '#006437',
        numberColor: '#006437',
        sideColor: '#b8b8c0',
      },
    },
  },
  {
    id: 'corinthians',
    name: 'Corinthians',
    shortName: 'COR',
    headerColor: '#ffffff',
    kits: {
      1: {
        label: 'Branco',
        pattern: 'solid',
        colors: ['#f5f5f7'],
        ringColor: '#16161a',
        numberColor: '#16161a',
        sideColor: '#b8b8c0',
      },
      2: {
        label: 'Preto',
        pattern: 'solid',
        colors: ['#16161a'],
        ringColor: '#ffffff',
        numberColor: '#ffb000',
        sideColor: '#0a0a0d',
      },
    },
  },
  {
    id: 'cruzeiro',
    name: 'Cruzeiro',
    shortName: 'CRU',
    headerColor: '#5b8cff',
    kits: {
      1: {
        label: 'Azul',
        pattern: 'solid',
        colors: ['#1c56d6'],
        ringColor: '#ffffff',
        numberColor: '#ffffff',
        sideColor: '#10378f',
      },
      2: {
        label: 'Branco',
        pattern: 'solid',
        colors: ['#f5f5f7'],
        ringColor: '#1c56d6',
        numberColor: '#1c56d6',
        sideColor: '#b8b8c0',
      },
    },
  },
  {
    id: 'sao-paulo',
    name: 'São Paulo FC',
    shortName: 'SAO',
    headerColor: '#ff4d4d',
    kits: {
      1: {
        label: 'Branco (faixa vermelha e preta)',
        pattern: 'chest-band',
        colors: ['#f5f5f7', '#d61f26', '#16161a'],
        ringColor: '#d61f26',
        numberColor: '#16161a',
        sideColor: '#b8b8c0',
      },
      2: {
        label: 'Vermelho',
        pattern: 'solid',
        colors: ['#d61f26'],
        ringColor: '#ffffff',
        numberColor: '#ffffff',
        sideColor: '#8f1217',
      },
    },
  },
  {
    id: 'santos',
    name: 'Santos FC',
    shortName: 'SAN',
    headerColor: '#ffd23c',
    kits: {
      1: {
        label: 'Branco',
        pattern: 'solid',
        colors: ['#f5f5f7'],
        ringColor: '#16161a',
        numberColor: '#16161a',
        sideColor: '#b8b8c0',
      },
      2: {
        label: 'Preto',
        pattern: 'solid',
        colors: ['#16161a'],
        ringColor: '#ffb000',
        numberColor: '#ffb000',
        sideColor: '#0a0a0d',
      },
    },
  },
  {
    id: 'gremio',
    name: 'Grêmio',
    shortName: 'GRE',
    headerColor: '#38b6ff',
    kits: {
      1: {
        label: 'Listrado azul, preto e branco',
        pattern: 'v-stripes',
        colors: ['#0d80bf', '#16161a', '#ffffff'],
        ringColor: '#ffffff',
        numberColor: '#ffd23c',
        sideColor: '#074d73',
      },
      2: {
        label: 'Branco',
        pattern: 'solid',
        colors: ['#f5f5f7'],
        ringColor: '#0d80bf',
        numberColor: '#0d80bf',
        sideColor: '#b8b8c0',
      },
    },
  },
  {
    id: 'internacional',
    name: 'Internacional',
    shortName: 'INT',
    headerColor: '#ff3b3b',
    kits: {
      1: {
        label: 'Vermelho',
        pattern: 'solid',
        colors: ['#d61f26'],
        ringColor: '#ffffff',
        numberColor: '#ffffff',
        sideColor: '#8f1217',
      },
      2: {
        label: 'Branco',
        pattern: 'solid',
        colors: ['#f5f5f7'],
        ringColor: '#d61f26',
        numberColor: '#d61f26',
        sideColor: '#b8b8c0',
      },
    },
  },
  {
    id: 'vasco',
    name: 'Vasco da Gama',
    shortName: 'VAS',
    headerColor: '#ffffff',
    kits: {
      1: {
        label: 'Preto (faixa diagonal branca)',
        pattern: 'sash',
        colors: ['#16161a', '#ffffff'],
        ringColor: '#ffffff',
        numberColor: '#ffb000',
        sideColor: '#0a0a0d',
      },
      2: {
        label: 'Branco (faixa diagonal preta)',
        pattern: 'sash',
        colors: ['#f5f5f7', '#16161a'],
        ringColor: '#16161a',
        numberColor: '#d61f26',
        sideColor: '#b8b8c0',
      },
    },
  },
];

export const DEFAULT_SELECTIONS: MatchSelections = {
  black: { clubId: 'atletico-mg', kit: 1 },
  blue: { clubId: 'cruzeiro', kit: 1 },
};

export function getClub(clubId: string): Club {
  return CLUBS.find((c) => c.id === clubId) ?? CLUBS[0];
}

export function getKitDesign(sel: { clubId: string; kit: 1 | 2 }): KitDesign {
  return getClub(sel.clubId).kits[sel.kit];
}

/** Formação de saída do time que defende o lado esquerdo (Time 1). */
export const LEFT_FORMATION: Vec[] = [
  { x: FIELD.left + 45, y: CENTER.y },
  { x: FIELD.left + 190, y: CENTER.y - 110 },
  { x: FIELD.left + 190, y: CENTER.y + 110 },
  { x: CENTER.x - 140, y: CENTER.y - 70 },
  { x: CENTER.x - 140, y: CENTER.y + 70 },
];

/** Formação espelhada para o time que defende o lado direito (Time 2). */
export const RIGHT_FORMATION: Vec[] = LEFT_FORMATION.map((p) => ({
  x: 2 * CENTER.x - p.x,
  y: p.y,
}));

export function otherTeam(team: Team): Team {
  return team === 'black' ? 'blue' : 'black';
}
