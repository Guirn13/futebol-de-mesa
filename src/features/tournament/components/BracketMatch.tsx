import { getClub } from '../../../core';
import { IconCheck, KitBadge } from '../../../shared';
import type { TournamentMatch } from '../types';

interface BracketMatchProps {
  match: TournamentMatch;
  playerTeamId: string;
  playerKit: 1 | 2;
  championTeamId: string | null;
  isNextPlayerMatch: boolean;
}

interface BracketSlotProps {
  teamId: string | null;
  score: number | null;
  playerTeamId: string;
  playerKit: 1 | 2;
  isCompleted: boolean;
  winnerTeamId: string | null;
  decidedByPenalties?: boolean;
}

function BracketSlot({
  teamId,
  score,
  playerTeamId,
  playerKit,
  isCompleted,
  winnerTeamId,
  decidedByPenalties,
}: BracketSlotProps) {
  if (!teamId) {
    return (
      <div className="bracket-slot is-tbd">
        <span className="bracket-slot-team">
          <span className="bracket-tbd-dot" />
          <span className="bracket-team-label">A definir</span>
        </span>
        <span className="bracket-slot-score">—</span>
      </div>
    );
  }

  const club = getClub(teamId);
  const isPlayer = teamId === playerTeamId;
  const isWinner = isCompleted && winnerTeamId === teamId;
  const isLoser = isCompleted && winnerTeamId !== null && winnerTeamId !== teamId;
  const kit = isPlayer ? club.kits[playerKit] : club.kits[1];

  return (
    <div
      className={[
        'bracket-slot',
        isPlayer ? 'is-player' : '',
        isWinner ? 'is-winner' : '',
        isLoser ? 'is-loser' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="bracket-slot-team">
        <KitBadge kit={kit} size="sm" />
        <span className="bracket-team-label">
          <span className="name-full">{club.name}</span>
          <span className="name-short">{club.shortName}</span>
        </span>
        {isPlayer && <span className="bracket-you-tag">Você</span>}
        {isWinner && (
          <span className="bracket-win-icon" title="Classificado">
            <IconCheck />
          </span>
        )}
      </span>
      <span className="bracket-slot-score">
        {score !== null ? score : '—'}
        {isWinner && decidedByPenalties && (
          <span className="bracket-pen-tag" title="Classificado nos pênaltis">
            P
          </span>
        )}
      </span>
    </div>
  );
}

export function BracketMatch({
  match,
  playerTeamId,
  playerKit,
  championTeamId,
  isNextPlayerMatch,
}: BracketMatchProps) {
  const isCompleted = match.status === 'completed';
  const isChampionMatch =
    Boolean(championTeamId) && match.winnerTeamId === championTeamId;

  let statusLabel = 'Aguardando';
  if (isCompleted) {
    statusLabel = match.decidedByPenalties ? 'Fim (Pênaltis)' : 'Encerrado';
  } else if (isNextPlayerMatch) {
    statusLabel = 'Seu confronto';
  }

  return (
    <div
      className={[
        'bracket-match-card',
        isNextPlayerMatch ? 'is-next-match' : '',
        isCompleted ? 'is-completed' : '',
        isChampionMatch ? 'is-champion-path' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="bracket-match-meta">
        <span className="bracket-status-text">{statusLabel}</span>
      </div>
      <BracketSlot
        teamId={match.homeTeamId}
        score={match.homeScore}
        playerTeamId={playerTeamId}
        playerKit={playerKit}
        isCompleted={isCompleted}
        winnerTeamId={match.winnerTeamId}
        decidedByPenalties={match.decidedByPenalties}
      />
      <BracketSlot
        teamId={match.awayTeamId}
        score={match.awayScore}
        playerTeamId={playerTeamId}
        playerKit={playerKit}
        isCompleted={isCompleted}
        winnerTeamId={match.winnerTeamId}
        decidedByPenalties={match.decidedByPenalties}
      />
    </div>
  );
}

