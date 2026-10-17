import { useCallback, useMemo, useState } from 'react';
import {
  DEFAULT_FORMATIONS,
  DEFAULT_SELECTIONS,
  getKitDesign,
  otherTeam,
  type FormationId,
  type GameMode,
  type MatchFormations,
  type MatchSelections,
  type Score,
  type Team,
  type TeamSelection,
} from '../core';
import { MatchScreen, useMatchSession } from '../features/match';
import { MainMenu } from '../features/menu';
import { FormationModal, useTactics } from '../features/tactics';
import {
  TournamentBracket,
  TournamentChampion,
  useTournament,
} from '../features/tournament';
import { requestMobileFullscreenIfNeeded } from '../shared';

type Screen = 'menu' | 'bracket' | 'champion' | 'game';

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [mode, setMode] = useState<GameMode>('pvp');
  const [selections, setSelections] = useState<MatchSelections>(DEFAULT_SELECTIONS);
  const [isConfirmLeaveOpen, setIsConfirmLeaveOpen] = useState(false);

  const {
    formations,
    setFormations,
    isFormationModalOpen,
    formationTargetTeam,
    openFormationModal,
    closeFormationModal,
    resetCpuFormation,
    updateTeamFormation,
  } = useTactics(mode);

  const {
    tournament,
    isPlayerChampion,
    startTournament,
    prepareNextMatch,
    recordActiveMatchResult,
    forfeitActiveMatch,
    clearActiveMatch,
    simulateRemaining,
  } = useTournament();

  const handleMatchFinished = useCallback(
    (_winningTeam: Team, finalScore: Score) => {
      if (mode === 'tournament') {
        recordActiveMatchResult(finalScore.black, finalScore.blue);
      }
    },
    [mode, recordActiveMatchResult],
  );

  const match = useMatchSession({
    mode,
    formations,
    isActiveScreen: screen === 'game',
    isPausedByModal: isFormationModalOpen || isConfirmLeaveOpen,
    onMatchFinished: handleMatchFinished,
  });

  const kits = useMemo(
    () => ({
      black: getKitDesign(selections.black),
      blue: getKitDesign(selections.blue),
    }),
    [selections],
  );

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
        const nextFormations = resetCpuFormation();
        match.stopAndResetWorld(nextFormations);
      }
    },
    [match, resetCpuFormation],
  );

  const handleSelectFormation = useCallback(
    (team: Team, formationId: FormationId, forceWorldReset = false) => {
      updateTeamFormation(team, formationId, (next) => {
        match.syncFormationsIfIdle(next, forceWorldReset);
      });
    },
    [match, updateTeamFormation],
  );

  const handleStartNewTournament = useCallback(() => {
    match.clearTimers();
    startTournament(selections.black);
    setScreen('bracket');
  }, [match, selections.black, startTournament]);

  const handleStartFromMenu = () => {
    if (mode === 'tournament') {
      handleStartNewTournament();
      return;
    }
    match.setCpuDifficulty('medium');
    requestMobileFullscreenIfNeeded();
    match.resetMatch();
    setScreen('game');
  };

  const handleStartTournamentMatch = useCallback(() => {
    const nextConfig = prepareNextMatch();
    if (!nextConfig) return;

    requestMobileFullscreenIfNeeded();
    setSelections({
      black: nextConfig.playerSelection,
      blue: nextConfig.opponentSelection,
    });

    const matchFormations: MatchFormations = {
      black: formations.black,
      blue: DEFAULT_FORMATIONS.blue,
    };
    setFormations(matchFormations);
    match.setCpuDifficulty(nextConfig.difficulty);
    match.resetMatch(matchFormations);
    setScreen('game');
  }, [formations.black, match, prepareNextMatch, setFormations]);

  const handleBackToMenu = () => {
    setIsConfirmLeaveOpen(false);
    clearActiveMatch();
    match.stopAndResetWorld();
    setScreen('menu');
  };

  const handleReturnToBracket = () => {
    setIsConfirmLeaveOpen(false);
    clearActiveMatch();
    match.stopAndResetWorld();
    setScreen(isPlayerChampion ? 'champion' : 'bracket');
  };

  const handleRequestLeaveFromGame = () => {
    if (match.phase === 'over') {
      if (mode === 'tournament') {
        handleReturnToBracket();
      } else {
        handleBackToMenu();
      }
      return;
    }
    setIsConfirmLeaveOpen(true);
  };

  const handleConfirmForfeit = () => {
    setIsConfirmLeaveOpen(false);
    if (mode === 'tournament') {
      forfeitActiveMatch(match.score.black);
      match.stopAndResetWorld();
      setScreen('bracket');
      return;
    }
    handleBackToMenu();
  };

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
          onStart={handleStartFromMenu}
        />
        <FormationModal
          isOpen={isFormationModalOpen}
          mode={mode}
          selections={selections}
          formations={formations}
          targetTeam={formationTargetTeam}
          onSelectFormation={(team, id) => handleSelectFormation(team, id, false)}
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
          onPlayNextMatch={handleStartTournamentMatch}
          onSimulateRemaining={simulateRemaining}
          onOpenFormationModal={() => openFormationModal('black')}
          onOpenChampionScreen={() => setScreen('champion')}
          onNewTournament={handleStartNewTournament}
          onBackToMenu={handleBackToMenu}
        />
        <FormationModal
          isOpen={isFormationModalOpen}
          mode={mode}
          selections={selections}
          formations={formations}
          targetTeam="black"
          onSelectFormation={(team, id) => handleSelectFormation(team, id, false)}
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
          onNewTournament={handleStartNewTournament}
          onViewBracket={() => setScreen('bracket')}
          onBackToMenu={handleBackToMenu}
        />
      </main>
    );
  }

  return (
    <main className="app app-game">
      <MatchScreen
        world={match.world}
        score={match.score}
        currentTeam={match.currentTeam}
        phase={match.phase}
        mode={mode}
        selections={selections}
        kits={kits}
        remainingSeconds={match.remainingSeconds}
        isOvertime={match.isOvertime}
        isCpuTurn={match.isCpuTurn}
        lastScorer={match.lastScorer}
        winner={match.winner}
        isConfirmLeaveOpen={isConfirmLeaveOpen}
        isPlayerTournamentChampion={isPlayerChampion}
        onShot={match.handleShot}
        onSettled={match.handleSettled}
        onGoal={match.handleGoal}
        onNewMatch={() => match.resetMatch()}
        onRequestLeave={handleRequestLeaveFromGame}
        onCancelLeave={() => setIsConfirmLeaveOpen(false)}
        onConfirmForfeit={handleConfirmForfeit}
        onOpenFormationModal={() => openFormationModal()}
        onReturnToBracket={handleReturnToBracket}
      />

      <FormationModal
        isOpen={isFormationModalOpen}
        mode={mode}
        selections={selections}
        formations={formations}
        targetTeam={formationTargetTeam}
        onSelectFormation={(team, id) => handleSelectFormation(team, id, true)}
        onClose={closeFormationModal}
      />
    </main>
  );
}
