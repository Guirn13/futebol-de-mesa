import Matter from 'matter-js';
import {
  BALL_PHYSICS,
  BALL_RADIUS,
  BOUNDS_RESTITUTION,
  CENTER,
  FIELD,
  FIELD_WIDTH,
  GOAL_BOTTOM,
  GOAL_DEPTH,
  GOAL_TOP,
  GOAL_WIDTH,
  MAX_BALL_SPEED,
  PICK_TOLERANCE,
  PIECE_PHYSICS,
  PIECE_RADIUS,
  POST_RADIUS,
  SETTLE_FRAMES,
  STOP_SPEED,
  SUBSTEPS,
  TIMESTEP,
  WALL_RESTITUTION,
  WALL_THICKNESS,
} from './config';
import {
  DEFAULT_FORMATIONS,
  type MatchFormations,
  resolveFormationPositions,
} from './formations';
import type { Team, Vec, WorldSnapshot } from './types';

const { Engine, Bodies, Body, Composite } = Matter;

interface PieceBody {
  id: string;
  team: Team;
  number: number;
  body: Matter.Body;
}

export interface StepResult {
  /** Time que marcou o gol neste passo, se houver. */
  goalFor: Team | null;
  /** Verdadeiro quando todos os corpos pararam e a jogada terminou. */
  settled: boolean;
}

const NO_EVENT: StepResult = { goalFor: null, settled: false };

/*
 * Velocidades são expressas em "pixels por quadro de 60 FPS".
 * Como o motor roda com SUBSTEPS subpassos por quadro, a velocidade é
 * convertida para o deslocamento Verlet (position - positionPrev) de cada subpasso.
 */
/** `positionPrev` existe em tempo de execução, mas não está nos tipos do Matter.js. */
function prev(body: Matter.Body): Vec {
  return (body as Matter.Body & { positionPrev: Vec }).positionPrev;
}

function getVelocity(body: Matter.Body): Vec {
  const p = prev(body);
  return {
    x: (body.position.x - p.x) * SUBSTEPS,
    y: (body.position.y - p.y) * SUBSTEPS,
  };
}

function setVelocity(body: Matter.Body, v: Vec): void {
  const p = prev(body);
  p.x = body.position.x - v.x / SUBSTEPS;
  p.y = body.position.y - v.y / SUBSTEPS;
  body.velocity.x = v.x / SUBSTEPS;
  body.velocity.y = v.y / SUBSTEPS;
}

function speedOf(body: Matter.Body): number {
  const v = getVelocity(body);
  return Math.hypot(v.x, v.y);
}

/** Cria paredes laterais, linhas de fundo com abertura do gol, redes e traves. */
function createBoundaries(): Matter.Body[] {
  const T = WALL_THICKNESS;
  const wall = { isStatic: true, restitution: WALL_RESTITUTION, friction: 0, label: 'wall' };
  const fullWidth = FIELD_WIDTH + 2 * (GOAL_DEPTH + T) + 2 * T;
  const segmentHeight = GOAL_TOP - FIELD.top;

  const bodies: Matter.Body[] = [
    Bodies.rectangle(CENTER.x, FIELD.top - T / 2, fullWidth, T, wall),
    Bodies.rectangle(CENTER.x, FIELD.bottom + T / 2, fullWidth, T, wall),
  ];

  for (const side of [-1, 1]) {
    const lineX = side < 0 ? FIELD.left : FIELD.right;
    const wallX = lineX + (side * T) / 2;

    // Linha de fundo acima e abaixo da abertura do gol.
    bodies.push(
      Bodies.rectangle(wallX, FIELD.top + segmentHeight / 2, T, segmentHeight, wall),
      Bodies.rectangle(wallX, GOAL_BOTTOM + segmentHeight / 2, T, segmentHeight, wall),
    );

    // Rede: fundo e laterais do gol.
    bodies.push(
      Bodies.rectangle(lineX + side * (GOAL_DEPTH + T / 2), CENTER.y, T, GOAL_WIDTH + 2 * T, wall),
      Bodies.rectangle(lineX + (side * GOAL_DEPTH) / 2, GOAL_TOP - T / 2, GOAL_DEPTH, T, wall),
      Bodies.rectangle(lineX + (side * GOAL_DEPTH) / 2, GOAL_BOTTOM + T / 2, GOAL_DEPTH, T, wall),
    );

    // Traves.
    bodies.push(
      Bodies.circle(lineX, GOAL_TOP, POST_RADIUS, { ...wall, label: 'post' }),
      Bodies.circle(lineX, GOAL_BOTTOM, POST_RADIUS, { ...wall, label: 'post' }),
    );
  }

  return bodies;
}

