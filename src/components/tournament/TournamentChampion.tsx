import { getClub } from '../../game/config';
import {
  getChampionPath,
  getPhaseLabel,
  getPlayerFinalStanding,
} from '../../features/tournament/tournamentService';
import type { Tournament } from '../../features/tournament/types';
import { BracketMatch, KitDot } from './BracketMatch';

interface TournamentChampionProps {
  tournament: Tournament;
  onNewTournament: () => void;
  onViewBracket: () => void;
  onBackToMenu: () => void;
}

function IconTrophy() {
  return (
    <svg
      className="icon champion-trophy-svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}

function IconRefresh() {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

function IconBack() {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </svg>
  );
}

export function TournamentChampion({
  tournament,
  onNewTournament,
  onViewBracket,
  onBackToMenu,
}: TournamentChampionProps) {
  const championId = tournament.championTeamId ?? tournament.playerTeamId;
  const championClub = getClub(championId);
  const playerClub = getClub(tournament.playerTeamId);
  const playerWonTitle = tournament.championTeamId === tournament.playerTeamId;

  const finalMatch = tournament.matches.find((m) => m.phase === 'final');
  const championPath = getChampionPath(tournament);
  const quarterfinals = tournament.matches.filter((m) => m.phase === 'quarterfinal');
  const semifinals = tournament.matches.filter((m) => m.phase === 'semifinal');

  const championKit =
    championId === tournament.playerTeamId
      ? championClub.kits[tournament.playerKit]
      : championClub.kits[1];

  return (
    <div className="menu champion-screen">
      <div className="champion-hero">
        <div className="champion-icon-ring">
          <IconTrophy />
        </div>
        <span className="champion-kicker">
          {playerWonTitle
            ? 'Parabéns! Você conquistou a Copa de Botão!'
            : 'Campeão da Copa de Botão'}
        </span>
        <div className="champion-club-row">
          <KitDot kit={championKit} size="lg" />
          <h1>{championClub.name}</h1>
        </div>

        {finalMatch && finalMatch.homeTeamId && finalMatch.awayTeamId && (
          <div className="champion-final-score">
            <span>{getClub(finalMatch.homeTeamId).name}</span>
            <strong>
              {finalMatch.homeScore} × {finalMatch.awayScore}
            </strong>
            <span>{getClub(finalMatch.awayTeamId).name}</span>
            {finalMatch.decidedByPenalties && (
              <span className="champion-pen-note">(Decidido nos pênaltis)</span>
            )}
          </div>
        )}

        <div className="champion-stats-row">
          <div className="champion-stat-pill">
            <span className="stat-label">Seu Time</span>
            <strong>{playerClub.name}</strong>
          </div>
          <div className="champion-stat-pill">
            <span className="stat-label">Posição Final</span>
            <strong>{getPlayerFinalStanding(tournament)}</strong>
          </div>
        </div>

        {championPath.length > 0 && (
          <div className="champion-path-box">
            <h3>Caminho até o Título</h3>
            <div className="champion-path-steps">
              {championPath.map((m) => {
                const home = m.homeTeamId ? getClub(m.homeTeamId) : null;
                const away = m.awayTeamId ? getClub(m.awayTeamId) : null;
                return (
                  <div key={m.id} className="champion-path-item">
                    <span className="path-phase">{getPhaseLabel(m.phase)}</span>
                    <span className="path-score">
                      {home?.shortName} {m.homeScore} × {m.awayScore} {away?.shortName}
                      {m.decidedByPenalties ? ' (P)' : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Chaveamento Completo */}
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
                isNextPlayerMatch={false}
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
                isNextPlayerMatch={false}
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
                isNextPlayerMatch={false}
              />
            )}
          </div>
        </div>
      </div>

      <div className="setup-actions tournament-footer-actions">
        <button type="button" className="btn btn-large" onClick={onBackToMenu}>
          <IconBack />
          <span>Voltar ao Menu</span>
        </button>
        <button type="button" className="btn btn-large" onClick={onViewBracket}>
          <span>Ver Chaveamento</span>
        </button>
        <button
          type="button"
          className="btn btn-primary btn-large btn-start"
          onClick={onNewTournament}
        >
          <IconRefresh />
          <span>Novo Torneio</span>
        </button>
      </div>
    </div>
  );
}

