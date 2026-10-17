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
import { TournamentBracket } from '../components/tournament/TournamentBracket';
import { TournamentChampion } from '../components/tournament/TournamentChampion';
import {
  createTournament,
  getPhaseDifficulty,
  getPlayerNextMatch,
  pickOpponentKit,
  recordPlayerMatchResult,
  simulateRemainingTournament,
} from '../features/tournament/tournamentService';
import type { Tournament } from '../features/tournament/types';
import { type AIDifficulty, computeAIShot } from '../game/ai';
import {
  DEFAULT_SELECTIONS,
  FIRST_TEAM,
  GOAL_PAUSE_MS,
  GOALS_TO_WIN,
  MATCH_DURATION_SECONDS,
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
  const [screen, setScreen] = useState<'menu' | 'bracket' | 'champion' | 'game'>('menu');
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
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);
  const [cpuDifficulty, setCpuDifficulty] = useState<AIDifficulty>('medium');

  const [remainingSeconds, setRemainingSeconds] = useState<number>(MATCH_DURATION_SECONDS);
  const [isOvertime, setIsOvertime] = useState<boolean>(false);
  const isOvertimeRef = useRef<boolean>(false);
  const remainingSecondsRef = useRef<number>(MATCH_DURATION_SECONDS);

  const [tournament, setTournament] = useState<Tournament | null>(null);
  const activeTournamentMatchId = useRef<string | null>(null);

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

  const finishMatch = useCallback(
    (winningTeam: Team, finalScore: Score) => {
      clearTimers();
      setWinner(winningTeam);
      setPhase('over');

      if (mode === 'tournament' && activeTournamentMatchId.current) {
        const matchId = activeTournamentMatchId.current;
        activeTournamentMatchId.current = null;
        setTournament((prev) =>
          prev
            ? recordPlayerMatchResult(prev, matchId, finalScore.black, finalScore.blue)
            : null,
        );
      }
    },
    [clearTimers, mode],
  );

  const resetClock = useCallback(() => {
    remainingSecondsRef.current = MATCH_DURATION_SECONDS;
    isOvertimeRef.current = false;
    setRemainingSeconds(MATCH_DURATION_SECONDS);
    setIsOvertime(false);
  }, []);

  const handleSelectTeam = useCallback(
    (team: Team, next: TeamSelection) => {
      setSelections((prev) => {
        if (mode !== 'tournament') {
          const opponent = otherTeam(team);
          if (prev[opponent].clubId === next.clubId) return prev;
        }
        return { ...prev, [team]: next };
      });
    },
    [mode],
  );

  const handleModeChange = useCallback(
    (nextMode: GameMode) => {
      setMode(nextMode);
      if (nextMode === 'cpu' || nextMode === 'tournament') {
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
      if ((mode === 'cpu' || mode === 'tournament') && team === 'blue') return;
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
      if ((mode === 'cpu' || mode === 'tournament') && team === 'blue') return;
      setFormationTargetTeam(
        mode === 'cpu' || mode === 'tournament' ? 'black' : (team ?? null),
      );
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
    resetClock();
    setCurrentTeam(FIRST_TEAM);
    setLastScorer(null);
    setWinner(null);
    setPhase('aiming');
  }, [clearTimers, formations, resetClock, world]);

  const startNewTournament = useCallback(() => {
    clearTimers();
    const created = createTournament(selections.black.clubId, selections.black.kit);
    setTournament(created);
    activeTournamentMatchId.current = null;
    setScreen('bracket');
  }, [clearTimers, selections.black]);

  const startGame = () => {
    if (mode === 'tournament') {
      startNewTournament();
      return;
    }
    setCpuDifficulty('medium');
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

  const startTournamentMatch = useCallback(() => {
    if (!tournament) return;
    const nextMatch = getPlayerNextMatch(tournament);
    if (!nextMatch || !nextMatch.homeTeamId || !nextMatch.awayTeamId) return;

    const opponentId =
      nextMatch.homeTeamId === tournament.playerTeamId
        ? nextMatch.awayTeamId
        : nextMatch.homeTeamId;
    const oppKit = pickOpponentKit(
      tournament.playerTeamId,
      tournament.playerKit,
      opponentId,
    );

    if (
      window.matchMedia('(max-width: 960px)').matches &&
      canUseFullscreen() &&
      !isDocumentFullscreen()
    ) {
      void toggleDocumentFullscreen();
    }

    setSelections({
      black: { clubId: tournament.playerTeamId, kit: tournament.playerKit },
      blue: { clubId: opponentId, kit: oppKit },
    });

    const matchFormations: MatchFormations = {
      black: formations.black,
      blue: DEFAULT_FORMATIONS.blue,
    };
    setFormations(matchFormations);
    setCpuDifficulty(getPhaseDifficulty(nextMatch.phase));

    activeTournamentMatchId.current = nextMatch.id;
    clearTimers();
    world.resetPositions(matchFormations);
    scoreRef.current = EMPTY_SCORE;
    setScore(EMPTY_SCORE);
    resetClock();
    setCurrentTeam(FIRST_TEAM);
    setLastScorer(null);
    setWinner(null);
    setPhase('aiming');
    setScreen('game');
  }, [clearTimers, formations.black, resetClock, tournament, world]);

  const handleSimulateRemainingTournament = useCallback(() => {
    setTournament((prev) => (prev ? simulateRemainingTournament(prev) : null));
  }, []);

  const backToMenu = () => {
    clearTimers();
    setConfirmLeaveOpen(false);
    activeTournamentMatchId.current = null;
    world.resetPositions(formations);
    setScreen('menu');
  };

  const returnToBracket = () => {
    clearTimers();
    setConfirmLeaveOpen(false);
    activeTournamentMatchId.current = null;
    world.resetPositions(formations);
    if (tournament?.status === 'completed' && tournament.championTeamId === tournament.playerTeamId) {
      setScreen('champion');
    } else {
      setScreen('bracket');
    }
  };

  const handleRequestMenuFromGame = () => {
    if (phase === 'over') {
      if (mode === 'tournament') {
        returnToBracket();
      } else {
        backToMenu();
      }
      return;
    }
    setConfirmLeaveOpen(true);
  };

  const handleConfirmForfeit = () => {
    clearTimers();
    setConfirmLeaveOpen(false);
    if (mode === 'tournament' && activeTournamentMatchId.current) {
      const matchId = activeTournamentMatchId.current;
      activeTournamentMatchId.current = null;
      const playerGoals = Math.min(scoreRef.current.black, GOALS_TO_WIN - 1);
      setTournament((prev) =>
        prev ? recordPlayerMatchResult(prev, matchId, playerGoals, GOALS_TO_WIN) : null,
      );
      world.resetPositions(formations);
      setScreen('bracket');
      return;
    }
    backToMenu();
  };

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
      screen !== 'game' ||
      (phase !== 'aiming' && phase !== 'moving') ||
      isOvertime ||
      formationModalOpen ||
      confirmLeaveOpen
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      if (remainingSecondsRef.current <= 1) {
        remainingSecondsRef.current = 0;
        setRemainingSeconds(0);
        // Se nenhuma peça estiver se movendo no instante 00:00, avalia imediatamente.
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
    screen,
    phase,
    isOvertime,
    formationModalOpen,
    confirmLeaveOpen,
    evaluateTimeUp,
    world,
  ]);

  // Jogada automática da Máquina quando for a vez do Time 2 ('blue') em 'cpu' ou 'tournament'.
  const isCpuTurn = (mode === 'cpu' || mode === 'tournament') && currentTeam === 'blue';

  useEffect(() => {
    if (
      screen !== 'game' ||
      phase !== 'aiming' ||
      !isCpuTurn ||
      formationModalOpen ||
      confirmLeaveOpen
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
    screen,
    phase,
    isCpuTurn,
    cpuDifficulty,
    formationModalOpen,
    confirmLeaveOpen,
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

  if (screen === 'bracket' && tournament) {
    return (
      <main className="app">
        <TournamentBracket
          tournament={tournament}
          playerFormation={formations.black}
          onPlayNextMatch={startTournamentMatch}
          onSimulateRemaining={handleSimulateRemainingTournament}
          onOpenFormationModal={() => openFormationModal('black')}
          onOpenChampionScreen={() => setScreen('champion')}
          onNewTournament={startNewTournament}
          onBackToMenu={backToMenu}
        />
        <FormationModal
          isOpen={formationModalOpen}
          mode={mode}
          selections={selections}
          formations={formations}
          targetTeam="black"
          onSelectFormation={handleSelectFormation}
          onClose={closeFormationModal}
        />
      </main>
    );
  }

  if (screen === 'champion' && tournament) {
    return (
      <main className="app">
        <TournamentChampion
          tournament={tournament}
          onNewTournament={startNewTournament}
          onViewBracket={() => setScreen('bracket')}
          onBackToMenu={backToMenu}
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
          remainingSeconds={remainingSeconds}
          isOvertime={isOvertime}
        />
        <GameControls
          isTournament={mode === 'tournament'}
          onNewMatch={newMatch}
          onMenu={handleRequestMenuFromGame}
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
                {isOvertime ? ' (Tempo Extra)' : ''}
              </p>
              {mode === 'tournament' ? (
                <div className="overlay-actions">
                  <button
                    className="btn btn-primary btn-large"
                    onClick={returnToBracket}
                  >
                    {tournament?.status === 'completed' &&
                    tournament.championTeamId === tournament.playerTeamId
                      ? 'Ver Tela de Campeão'
                      : 'Voltar ao Chaveamento'}
                  </button>
                </div>
              ) : (
                <div className="overlay-actions">
                  <button className="btn btn-primary btn-large" onClick={newMatch}>
                    Nova partida
                  </button>
                  <button className="btn btn-large" onClick={() => openFormationModal()}>
                    Escalação
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {confirmLeaveOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Confirmar saída da partida"
          onClick={() => setConfirmLeaveOpen(false)}
        >
          <div className="modal-card confirm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <h2>Abandonar partida?</h2>
              </div>
            </div>
            <p className="confirm-modal-text">
              Se voltar ao menu agora, você perderá a partida. Deseja confirmar?
            </p>
            <div className="overlay-actions">
              <button
                type="button"
                className="btn btn-large"
                onClick={() => setConfirmLeaveOpen(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-primary btn-large"
                onClick={handleConfirmForfeit}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      <FormationModal
        isOpen={formationModalOpen}
        mode={mode}
        selections={selections}
        formations={formations}
        targetTeam={formationTargetTeam}
        onSelectFormation={(team, id) => {
          if ((mode === 'cpu' || mode === 'tournament') && team === 'blue') return;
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