/**
 * Correção de limites: se, por erro numérico, um corpo ultrapassar o campo
 * (ou a rede, quando estiver na abertura do gol), reposiciona e rebate.
 */
function keepInBounds(body: Matter.Body, r: number): void {
  let { x, y } = body.position;
  const v = getVelocity(body);
  let changed = false;

  const inGoalZone = x < FIELD.left || x > FIELD.right;
  const minY = inGoalZone ? GOAL_TOP + r : FIELD.top + r;
  const maxY = inGoalZone ? GOAL_BOTTOM - r : FIELD.bottom - r;
  if (y < minY) {
    y = minY;
    v.y = Math.abs(v.y) * BOUNDS_RESTITUTION;
    changed = true;
  } else if (y > maxY) {
    y = maxY;
    v.y = -Math.abs(v.y) * BOUNDS_RESTITUTION;
    changed = true;
  }

  const inMouth = y >= GOAL_TOP + r && y <= GOAL_BOTTOM - r;
  const minX = inMouth ? FIELD.left - GOAL_DEPTH + r : FIELD.left + r;
  const maxX = inMouth ? FIELD.right + GOAL_DEPTH - r : FIELD.right - r;
  if (x < minX) {
    x = minX;
    v.x = Math.abs(v.x) * BOUNDS_RESTITUTION;
    changed = true;
  } else if (x > maxX) {
    x = maxX;
    v.x = -Math.abs(v.x) * BOUNDS_RESTITUTION;
    changed = true;
  }

  if (changed) {
    Body.setPosition(body, { x, y });
    setVelocity(body, v);
  }
}

function limitSpeed(body: Matter.Body, max: number): void {
  const v = getVelocity(body);
  const speed = Math.hypot(v.x, v.y);
  if (speed > max) {
    setVelocity(body, { x: (v.x / speed) * max, y: (v.y / speed) * max });
  }
}

/** A bola precisa cruzar totalmente a linha do gol. */
function detectGoal(ball: Matter.Body): Team | null {
  const { x, y } = ball.position;
  if (y < GOAL_TOP || y > GOAL_BOTTOM) return null;
  if (x < FIELD.left - BALL_RADIUS) return 'blue'; // gol no lado do Preto
  if (x > FIELD.right + BALL_RADIUS) return 'black'; // gol no lado do Azul
  return null;
}

export class PhysicsWorld {
  private engine: Matter.Engine;
  private ball: Matter.Body;
  private pieces: PieceBody[] = [];
  private formations: MatchFormations = { ...DEFAULT_FORMATIONS };
  private moving = false;
  private stillFrames = 0;

  constructor(initialFormations: MatchFormations = DEFAULT_FORMATIONS) {
    this.formations = { ...initialFormations };
    this.engine = Engine.create({ gravity: { x: 0, y: 0, scale: 0 } });
    this.engine.positionIterations = 10;
    this.engine.velocityIterations = 8;

    Composite.add(this.engine.world, createBoundaries());

    this.ball = Bodies.circle(CENTER.x, CENTER.y, BALL_RADIUS, {
      ...BALL_PHYSICS,
      inertia: Infinity,
      label: 'ball',
    });
    Composite.add(this.engine.world, this.ball);

    const teams: Team[] = ['black', 'blue'];
    for (const team of teams) {
      const positions = resolveFormationPositions(this.formations[team], team);
      positions.forEach((pos, i) => {
        const body = Bodies.circle(pos.x, pos.y, PIECE_RADIUS, {
          ...PIECE_PHYSICS,
          inertia: Infinity,
          label: `${team}-${i + 1}`,
        });
        this.pieces.push({ id: `${team}-${i + 1}`, team, number: i + 1, body });
        Composite.add(this.engine.world, body);
      });
    }

    this.resetPositions();
  }

