import { getClub } from '../game/config';
import { FORMATIONS, type FormationId, type MatchFormations } from '../game/formations';
import type { GameMode, MatchSelections, Team } from '../game/types';

interface FormationModalProps {
  isOpen: boolean;
  mode: GameMode;
  selections: MatchSelections;
  formations: MatchFormations;
  targetTeam?: Team | null;
  onSelectFormation: (team: Team, formationId: FormationId) => void;
  onClose: () => void;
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

function IconClose() {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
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
                    const active = f.id === activeFormation;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        className={`modal-formation-btn ${active ? 'is-selected' : ''}`}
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
