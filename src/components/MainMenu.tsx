import { CLUBS, GOALS_TO_WIN, getClub } from "../game/config";
import type { FormationId, MatchFormations } from "../game/formations";
import type {
  GameMode,
  KitDesign,
  MatchSelections,
  Team,
  TeamSelection,
} from "../game/types";

interface MainMenuProps {
  mode: GameMode;
  onModeChange: (mode: GameMode) => void;
  selections: MatchSelections;
  formations: MatchFormations;
  onChange: (team: Team, next: TeamSelection) => void;
  onOpenFormationModal: (team?: Team) => void;
  onStart: () => void;
}

function IconUsers() {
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
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function IconCpu() {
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
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <rect x="9" y="9" width="6" height="6" />
      <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
    </svg>
  );
}

function IconUser() {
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
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function IconStar() {
  return (
    <svg
      className="icon icon-sm"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function IconShirt() {
  return (
    <svg
      className="icon icon-sm"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" />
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

function KitBadge({
  kit,
  size = "md",
}: {
  kit: KitDesign;
  size?: "sm" | "md" | "lg";
}) {
  const { pattern, colors, ringColor } = kit;
  let background = colors[0];
  if (pattern === "v-stripes") {
    if (colors.length === 3) {
      background = `repeating-linear-gradient(90deg, ${colors[0]} 0 5px, ${colors[1]} 5px 10px, ${colors[2]} 10px 15px)`;
    } else {
      background = `repeating-linear-gradient(90deg, ${colors[0]} 0 6px, ${colors[1]} 6px 12px)`;
    }
  } else if (pattern === "h-stripes") {
    background = `repeating-linear-gradient(180deg, ${colors[0]} 0 6px, ${colors[1]} 6px 12px)`;
  } else if (pattern === "chest-band") {
    background = `linear-gradient(180deg, ${colors[0]} 0 32%, ${colors[1]} 32% 48%, ${colors[0]} 48% 54%, ${colors[2]} 54% 70%, ${colors[0]} 70% 100%)`;
  } else if (pattern === "sash") {
    background = `linear-gradient(135deg, ${colors[0]} 0 38%, ${colors[1]} 38% 62%, ${colors[0]} 62% 100%)`;
  }

  return (
    <span
      className={`kit-badge kit-badge-${size}`}
      style={{
        background,
        borderColor: ringColor,
      }}
    />
  );
}

function TeamSelectorCard({
  sideLabel,
  badgeText,
  isCpu,
  sideClass,
  selection,
  formationId,
  disabledClubId,
  onSelect,
  onOpenFormation,
}: {
  sideLabel: string;
  badgeText?: string;
  isCpu?: boolean;
  sideClass: string;
  selection: TeamSelection;
  formationId: FormationId;
  disabledClubId: string;
  onSelect: (next: TeamSelection) => void;
  onOpenFormation: () => void;
}) {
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
          const active = c.id === selection.clubId;
          const isTaken = c.id === disabledClubId;
          return (
            <button
              key={c.id}
              type="button"
              disabled={isTaken}
              title={isTaken ? "Já escolhido pelo adversário" : c.name}
              className={`club-btn ${active ? "is-selected" : ""} ${isTaken ? "is-disabled" : ""}`}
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
          const active = selection.kit === k;
          return (
            <button
              key={k}
              type="button"
              className={`kit-btn ${active ? "is-selected" : ""}`}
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
  const isTournament = mode === "tournament";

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
              Mata-mata com 8 equipes · Escolha seu clube e enfrente 7 adversários sorteados rumo ao título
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
              Arraste para trás para mirar e solte para chutar · Primeiro a{" "}
              {GOALS_TO_WIN} gols vence
            </p>
          </>
        )}
      </div>

      <div className="mode-toggle" role="group" aria-label="Modo de jogo">
        <button
          type="button"
          className={`mode-btn ${mode === "pvp" ? "is-selected" : ""}`}
          onClick={() => onModeChange("pvp")}
        >
          <IconUsers />
          <span>Amigo Local</span>
        </button>
        <button
          type="button"
          className={`mode-btn ${mode === "cpu" ? "is-selected" : ""}`}
          onClick={() => onModeChange("cpu")}
        >
          <IconCpu />
          <span>Contra a Máquina (Médio)</span>
        </button>
        <button
          type="button"
          className={`mode-btn ${mode === "tournament" ? "is-selected" : ""}`}
          onClick={() => onModeChange("tournament")}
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
            onSelect={(next) => onChange("black", next)}
            onOpenFormation={() => onOpenFormationModal("black")}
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
            onSelect={(next) => onChange("black", next)}
            onOpenFormation={() => onOpenFormationModal("black")}
          />
          <TeamSelectorCard
            sideLabel={mode === "cpu" ? "Máquina" : "Jogador 2"}
            badgeText={mode === "cpu" ? "Nível Médio" : undefined}
            isCpu={mode === "cpu"}
            sideClass="team-blue"
            selection={selections.blue}
            formationId={formations.blue}
            disabledClubId={selections.black.clubId}
            onSelect={(next) => onChange("blue", next)}
            onOpenFormation={() => onOpenFormationModal("blue")}
          />
        </div>
      )}

      <div className="setup-actions">
        <button
          type="button"
          className="btn btn-large"
          onClick={() => onOpenFormationModal()}
        >
          <IconTactics />
          <span>Escalação</span>
        </button>
        <button
          type="button"
          className="btn btn-primary btn-large btn-start"
          onClick={onStart}
        >
          {isTournament ? <IconTrophy /> : <IconPlay />}
          <span>{isTournament ? "Sortear e Iniciar Torneio" : "Iniciar Partida"}</span>
        </button>
      </div>
    </div>
  );
}
