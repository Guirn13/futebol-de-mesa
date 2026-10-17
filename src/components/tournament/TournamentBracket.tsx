import { getClub } from '../../game/config';
import type { FormationId } from '../../game/formations';
import {
  getPhaseDifficultyLabel,
  getPhaseLabel,
  getPlayerFinalStanding,
  getPlayerNextMatch,
} from '../../features/tournament/tournamentService';
import type { Tournament } from '../../features/tournament/types';
import { BracketMatch, KitDot } from './BracketMatch';

interface TournamentBracketProps {
  tournament: Tournament;
  playerFormation: FormationId;
  onPlayNextMatch: () => void;
  onSimulateRemaining: () => void;
  onOpenFormationModal: () => void;
  onOpenChampionScreen: () => void;
  onNewTournament: () => void;
  onBackToMenu: () => void;
}

function IconTrophy() {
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
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}

function IconPlay() {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <polygon points="6 3 20 12 6 21 6 3" />
    </svg>
  );
}

function IconTactics() {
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
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="6" cy="18" r="2.5" />
      <circle cx="18" cy="12" r="2.5" />
      <path d="M8.5 6h4a3 3 0 0 1 3 3v.5" />
      <path d="M8.5 18h4a3 3 0 0 0 3-3v-.5" />
    </svg>
  );
}

function IconFastForward() {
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
      <polygon points="13 19 22 12 13 5 13 19" />
      <polygon points="2 19 11 12 2 5 2 19" />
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

export function TournamentBracket({
  tournament,
  playerFormation,
  onPlayNextMatch,
  onSimulateRemaining,
  onOpenFormationModal,
  onOpenChampionScreen,
  onNewTournament,
  onBackToMenu,
}: TournamentBracketProps) {
  const playerClub = getClub(tournament.playerTeamId);
  const nextMatch = getPlayerNextMatch(tournament);
  const quarterfinals = tournament.matches.filter((m) => m.phase === 'quarterfinal');
  const semifinals = tournament.matches.filter((m) => m.phase === 'semifinal');
  const finalMatch = tournament.matches.find((m) => m.phase === 'final') ?? null;

  const opponentId = nextMatch
    ? nextMatch.homeTeamId === tournament.playerTeamId
      ? nextMatch.awayTeamId
      : nextMatch.homeTeamId
    : null;
  const opponentClub = opponentId ? getClub(opponentId) : null;
  const championClub = tournament.championTeamId ? getClub(tournament.championTeamId) : null;

  return (
    <div className="menu tournament-screen">
      <div className="tournament-topbar">
        <div className="tournament-brand">
          <span className="tournament-trophy-badge">
            <IconTrophy />
          </span>
          <div className="tournament-brand-text">
            <h1>Copa de Botão</h1>
            <span>Mata-mata · 8 Clubes</span>
          </div>
        </div>

        <div className="tournament-player-summary">
          <KitDot kit={playerClub.kits[tournament.playerKit]} size="md" />
          <span className="tournament-player-name">
            <span className="name-full">{playerClub.name}</span>
            <span className="name-short">{playerClub.shortName}</span>
          </span>
          {!tournament.eliminated && tournament.status !== 'completed' && (
            <button
              type="button"
              className="btn-formation-pill"
              onClick={onOpenFormationModal}
            >
              <IconTactics />
              <span>Escalação: {playerFormation}</span>
            </button>
          )}
        </div>
      </div>

      {/* Banner de status do jogador / próximo jogo / eliminação / campeão */}
      {nextMatch && opponentClub && (
        <div className="tournament-banner is-active">
          <div className="tournament-banner-info">
            <span className="tournament-phase-pill">
              {getPhaseLabel(nextMatch.phase)} · {getPhaseDifficultyLabel(nextMatch.phase)}
            </span>
            <h2>
              <span>{playerClub.name}</span>
              <span className="banner-vs">×</span>
              <span>{opponentClub.name}</span>
            </h2>
            <p>Vença para avançar de fase no chaveamento.</p>
          </div>
          <div className="tournament-banner-actions">
            <button
              type="button"
              className="btn btn-large"
              onClick={onOpenFormationModal}
            >
              <IconTactics />
              <span>Escalação</span>
            </button>
            <button
              type="button"
              className="btn btn-primary btn-large btn-start"
              onClick={onPlayNextMatch}
            >
              <IconPlay />
              <span>Jogar Partida</span>
            </button>
          </div>
        </div>
      )}

      {tournament.eliminated && tournament.status !== 'completed' && (
        <div className="tournament-banner is-eliminated">
          <div className="tournament-banner-info">
            <span className="tournament-phase-pill is-danger">Eliminado</span>
            <h2>
              {playerClub.name} foi eliminado (
              {tournament.eliminatedInPhase
                ? getPhaseLabel(tournament.eliminatedInPhase)
                : 'Mata-mata'}
              )
            </h2>
            <p>
              Você pode acompanhar o chaveamento e simular o restante da competição para descobrir o campeão.
            </p>
          </div>
          <div className="tournament-banner-actions">
            <button
              type="button"
              className="btn btn-primary btn-large"
              onClick={onSimulateRemaining}
            >
              <IconFastForward />
              <span>Simular Torneio</span>
            </button>
          </div>
        </div>
      )}

      {tournament.status === 'completed' && championClub && (
        <div className="tournament-banner is-champion">
          <div className="tournament-banner-info">
            <span className="tournament-phase-pill">Torneio Encerrado</span>
            <h2>
              Campeão: {championClub.name} · Sua campanha: {getPlayerFinalStanding(tournament)}
            </h2>
          </div>
          <div className="tournament-banner-actions">
            <button
              type="button"
              className="btn btn-primary btn-large"
              onClick={onOpenChampionScreen}
            >
              <IconTrophy />
              <span>Ver Campeão</span>
            </button>
          </div>
        </div>
      )}

      {/* Chaveamento Visual (Quartas -> Semifinal -> Final -> Campeão) */}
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

            <div className={`bracket-champion-card ${championClub ? 'is-crowned' : ''}`}>
              <div className="bracket-champion-header">
                <IconTrophy />
                <span>Campeão</span>
              </div>
              {championClub ? (
                <div className="bracket-champion-team">
                  <KitDot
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
          </div>
        </div>
      </div>

      <div className="setup-actions tournament-footer-actions">
        <button type="button" className="btn btn-large" onClick={onBackToMenu}>
          <IconBack />
          <span>Voltar ao Menu</span>
        </button>
        <button type="button" className="btn btn-large" onClick={onNewTournament}>
          <IconRefresh />
          <span>Novo Torneio</span>
        </button>
      </div>
    </div>
  );
}

