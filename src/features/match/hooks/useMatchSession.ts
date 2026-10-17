import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_FORMATIONS,
  FIRST_TEAM,
  GOAL_PAUSE_MS,
  GOALS_TO_WIN,
  MATCH_DURATION_SECONDS,
  otherTeam,
  type GameMode,
  type MatchFormations,
  type Phase,
  type Score,
  type Team,
} from '../../../core';
import { type AIDifficulty, computeAIShot } from '../engine/ai';
import { PhysicsWorld } from '../engine/physics';

const EMPTY_SCORE: Score = { black: 0, blue: 0 };
const CPU_THINK_MS = 650;

interface UseMatchSessionOptions {
  mode: GameMode;
  formations: MatchFormations;
  isActiveScreen: boolean;
  isPausedByModal: boolean;
  onMatchFinished?: (winningTeam: Team, finalScore: Score) => void;
}

export function useMatchSession({
  mode,
  formations,
  isActiveScreen,
  isPausedByModal,
  onMatchFinished,
}: UseMatchSessionOptions) {
  const [phase, setPhase] = useState<Phase>('aiming');
  const [score, setScore] = useState<Score>(EMPTY_SCORE);
  const [currentTeam, setCurrentTeam] = useState<Team>(FIRST_TEAM);
  const [lastScorer, setLastScorer] = useState<Team | null>(null);
  const [winner, setWinner] = useState<Team | null>(null);
  const [cpuDifficulty, setCpuDifficulty] = useState<AIDifficulty>('medium');

  const [remainingSeconds, setRemainingSeconds] = useState<number>(MATCH_DURATION_SECONDS);
  const [isOvertime, setIsOvertime] = useState<boolean>(false);
  const isOvertimeRef = useRef<boolean>(false);
  const remainingSecondsRef = useRef<number>(MATCH_DURATION_SECONDS);

  const [world] = useState(() => new PhysicsWorld(DEFAULT_FORMATIONS));
  const scoreRef = useRef<Score>(EMPTY_SCORE);
  const goalTimer = useRef<number | undefined>(undefined);
  const cpuTimer = useRef<number | undefined>(undefined);

  const onMatchFinishedRef = useRef(onMatchFinished);
  useEffect(() => {
    onMatchFinishedRef.current = onMatchFinished;
  }, [onMatchFinished]);

  const clearTimers = useCallback(() => {
    if (goalTimer.current !== undefined) {
      window.clearTimeout(goalTimer.current);
      goalTimer.current = undefined;
    }
    if (cpuTimer.current !== undefined) {
      window.clearTimeout(cpuTimer.current);
      cpuTimer.current = undefined;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const finishMatch = useCallback(
    (winningTeam: Team, finalScore: Score) => {
      clearTimers();
      setWinner(winningTeam);
      setPhase('over');
      onMatchFinishedRef.current?.(winningTeam, finalScore);
    },
    [clearTimers],
  );

  const resetClock = useCallback(() => {
    remainingSecondsRef.current = MATCH_DURATION_SECONDS;
    isOvertimeRef.current = false;
    setRemainingSeconds(MATCH_DURATION_SECONDS);
    setIsOvertime(false);
  }, []);

  const resetMatch = useCallback(
    (overrideFormations?: MatchFormations) => {
      clearTimers();
      world.resetPositions(overrideFormations ?? formations);
      scoreRef.current = EMPTY_SCORE;
      setScore(EMPTY_SCORE);
      resetClock();
      setCurrentTeam(FIRST_TEAM);
      setLastScorer(null);
      setWinner(null);
      setPhase('aiming');
    },
    [clearTimers, formations, resetClock, world],
  );

  const stopAndResetWorld = useCallback(
    (overrideFormations?: MatchFormations) => {
      clearTimers();
      world.resetPositions(overrideFormations ?? formations);
    },
    [clearTimers, formations, world],
  );

  const syncFormationsIfIdle = useCallback(
    (nextFormations: MatchFormations, forceReset = false) => {
      if (
        forceReset ||
        (!world.isMoving && scoreRef.current.black === 0 && scoreRef.current.blue === 0)
      ) {
        world.resetPositions(nextFormations);
      }
    },
    [world],
  );

  const handleShot = useCallback(() => setPhase('moving'), []);

  // Verifica se o tempo regulamentar acabou quando uma jogada para ou no segundo 0.
  const evaluateTimeUp = useCallback(() => {
    if (remainingSecondsRef.current > 0 || isOvertimeRef.current) return false;
    const current = scoreRef.current;
    if (current.black !== current.blue) {
      const winningTeam: Team = current.black > current.blue ? 'black' : 'blue';
      finishMatch(winningTeam, current);
      return true;
    }
    isOvertimeRef.current = true;
    setIsOvertime(true);
    return false;
  }, [finishMatch]);

  // A vez só muda quando todas as peças e a bola param.
  const handleSettled = useCallback(() => {
    if (evaluateTimeUp()) return;
    setCurrentTeam((t) => otherTeam(t));
    setPhase('aiming');
  }, [evaluateTimeUp]);

  // Cronômetro regressivo de 5 minutos da partida.
  useEffect(() => {
    if (
      !isActiveScreen ||
      (phase !== 'aiming' && phase !== 'moving') ||
      isOvertime ||
      isPausedByModal
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      if (remainingSecondsRef.current <= 1) {
        remainingSecondsRef.current = 0;
        setRemainingSeconds(0);
        if (!world.isMoving) {
          evaluateTimeUp();
        }
      } else {
        remainingSecondsRef.current -= 1;
        setRemainingSeconds(remainingSecondsRef.current);
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [
    isActiveScreen,
    phase,
    isOvertime,
    isPausedByModal,
    evaluateTimeUp,
    world,
  ]);

  // Jogada automática da Máquina quando for a vez do Time 2 ('blue') em 'cpu' ou 'tournament'.
  const isCpuTurn = (mode === 'cpu' || mode === 'tournament') && currentTeam === 'blue';

  useEffect(() => {
    if (
      !isActiveScreen ||
      phase !== 'aiming' ||
      !isCpuTurn ||
      isPausedByModal
    ) {
      return;
    }

    cpuTimer.current = window.setTimeout(() => {
      cpuTimer.current = undefined;
      if (world.isMoving) return;
      const decision = computeAIShot(world.snapshot(), 'blue', cpuDifficulty);
      if (!decision) return;
      world.shoot(decision.pieceId, decision.velocity);
      setPhase('moving');
    }, CPU_THINK_MS);

    return () => {
      if (cpuTimer.current !== undefined) {
        window.clearTimeout(cpuTimer.current);
        cpuTimer.current = undefined;
      }
    };
  }, [
    isActiveScreen,
    phase,
    isCpuTurn,
    cpuDifficulty,
    isPausedByModal,
    world,
  ]);

  const handleGoal = useCallback(
    (scorer: Team) => {
      const next = { ...scoreRef.current, [scorer]: scoreRef.current[scorer] + 1 };
      scoreRef.current = next;
      setScore(next);
      setLastScorer(scorer);

      // Vitória ao atingir 3 gols, ou Gol de Ouro no Tempo Extra, ou se o tempo zerou durante o chute.
      if (
        next[scorer] >= GOALS_TO_WIN ||
        isOvertimeRef.current ||
        (remainingSecondsRef.current <= 0 && next.black !== next.blue)
      ) {
        const winningTeam: Team =
          next[scorer] >= GOALS_TO_WIN || isOvertimeRef.current
            ? scorer
            : next.black > next.blue
              ? 'black'
              : 'blue';
        finishMatch(winningTeam, next);
        return;
      }

      // Se o tempo zerou exatamente no gol de empate, ativa o Tempo Extra após a saída.
      if (remainingSecondsRef.current <= 0 && next.black === next.blue) {
        isOvertimeRef.current = true;
        setIsOvertime(true);
      }

      setPhase('goal');
      clearTimers();
      goalTimer.current = window.setTimeout(() => {
        goalTimer.current = undefined;
        world.resetPositions();
        // Quem sofreu o gol dá a saída.
        setCurrentTeam(otherTeam(scorer));
        setPhase('aiming');
      }, GOAL_PAUSE_MS);
    },
    [clearTimers, finishMatch, world],
  );

  return {
    world,
    phase,
    score,
    currentTeam,
    lastScorer,
    winner,
    remainingSeconds,
    isOvertime,
    isCpuTurn,
    cpuDifficulty,
    setCpuDifficulty,
    resetMatch,
    stopAndResetWorld,
    syncFormationsIfIdle,
    clearTimers,
    handleShot,
    handleSettled,
    handleGoal,
  };
}

