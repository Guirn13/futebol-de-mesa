import {
  GOALS_TO_WIN,
  getClub,
  type GameMode,
  type MatchFormations,
  type MatchSelections,
  type Team,
  type TeamSelection,
} from '../../../core';
import {
  IconCpu,
  IconPlay,
  IconTrophy,
  IconUsers,
  KitBadge,
} from '../../../shared';
import { TeamSelectorCard } from './TeamSelectorCard';

interface MainMenuProps {
  mode: GameMode;
  onModeChange: (mode: GameMode) => void;
  selections: MatchSelections;
  formations: MatchFormations;
  onChange: (team: Team, next: TeamSelection) => void;
  onOpenFormationModal: (team?: Team) => void;
  onStart: () => void;
}

export function MainMenu({
  mode,
  onModeChange,
  selections,
  formations,
  onChange,
  onOpenFormationModal,
  onStart,
}: MainMenuProps) {
  const club1 = getClub(selections.black.clubId);
  const club2 = getClub(selections.blue.clubId);
  const isTournament = mode === 'tournament';

  return (
    <div className="menu">
      <div className="menu-header">
        {isTournament ? (
          <>
            <div className="menu-matchup">
              <div className="matchup-side matchup-left">
                <KitBadge kit={club1.kits[selections.black.kit]} size="lg" />
                <span className="team-black">
                  <span className="name-full">{club1.name}</span>
                  <span className="name-short">{club1.shortName}</span>
                </span>
              </div>
              <span className="matchup-vs">
                <IconTrophy />
                <span>COPA DE BOTÃO</span>
              </span>
            </div>
            <p className="menu-subtitle">
              Mata-mata com 8 equipes · Escolha seu clube e enfrente 7
              adversários sorteados rumo ao título
            </p>
          </>
        ) : (
          <>
            <div className="menu-matchup">
              <div className="matchup-side matchup-left">
                <KitBadge kit={club1.kits[selections.black.kit]} size="lg" />
                <span className="team-black">
                  <span className="name-full">{club1.name}</span>
                  <span className="name-short">{club1.shortName}</span>
                </span>
              </div>
              <span className="matchup-vs">
                <span>VS</span>
              </span>
              <div className="matchup-side matchup-right">
                <span className="team-blue">
                  <span className="name-full">{club2.name}</span>
                  <span className="name-short">{club2.shortName}</span>
                </span>
                <KitBadge kit={club2.kits[selections.blue.kit]} size="lg" />
              </div>
            </div>
            <p className="menu-subtitle">
              Arraste para trás para mirar e solte para chutar · 5 min ou{' '}
              {GOALS_TO_WIN} gols para vencer (Tempo Extra se empatar)
            </p>
          </>
        )}
      </div>

      <div className="mode-toggle" role="group" aria-label="Modo de jogo">
        <button
          type="button"
          className={`mode-btn ${mode === 'pvp' ? 'is-selected' : ''}`}
          onClick={() => onModeChange('pvp')}
        >
          <IconUsers />
          <span>Amigo Local</span>
        </button>
        <button
          type="button"
          className={`mode-btn ${mode === 'cpu' ? 'is-selected' : ''}`}
          onClick={() => onModeChange('cpu')}
        >
          <IconCpu />
          <span>Contra a Máquina (Médio)</span>
        </button>
        <button
          type="button"
          className={`mode-btn ${mode === 'tournament' ? 'is-selected' : ''}`}
          onClick={() => onModeChange('tournament')}
        >
          <IconTrophy />
          <span>Torneio</span>
        </button>
      </div>

      {isTournament ? (
        <div className="selectors-row is-single-selector">
          <TeamSelectorCard
            sideLabel="Seu Time no Torneio"
            badgeText="8 clubes · Eliminatório"
            sideClass="team-black"
            selection={selections.black}
            formationId={formations.black}
            disabledClubId=""
            onSelect={(next) => onChange('black', next)}
            onOpenFormation={() => onOpenFormationModal('black')}
          />
        </div>
      ) : (
        <div className="selectors-row">
          <TeamSelectorCard
            sideLabel="Jogador 1"
            sideClass="team-black"
            selection={selections.black}
            formationId={formations.black}
            disabledClubId={selections.blue.clubId}
            onSelect={(next) => onChange('black', next)}
            onOpenFormation={() => onOpenFormationModal('black')}
          />
          <TeamSelectorCard
            sideLabel={mode === 'cpu' ? 'Máquina' : 'Jogador 2'}
            badgeText={mode === 'cpu' ? 'Nível Médio' : undefined}
            isCpu={mode === 'cpu'}
            sideClass="team-blue"
            selection={selections.blue}
            formationId={formations.blue}
            disabledClubId={selections.black.clubId}
            onSelect={(next) => onChange('blue', next)}
            onOpenFormation={() => onOpenFormationModal('blue')}
          />
        </div>
      )}

      <div className="setup-actions">
        <button
          type="button"
          className="btn btn-primary btn-large btn-start"
          onClick={onStart}
        >
          {isTournament ? <IconTrophy /> : <IconPlay />}
          <span>
            {isTournament ? 'Sortear e Iniciar Torneio' : 'Iniciar Partida'}
          </span>
        </button>
      </div>
    </div>
  );
}

