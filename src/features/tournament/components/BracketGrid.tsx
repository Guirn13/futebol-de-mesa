import { getClub } from '../../../core';
import { IconTrophy, KitBadge } from '../../../shared';
import type { Tournament, TournamentMatch } from '../types';
import { BracketMatch } from './BracketMatch';

interface BracketGridProps {
  tournament: Tournament;
  nextMatch?: TournamentMatch | null;
  showChampionCard?: boolean;
}

export function BracketGrid({
  tournament,
  nextMatch = null,
  showChampionCard = false,
}: BracketGridProps) {
  const quarterfinals = tournament.matches.filter((m) => m.phase === 'quarterfinal');
  const semifinals = tournament.matches.filter((m) => m.phase === 'semifinal');
  const finalMatch = tournament.matches.find((m) => m.phase === 'final') ?? null;
  const championClub = tournament.championTeamId
    ? getClub(tournament.championTeamId)
    : null;

  return (
    <div className="bracket-grid">
      <div className="bracket-column">
        <h3 className="bracket-col-title">Quartas de Final</h3>
        <div className="bracket-col-matches">
          {quarterfinals.map((m) => (
            <BracketMatch
              key={m.id}
              match={m}
              playerTeamId={tournament.playerTeamId}
              playerKit={tournament.playerKit}
              championTeamId={tournament.championTeamId}
              isNextPlayerMatch={nextMatch?.id === m.id}
            />
          ))}
        </div>
      </div>

      <div className="bracket-column">
        <h3 className="bracket-col-title">Semifinal</h3>
        <div className="bracket-col-matches is-spaced">
          {semifinals.map((m) => (
            <BracketMatch
              key={m.id}
              match={m}
              playerTeamId={tournament.playerTeamId}
              playerKit={tournament.playerKit}
              championTeamId={tournament.championTeamId}
              isNextPlayerMatch={nextMatch?.id === m.id}
            />
          ))}
        </div>
      </div>

      <div className="bracket-column">
        <h3 className="bracket-col-title">Grande Final</h3>
        <div className="bracket-col-matches is-centered">
          {finalMatch && (
            <BracketMatch
              match={finalMatch}
              playerTeamId={tournament.playerTeamId}
              playerKit={tournament.playerKit}
              championTeamId={tournament.championTeamId}
              isNextPlayerMatch={nextMatch?.id === finalMatch.id}
            />
          )}

          {showChampionCard && (
            <div className={`bracket-champion-card ${championClub ? 'is-crowned' : ''}`}>
              <div className="bracket-champion-header">
                <IconTrophy />
                <span>Campeão</span>
              </div>
              {championClub ? (
                <div className="bracket-champion-team">
                  <KitBadge
                    kit={
                      championClub.id === tournament.playerTeamId
                        ? championClub.kits[tournament.playerKit]
                        : championClub.kits[1]
                    }
                    size="lg"
                  />
                  <strong>{championClub.name}</strong>
                </div>
              ) : (
                <span className="bracket-champion-tbd">A definir</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

