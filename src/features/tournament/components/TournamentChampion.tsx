import { getClub } from '../../../core';
import { IconBack, IconRefresh, IconTrophy, KitBadge } from '../../../shared';
import {
  getChampionPath,
  getPhaseLabel,
  getPlayerFinalStanding,
} from '../services/tournamentService';
import type { Tournament } from '../types';
import { BracketGrid } from './BracketGrid';

interface TournamentChampionProps {
  tournament: Tournament;
  onNewTournament: () => void;
  onViewBracket: () => void;
  onBackToMenu: () => void;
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
  const hasPlayerWonTitle = tournament.championTeamId === tournament.playerTeamId;

  const finalMatch = tournament.matches.find((m) => m.phase === 'final');
  const championPath = getChampionPath(tournament);

  const championKit =
    championId === tournament.playerTeamId
      ? championClub.kits[tournament.playerKit]
      : championClub.kits[1];

  return (
    <div className="menu champion-screen">
      <div className="champion-hero">
        <div className="champion-icon-ring">
          <IconTrophy className="icon champion-trophy-svg" />
        </div>
        <span className="champion-kicker">
          {hasPlayerWonTitle
            ? 'Parabéns! Você conquistou a Copa de Botão!'
            : 'Campeão da Copa de Botão'}
        </span>
        <div className="champion-club-row">
          <KitBadge kit={championKit} size="lg" />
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

      <BracketGrid tournament={tournament} />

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

