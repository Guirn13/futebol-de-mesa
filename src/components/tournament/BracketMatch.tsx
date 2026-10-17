import { getClub } from '../../game/config';
import type { KitDesign } from '../../game/types';
import type { TournamentMatch } from '../../features/tournament/types';

interface BracketMatchProps {
  match: TournamentMatch;
  playerTeamId: string;
  playerKit: 1 | 2;
  championTeamId: string | null;
  isNextPlayerMatch: boolean;
}

export function KitDot({
  kit,
  size = 'sm',
}: {
  kit: KitDesign;
  size?: 'sm' | 'md' | 'lg';
}) {
  const { pattern, colors, ringColor } = kit;
  let background = colors[0];
  if (pattern === 'v-stripes') {
    if (colors.length === 3) {
      background = `repeating-linear-gradient(90deg, ${colors[0]} 0 5px, ${colors[1]} 5px 10px, ${colors[2]} 10px 15px)`;
    } else {
      background = `repeating-linear-gradient(90deg, ${colors[0]} 0 6px, ${colors[1]} 6px 12px)`;
    }
  } else if (pattern === 'h-stripes') {
    background = `repeating-linear-gradient(180deg, ${colors[0]} 0 6px, ${colors[1]} 6px 12px)`;
  } else if (pattern === 'chest-band') {
    background = `linear-gradient(180deg, ${colors[0]} 0 32%, ${colors[1]} 32% 48%, ${colors[0]} 48% 54%, ${colors[2]} 54% 70%, ${colors[0]} 70% 100%)`;
  } else if (pattern === 'sash') {
    background = `linear-gradient(135deg, ${colors[0]} 0 38%, ${colors[1]} 38% 62%, ${colors[0]} 62% 100%)`;
  }

  return (
    <span
      className={`kit-badge kit-badge-${size}`}
      style={{
        background,
        borderColor: ringColor,
      }}
    />
  );
}

function IconCheck() {
  return (
    <svg
      className="icon icon-xs"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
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

  const renderSlot = (teamId: string | null, score: number | null) => {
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
    const isWinner = isCompleted && match.winnerTeamId === teamId;
    const isLoser = isCompleted && match.winnerTeamId !== null && match.winnerTeamId !== teamId;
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
          <KitDot kit={kit} size="sm" />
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
          {isWinner && match.decidedByPenalties && (
            <span className="bracket-pen-tag" title="Classificado nos pênaltis">
              P
            </span>
          )}
        </span>
      </div>
    );
  };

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
      {renderSlot(match.homeTeamId, match.homeScore)}
      {renderSlot(match.awayTeamId, match.awayScore)}
    </div>
  );
}

