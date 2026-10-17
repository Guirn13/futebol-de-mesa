import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FormationModal } from '../components/FormationSelector';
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
import {
  DEFAULT_FORMATIONS,
  type FormationId,
  type MatchFormations,
} from '../game/formations';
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
  const [formations, setFormations] = useState<MatchFormations>(DEFAULT_FORMATIONS);
  const [formationModalOpen, setFormationModalOpen] = useState(false);
  const [formationTargetTeam, setFormationTargetTeam] = useState<Team | null>(null);

  const [world] = useState(() => new PhysicsWorld(DEFAULT_FORMATIONS));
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

  const handleModeChange = useCallback(
    (nextMode: GameMode) => {
      setMode(nextMode);
      if (nextMode === 'cpu') {
        setFormations((prev) => {
          const next = { ...prev, blue: DEFAULT_FORMATIONS.blue };
          world.resetPositions(next);
          return next;
        });
      }
    },
    [world],
  );

  const handleSelectFormation = useCallback(
    (team: Team, formationId: FormationId) => {
      if (mode === 'cpu' && team === 'blue') return;
      setFormations((prev) => {
        const next = { ...prev, [team]: formationId };
        if (!world.isMoving && scoreRef.current.black === 0 && scoreRef.current.blue === 0) {
          world.resetPositions(next);
        }
        return next;
      });
    },
    [mode, world],
  );

  const openFormationModal = useCallback(
    (team?: Team) => {
      if (mode === 'cpu' && team === 'blue') return;
      setFormationTargetTeam(mode === 'cpu' ? 'black' : (team ?? null));
      setFormationModalOpen(true);
    },
    [mode],
  );

  const closeFormationModal = useCallback(() => {
    setFormationModalOpen(false);
  }, []);

  const newMatch = useCallback(() => {
    clearTimers();
    world.resetPositions(formations);
    scoreRef.current = EMPTY_SCORE;
    setScore(EMPTY_SCORE);
    setCurrentTeam(FIRST_TEAM);
    setLastScorer(null);
    setWinner(null);
    setPhase('aiming');
  }, [clearTimers, formations, world]);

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
    world.resetPositions(formations);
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
    if (screen !== 'game' || phase !== 'aiming' || !isCpuTurn || formationModalOpen) return;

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
  }, [screen, phase, isCpuTurn, formationModalOpen, world]);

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
          onModeChange={handleModeChange}
          selections={selections}
          formations={formations}
          onChange={handleSelectTeam}
          onOpenFormationModal={openFormationModal}
          onStart={startGame}
        />
        <FormationModal
          isOpen={formationModalOpen}
          mode={mode}
          selections={selections}
          formations={formations}
          targetTeam={formationTargetTeam}
          onSelectFormation={handleSelectFormation}
          onClose={closeFormationModal}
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
        <GameControls
          onNewMatch={newMatch}
          onSetup={() => openFormationModal()}
          onMenu={backToMenu}
        />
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
              <div className="overlay-actions">
                <button className="btn btn-primary btn-large" onClick={newMatch}>
                  Nova partida
                </button>
                <button className="btn btn-large" onClick={() => openFormationModal()}>
                  Escalação
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <FormationModal
        isOpen={formationModalOpen}
        mode={mode}
        selections={selections}
        formations={formations}
        targetTeam={formationTargetTeam}
        onSelectFormation={(team, id) => {
          if (mode === 'cpu' && team === 'blue') return;
          setFormations((prev) => {
            const next = { ...prev, [team]: id };
            world.resetPositions(next);
            return next;
          });
        }}
        onClose={closeFormationModal}
      />
    </main>
  );
}
