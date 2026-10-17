import { useEffect, useRef } from 'react';
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  MAX_DRAG,
  MAX_SHOT_SPEED,
  MIN_DRAG,
  TIMESTEP,
  type KitDesign,
  type Phase,
  type Team,
  type Vec,
} from '../../../core';
import { drawGame } from '../engine/draw';
import type { PhysicsWorld } from '../engine/physics';
import type { AimState } from '../types';

const TOUCH_EXTRA_PICK_RADIUS = 14;
const MAX_FRAME_DELTA_MS = 100;

interface GameCanvasProps {
  world: PhysicsWorld;
  phase: Phase;
  currentTeam: Team;
  isCpuTurn: boolean;
  kits: Record<Team, KitDesign>;
  onShot: () => void;
  onSettled: () => void;
  onGoal: (scorer: Team) => void;
}

function computeAim(pieceId: string, from: Vec, to: Vec): AimState {
  const len = Math.hypot(from.x - to.x, from.y - to.y);
  return { pieceId, from, to, power: Math.min(len, MAX_DRAG) / MAX_DRAG };
}

/** Canvas do jogo: laço de simulação/desenho e controle pelo ponteiro. */
export function GameCanvas(props: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef(props);
  const aimRef = useRef<AimState | null>(null);
  const hoverRef = useRef<string | null>(null);

  useEffect(() => {
    propsRef.current = props;
  });

  // Laço principal: passo fixo de física + desenho a cada quadro.
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = CANVAS_WIDTH * dpr;
    canvas.height = CANVAS_HEIGHT * dpr;

    const world = props.world;
    let raf = 0;
    let last = performance.now();
    let acc = 0;

    const loop = (now: number) => {
      acc += Math.min(now - last, MAX_FRAME_DELTA_MS);
      last = now;

      while (acc >= TIMESTEP) {
        acc -= TIMESTEP;
        if (!world.isMoving) continue;
        const result = world.step();
        if (result.goalFor) {
          propsRef.current.onGoal(result.goalFor);
        } else if (result.settled) {
          propsRef.current.onSettled();
        }
      }

      const { phase, currentTeam, kits } = propsRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawGame(ctx, {
        ...world.snapshot(),
        aim: aimRef.current,
        hoverId: hoverRef.current,
        currentTeam,
        phase,
        kits,
      });
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [props.world]);

  // Limpa mira/hover quando a jogada não está mais em fase de mira.
  useEffect(() => {
    if (props.phase !== 'aiming') {
      aimRef.current = null;
      hoverRef.current = null;
      if (canvasRef.current) canvasRef.current.style.cursor = 'default';
    }
  }, [props.phase]);

  const toLogical = (e: React.PointerEvent<HTMLCanvasElement>): Vec => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * CANVAS_WIDTH) / rect.width,
      y: ((e.clientY - rect.top) * CANVAS_HEIGHT) / rect.height,
    };
  };

  const canAim = () =>
    propsRef.current.phase === 'aiming' &&
    !propsRef.current.isCpuTurn &&
    !propsRef.current.world.isMoving;

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canAim()) return;
    const { world, currentTeam } = propsRef.current;
    const point = toLogical(e);
    const extraRadius = e.pointerType === 'touch' ? TOUCH_EXTRA_PICK_RADIUS : 0;
    const id = world.pieceAt(point, currentTeam, extraRadius);
    if (!id) return;
    const from = world.getPiecePosition(id);
    if (!from) return;
    aimRef.current = computeAim(id, from, point);
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.style.cursor = 'grabbing';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const point = toLogical(e);
    const aim = aimRef.current;
    if (aim) {
      aimRef.current = computeAim(aim.pieceId, aim.from, point);
      return;
    }
    if (!canAim()) {
      hoverRef.current = null;
      return;
    }
    const { world, currentTeam } = propsRef.current;
    hoverRef.current = world.pieceAt(point, currentTeam);
    e.currentTarget.style.cursor = hoverRef.current ? 'grab' : 'default';
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const aim = aimRef.current;
    aimRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    e.currentTarget.style.cursor = 'default';
    if (!aim || !canAim()) return;

    const dx = aim.from.x - aim.to.x;
    const dy = aim.from.y - aim.to.y;
    const len = Math.hypot(dx, dy);
    if (len < MIN_DRAG) return;

    const speed = aim.power * MAX_SHOT_SPEED;
    propsRef.current.world.shoot(aim.pieceId, {
      x: (dx / len) * speed,
      y: (dy / len) * speed,
    });
    hoverRef.current = null;
    propsRef.current.onShot();
  };

  const handlePointerCancel = () => {
    aimRef.current = null;
  };

  return (
    <canvas
      ref={canvasRef}
      className="game-canvas"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onPointerLeave={() => {
        if (!aimRef.current) hoverRef.current = null;
      }}
    />
  );
}

