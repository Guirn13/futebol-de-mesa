import { getClub, type FormationId } from '../../../core';
import {
  IconBack,
  IconRefresh,
  IconTactics,
  IconTrophy,
  KitBadge,
} from '../../../shared';
import { getPlayerNextMatch } from '../services/tournamentService';
import type { Tournament } from '../types';
import { BracketGrid } from './BracketGrid';
import { TournamentStatusBanner } from './TournamentStatusBanner';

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
  const canEditFormation = !tournament.eliminated && tournament.status !== 'completed';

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
          <KitBadge kit={playerClub.kits[tournament.playerKit]} size="md" />
          <span className="tournament-player-name">
            <span className="name-full">{playerClub.name}</span>
            <span className="name-short">{playerClub.shortName}</span>
          </span>
          {canEditFormation && (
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

      <TournamentStatusBanner
        tournament={tournament}
        nextMatch={nextMatch}
        onPlayNextMatch={onPlayNextMatch}
        onSimulateRemaining={onSimulateRemaining}
        onOpenFormationModal={onOpenFormationModal}
        onOpenChampionScreen={onOpenChampionScreen}
      />

      <BracketGrid
        tournament={tournament}
        nextMatch={nextMatch}
        showChampionCard
      />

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

