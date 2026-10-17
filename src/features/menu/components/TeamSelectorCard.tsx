import {
  CLUBS,
  getClub,
  type FormationId,
  type TeamSelection,
} from '../../../core';
import {
  IconCpu,
  IconShirt,
  IconStar,
  IconTactics,
  IconUser,
  KitBadge,
} from '../../../shared';

interface TeamSelectorCardProps {
  sideLabel: string;
  badgeText?: string;
  isCpu?: boolean;
  sideClass: string;
  selection: TeamSelection;
  formationId: FormationId;
  disabledClubId: string;
  onSelect: (next: TeamSelection) => void;
  onOpenFormation: () => void;
}

export function TeamSelectorCard({
  sideLabel,
  badgeText,
  isCpu = false,
  sideClass,
  selection,
  formationId,
  disabledClubId,
  onSelect,
  onOpenFormation,
}: TeamSelectorCardProps) {
  const club = getClub(selection.clubId);
  const currentKit = club.kits[selection.kit];

  return (
    <div className="selector-card">
      <div className="selector-header">
        <div className="selector-title-group">
          <span className={`selector-tag ${sideClass}`}>
            {isCpu ? <IconCpu /> : <IconUser />}
            <span>{sideLabel}</span>
          </span>
          {badgeText && (
            <span className="selector-pill">
              <IconStar />
              <span>{badgeText}</span>
            </span>
          )}
        </div>
        <div className="selector-current">
          {!isCpu && (
            <button
              type="button"
              className="btn-formation-pill"
              onClick={onOpenFormation}
              title="Escolher escalação"
            >
              <IconTactics />
              <span>Escalação: {formationId}</span>
            </button>
          )}
          <span className="selector-club-name">
            <span className="name-full">{club.name}</span>
            <span className="name-short">{club.shortName}</span>
          </span>
          <KitBadge kit={currentKit} size="lg" />
        </div>
      </div>

      <div className="club-grid">
        {CLUBS.map((c) => {
          const isSelected = c.id === selection.clubId;
          const isTaken = c.id === disabledClubId;
          return (
            <button
              key={c.id}
              type="button"
              disabled={isTaken}
              title={isTaken ? 'Já escolhido pelo adversário' : c.name}
              className={`club-btn ${isSelected ? 'is-selected' : ''} ${isTaken ? 'is-disabled' : ''}`}
              onClick={() => {
                if (!isTaken) onSelect({ ...selection, clubId: c.id });
              }}
            >
              <KitBadge kit={c.kits[selection.kit]} size="sm" />
              <span className="club-btn-name">
                <span className="name-full">{c.name}</span>
                <span className="name-short">{c.shortName}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="kit-toggle">
        {([1, 2] as const).map((k) => {
          const kit = club.kits[k];
          const isSelected = selection.kit === k;
          return (
            <button
              key={k}
              type="button"
              className={`kit-btn ${isSelected ? 'is-selected' : ''}`}
              onClick={() => onSelect({ ...selection, kit: k })}
            >
              <div className="kit-btn-top">
                <span className="kit-btn-title">
                  <IconShirt />
                  <span>Uniforme {k}</span>
                </span>
                <KitBadge kit={kit} size="sm" />
              </div>
              <span className="kit-btn-desc">{kit.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

