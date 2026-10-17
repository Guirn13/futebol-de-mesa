import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameCanvas } from '../components/GameCanvas';
import {
  GameControls,
  canUseFullscreen,
  isDocumentFullscreen,
  toggleDocumentFullscreen,
} from '../components/GameControls';
import { MainMenu } from '../components/MainMenu';
import { Scoreboard } from '../components/Scoreboard';
import { computeMediumAIShot } from '../game/ai';
import {
  DEFAULT_SELECTIONS,
  FIRST_TEAM,
  GOAL_PAUSE_MS,
  GOALS_TO_WIN,
  getClub,
  getKitDesign,
  otherTeam,
} from '../game/config';
import { PhysicsWorld } from '../game/physics';
import type { GameMode, MatchSelections, Phase, Score, Team, TeamSelection } from '../game/types';

const EMPTY_SCORE: Score = { black: 0, blue: 0 };
const CPU_THINK_MS = 650;

export default function App() {
  const [screen, setScreen] = useState<'menu' | 'game'>('menu');
  const [mode, setMode] = useState<GameMode>('pvp');
  const [phase, setPhase] = useState<Phase>('aiming');
  const [score, setScore] = useState<Score>(EMPTY_SCORE);
  const [currentTeam, setCurrentTeam] = useState<Team>(FIRST_TEAM);
  const [lastScorer, setLastScorer] = useState<Team | null>(null);
  const [winner, setWinner] = useState<Team | null>(null);
  const [selections, setSelections] = useState<MatchSelections>(DEFAULT_SELECTIONS);

  const [world] = useState(() => new PhysicsWorld());
  const scoreRef = useRef<Score>(EMPTY_SCORE);
  const goalTimer = useRef<number | undefined>(undefined);
  const cpuTimer = useRef<number | undefined>(undefined);

  const kits = useMemo(
    () => ({
      black: getKitDesign(selections.black),
      blue: getKitDesign(selections.blue),
    }),
    [selections],
  );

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

  const handleSelectTeam = useCallback((team: Team, next: TeamSelection) => {
    setSelections((prev) => {
      const opponent = otherTeam(team);
      if (prev[opponent].clubId === next.clubId) return prev;
      return { ...prev, [team]: next };
    });
  }, []);

  const newMatch = useCallback(() => {
    clearTimers();
    world.resetPositions();
    scoreRef.current = EMPTY_SCORE;
    setScore(EMPTY_SCORE);
    setCurrentTeam(FIRST_TEAM);
    setLastScorer(null);
    setWinner(null);
    setPhase('aiming');
  }, [clearTimers, world]);

  const startGame = () => {
    if (
      window.matchMedia('(max-width: 960px)').matches &&
      canUseFullscreen() &&
      !isDocumentFullscreen()
    ) {
      void toggleDocumentFullscreen();
    }
    newMatch();
    setScreen('game');
  };

  const backToMenu = () => {
    clearTimers();
    world.resetPositions();
    setScreen('menu');
  };

  const handleShot = useCallback(() => setPhase('moving'), []);

  // A vez só muda quando todas as peças e a bola param.
  const handleSettled = useCallback(() => {
    setCurrentTeam((t) => otherTeam(t));
    setPhase('aiming');
  }, []);

  // Jogada automática da Máquina (dificuldade média) quando for a vez do Time 2 ('blue').
  const isCpuTurn = mode === 'cpu' && currentTeam === 'blue';

  useEffect(() => {
    if (screen !== 'game' || phase !== 'aiming' || !isCpuTurn) return;

    cpuTimer.current = window.setTimeout(() => {
      cpuTimer.current = undefined;
      if (world.isMoving) return;
      const decision = computeMediumAIShot(world.snapshot(), 'blue');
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
  }, [screen, phase, isCpuTurn, world]);

  const handleGoal = useCallback(
    (scorer: Team) => {
      const next = { ...scoreRef.current, [scorer]: scoreRef.current[scorer] + 1 };
      scoreRef.current = next;
      setScore(next);
      setLastScorer(scorer);

      if (next[scorer] >= GOALS_TO_WIN) {
        setWinner(scorer);
        setPhase('over');
        return;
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
    [clearTimers, world],
  );

  if (screen === 'menu') {
    return (
      <main className="app">
        <MainMenu
          mode={mode}
          onModeChange={setMode}
          selections={selections}
          onChange={handleSelectTeam}
          onStart={startGame}
        />
      </main>
    );
  }

  return (
    <main className="app app-game">
      <div className="rotate-prompt" aria-hidden="true">
        <svg className="rotate-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
          <line x1="12" y1="18" x2="12.01" y2="18" />
        </svg>
        <h2>Gire o celular para a horizontal</h2>
        <p>O campo foi feito para jogar com a tela deitada.</p>
      </div>

      <div className="top-bar">
        <Scoreboard
          score={score}
          currentTeam={currentTeam}
          phase={phase}
          mode={mode}
          selections={selections}
        />
        <GameControls onNewMatch={newMatch} onMenu={backToMenu} />
      </div>

      <div className="board">
        <GameCanvas
          world={world}
          phase={phase}
          currentTeam={currentTeam}
          isCpuTurn={isCpuTurn}
          kits={kits}
          onShot={handleShot}
          onSettled={handleSettled}
          onGoal={handleGoal}
        />

        {phase === 'goal' && lastScorer && (
          <div className="overlay overlay-goal">
            <div className={`overlay-card team-${lastScorer}`}>
              <h2>GOOOL!</h2>
              <p>{getClub(selections[lastScorer].clubId).name}</p>
            </div>
          </div>
        )}

        {phase === 'over' && winner && (
          <div className="overlay">
            <div className={`overlay-card team-${winner}`}>
              <h2>{getClub(selections[winner].clubId).name} venceu!</h2>
              <p>
                {score.black} × {score.blue}
              </p>
              <button className="btn btn-primary btn-large" onClick={newMatch}>
                Nova partida
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
