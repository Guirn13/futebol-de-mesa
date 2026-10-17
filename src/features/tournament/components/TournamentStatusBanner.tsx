import { getClub } from '../../../core';
import { IconFastForward, IconPlay, IconTactics, IconTrophy } from '../../../shared';
import {
  getPhaseDifficultyLabel,
  getPhaseLabel,
  getPlayerFinalStanding,
} from '../services/tournamentService';
import type { Tournament, TournamentMatch } from '../types';

interface TournamentStatusBannerProps {
  tournament: Tournament;
  nextMatch: TournamentMatch | null;
  onPlayNextMatch: () => void;
  onSimulateRemaining: () => void;
  onOpenFormationModal: () => void;
  onOpenChampionScreen: () => void;
}

export function TournamentStatusBanner({
  tournament,
  nextMatch,
  onPlayNextMatch,
  onSimulateRemaining,
  onOpenFormationModal,
  onOpenChampionScreen,
}: TournamentStatusBannerProps) {
  const playerClub = getClub(tournament.playerTeamId);
  const opponentId = nextMatch
    ? nextMatch.homeTeamId === tournament.playerTeamId
      ? nextMatch.awayTeamId
      : nextMatch.homeTeamId
    : null;
  const opponentClub = opponentId ? getClub(opponentId) : null;
  const championClub = tournament.championTeamId
    ? getClub(tournament.championTeamId)
    : null;

  if (nextMatch && opponentClub) {
    return (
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
    );
  }

  if (tournament.eliminated && tournament.status !== 'completed') {
    return (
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
    );
  }

  if (tournament.status === 'completed' && championClub) {
    return (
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
    );
  }

  return null;
}

