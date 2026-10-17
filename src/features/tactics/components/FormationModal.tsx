import {
  FORMATIONS,
  getClub,
  type FormationId,
  type GameMode,
  type MatchFormations,
  type MatchSelections,
  type Team,
} from '../../../core';
import { IconClose, IconTactics } from '../../../shared';

interface FormationModalProps {
  isOpen: boolean;
  mode: GameMode;
  selections: MatchSelections;
  formations: MatchFormations;
  targetTeam?: Team | null;
  onSelectFormation: (team: Team, formationId: FormationId) => void;
  onClose: () => void;
}

export function FormationModal({
  isOpen,
  mode,
  selections,
  formations,
  targetTeam,
  onSelectFormation,
  onClose,
}: FormationModalProps) {
  if (!isOpen) return null;

  const teamsToShow: Team[] =
    mode === 'cpu' || mode === 'tournament'
      ? ['black']
      : targetTeam
        ? [targetTeam]
        : ['black', 'blue'];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Escolher escalação"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <IconTactics />
            <h2>Escalação</h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Fechar"
          >
            <IconClose />
          </button>
        </div>

        <div className={`modal-teams ${teamsToShow.length === 1 ? 'is-single' : ''}`}>
          {teamsToShow.map((team) => {
            const club = getClub(selections[team].clubId);
            const activeFormation = formations[team];
            const sideLabel =
              team === 'black'
                ? 'Jogador 1'
                : mode === 'cpu'
                  ? 'Máquina'
                  : 'Jogador 2';

            return (
              <div key={team} className="modal-team-block">
                <div className="modal-team-header">
                  <span className={`selector-tag team-${team}`}>{sideLabel}</span>
                  <span className="modal-club-name">
                    <span className="name-full">{club.name}</span>
                    <span className="name-short">{club.shortName}</span>
                  </span>
                </div>

                <div className="modal-formation-options">
                  {FORMATIONS.map((f) => {
                    const isSelected = f.id === activeFormation;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        className={`modal-formation-btn ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => {
                          onSelectFormation(team, f.id);
                          if (teamsToShow.length === 1) {
                            onClose();
                          }
                        }}
                      >
                        <span className="modal-formation-code">{f.id}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

