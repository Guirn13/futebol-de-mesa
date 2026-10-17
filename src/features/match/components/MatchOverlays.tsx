import {
  getClub,
  type GameMode,
  type MatchSelections,
  type Phase,
  type Score,
  type Team,
} from '../../../core';

interface MatchOverlaysProps {
  phase: Phase;
  lastScorer: Team | null;
  winner: Team | null;
  score: Score;
  isOvertime: boolean;
  mode: GameMode;
  selections: MatchSelections;
  isPlayerTournamentChampion?: boolean;
  onNewMatch: () => void;
  onOpenFormationModal: () => void;
  onReturnToBracket: () => void;
}

export function MatchOverlays({
  phase,
  lastScorer,
  winner,
  score,
  isOvertime,
  mode,
  selections,
  isPlayerTournamentChampion = false,
  onNewMatch,
  onOpenFormationModal,
  onReturnToBracket,
}: MatchOverlaysProps) {
  if (phase === 'goal' && lastScorer) {
    return (
      <div className="overlay overlay-goal">
        <div className={`overlay-card team-${lastScorer}`}>
          <h2>GOOOL!</h2>
          <p>{getClub(selections[lastScorer].clubId).name}</p>
        </div>
      </div>
    );
  }

  if (phase === 'over' && winner) {
    const isTournament = mode === 'tournament';
    const tournamentButtonLabel = isPlayerTournamentChampion
      ? 'Ver Tela de Campeão'
      : 'Voltar ao Chaveamento';

    return (
      <div className="overlay">
        <div className={`overlay-card team-${winner}`}>
          <h2>{getClub(selections[winner].clubId).name} venceu!</h2>
          <p>
            {score.black} × {score.blue}
            {isOvertime ? ' (Tempo Extra)' : ''}
          </p>
          {isTournament ? (
            <div className="overlay-actions">
              <button
                type="button"
                className="btn btn-primary btn-large"
                onClick={onReturnToBracket}
              >
                {tournamentButtonLabel}
              </button>
            </div>
          ) : (
            <div className="overlay-actions">
              <button
                type="button"
                className="btn btn-primary btn-large"
                onClick={onNewMatch}
              >
                Nova partida
              </button>
              <button
                type="button"
                className="btn btn-large"
                onClick={onOpenFormationModal}
              >
                Escalação
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}