  get isMoving(): boolean {
    return this.moving;
  }

  /** Define as formações dos dois times e reposiciona os corpos físicos no campo. */
  setFormations(formations: MatchFormations): void {
    this.formations = { ...formations };
    this.resetPositions();
  }

  /** Reposiciona peças e bola para a saída de bola usando as formações selecionadas. */
  resetPositions(formations?: MatchFormations): void {
    if (formations) {
      this.formations = { ...formations };
    }
    const blackPositions = resolveFormationPositions(this.formations.black, 'black');
    const bluePositions = resolveFormationPositions(this.formations.blue, 'blue');

    for (const piece of this.pieces) {
      const positions = piece.team === 'black' ? blackPositions : bluePositions;
      const target = positions[piece.number - 1] ?? positions[0];
      Body.setPosition(piece.body, target);
      setVelocity(piece.body, { x: 0, y: 0 });
    }
    Body.setPosition(this.ball, CENTER);
    setVelocity(this.ball, { x: 0, y: 0 });
    this.moving = false;
    this.stillFrames = 0;
  }

  /** Retorna a peça do time indicado sob o ponto, se houver. */
  pieceAt(point: Vec, team: Team, extraRadius = 0): string | null {
    let best: string | null = null;
    let bestDist = PIECE_RADIUS + PICK_TOLERANCE + extraRadius;
    for (const piece of this.pieces) {
      if (piece.team !== team) continue;
      const d = Math.hypot(piece.body.position.x - point.x, piece.body.position.y - point.y);
      if (d <= bestDist) {
        best = piece.id;
        bestDist = d;
      }
    }
    return best;
  }

  getPiecePosition(id: string): Vec | null {
    const piece = this.pieces.find((p) => p.id === id);
    return piece ? { x: piece.body.position.x, y: piece.body.position.y } : null;
  }

  /** Aplica o chute (velocidade em px por quadro) e inicia a simulação. */
  shoot(id: string, velocity: Vec): void {
    if (this.moving) return;
    const piece = this.pieces.find((p) => p.id === id);
    if (!piece) return;
    setVelocity(piece.body, velocity);
    this.moving = true;
    this.stillFrames = 0;
  }

  /** Avança um quadro de simulação. */
  step(): StepResult {
    if (!this.moving) return NO_EVENT;

    for (let i = 0; i < SUBSTEPS; i++) {
      Engine.update(this.engine, TIMESTEP / SUBSTEPS);
      limitSpeed(this.ball, MAX_BALL_SPEED);
      keepInBounds(this.ball, BALL_RADIUS);
      for (const piece of this.pieces) keepInBounds(piece.body, PIECE_RADIUS);

      const scorer = detectGoal(this.ball);
      if (scorer) {
        this.stopAll();
        return { goalFor: scorer, settled: false };
      }
    }

    let maxSpeed = speedOf(this.ball);
    for (const piece of this.pieces) maxSpeed = Math.max(maxSpeed, speedOf(piece.body));

    this.stillFrames = maxSpeed < STOP_SPEED ? this.stillFrames + 1 : 0;
    if (this.stillFrames >= SETTLE_FRAMES) {
      this.stopAll();
      return { goalFor: null, settled: true };
    }
    return NO_EVENT;
  }

  snapshot(): WorldSnapshot {
    return {
      pieces: this.pieces.map((p) => ({
        id: p.id,
        team: p.team,
        number: p.number,
        x: p.body.position.x,
        y: p.body.position.y,
      })),
      ball: { x: this.ball.position.x, y: this.ball.position.y },
    };
  }

  private stopAll(): void {
    setVelocity(this.ball, { x: 0, y: 0 });
    for (const piece of this.pieces) setVelocity(piece.body, { x: 0, y: 0 });
    this.moving = false;
    this.stillFrames = 0;
  }
}
