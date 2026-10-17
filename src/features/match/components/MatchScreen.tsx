import type { GameMode, KitDesign, MatchSelections, Phase, Score, Team } from '../../../core';
import type { PhysicsWorld } from '../engine/physics';
import { ConfirmLeaveModal } from './ConfirmLeaveModal';
import { GameCanvas } from './GameCanvas';
import { GameControls } from './GameControls';
import { MatchOverlays } from './MatchOverlays';
import { RotateDevicePrompt } from './RotateDevicePrompt';
import { Scoreboard } from './Scoreboard';

interface MatchScreenProps {
  world: PhysicsWorld;
  score: Score;
  currentTeam: Team;
  phase: Phase;
  mode: GameMode;
  selections: MatchSelections;
  kits: Record<Team, KitDesign>;
  remainingSeconds: number;
  isOvertime: boolean;
  isCpuTurn: boolean;
  lastScorer: Team | null;
  winner: Team | null;
  isConfirmLeaveOpen: boolean;
  isPlayerTournamentChampion?: boolean;
  onShot: () => void;
  onSettled: () => void;
  onGoal: (scorer: Team) => void;
  onNewMatch: () => void;
  onRequestLeave: () => void;
  onCancelLeave: () => void;
  onConfirmForfeit: () => void;
  onOpenFormationModal: () => void;
  onReturnToBracket: () => void;
}

export function MatchScreen({
  world,
  score,
  currentTeam,
  phase,
  mode,
  selections,
  kits,
  remainingSeconds,
  isOvertime,
  isCpuTurn,
  lastScorer,
  winner,
  isConfirmLeaveOpen,
  isPlayerTournamentChampion = false,
  onShot,
  onSettled,
  onGoal,
  onNewMatch,
  onRequestLeave,
  onCancelLeave,
  onConfirmForfeit,
  onOpenFormationModal,
  onReturnToBracket,
}: MatchScreenProps) {
  return (
    <>
      <RotateDevicePrompt />

      <div className="match-layout">
        <div className="board">
          <GameCanvas
            world={world}
            phase={phase}
            currentTeam={currentTeam}
            isCpuTurn={isCpuTurn}
            kits={kits}
            onShot={onShot}
            onSettled={onSettled}
            onGoal={onGoal}
          />

          <MatchOverlays
            phase={phase}
            lastScorer={lastScorer}
            winner={winner}
            score={score}
            isOvertime={isOvertime}
            mode={mode}
            selections={selections}
            isPlayerTournamentChampion={isPlayerTournamentChampion}
            onNewMatch={onNewMatch}
            onOpenFormationModal={onOpenFormationModal}
            onReturnToBracket={onReturnToBracket}
          />
        </div>

        <aside className="match-sidebar">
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
            onNewMatch={onNewMatch}
            onMenu={onRequestLeave}
          />
        </aside>
      </div>

      <ConfirmLeaveModal
        isOpen={isConfirmLeaveOpen}
        onCancel={onCancelLeave}
        onConfirm={onConfirmForfeit}
      />
    </>
  );
}

