import { CLUBS, GOALS_TO_WIN, getClub } from "../game/config";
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
  onChange: (team: Team, next: TeamSelection) => void;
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

function IconBall() {
  return (
    <svg
      className="icon icon-ball"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <polygon
        points="12 7.2 16.3 10.3 14.7 15.4 9.3 15.4 7.7 10.3"
        fill="currentColor"
        stroke="none"
      />
      <line x1="12" y1="7.2" x2="12" y2="2" />
      <line x1="16.3" y1="10.3" x2="21.5" y2="8.5" />
      <line x1="14.7" y1="15.4" x2="18.2" y2="20.1" />
      <line x1="9.3" y1="15.4" x2="5.8" y2="20.1" />
      <line x1="7.7" y1="10.3" x2="2.5" y2="8.5" />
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
  disabledClubId,
  onSelect,
}: {
  sideLabel: string;
  badgeText?: string;
  isCpu?: boolean;
  sideClass: string;
  selection: TeamSelection;
  disabledClubId: string;
  onSelect: (next: TeamSelection) => void;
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
          <span className="selector-club-name">{club.name}</span>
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
              <span className="club-btn-name">{c.name}</span>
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

export function MainMenu({
  mode,
  onModeChange,
  selections,
  onChange,
  onStart,
}: MainMenuProps) {
  const club1 = getClub(selections.black.clubId);
  const club2 = getClub(selections.blue.clubId);

  return (
    <div className="menu">
      <div className="menu-header">
        <div className="menu-matchup">
          <div className="matchup-side matchup-left">
            <KitBadge kit={club1.kits[selections.black.kit]} size="lg" />
            <span className="team-black">{club1.name}</span>
          </div>
          <span className="matchup-vs">
            <span>VS</span>
          </span>
          <div className="matchup-side matchup-right">
            <span className="team-blue">{club2.name}</span>
            <KitBadge kit={club2.kits[selections.blue.kit]} size="lg" />
          </div>
        </div>
        <p className="menu-subtitle">
          Arraste para trás para mirar e solte para chutar · Primeiro a{" "}
          {GOALS_TO_WIN} gols vence
        </p>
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
      </div>

      <div className="selectors-row">
        <TeamSelectorCard
          sideLabel="Jogador 1"
          sideClass="team-black"
          selection={selections.black}
          disabledClubId={selections.blue.clubId}
          onSelect={(next) => onChange("black", next)}
        />
        <TeamSelectorCard
          sideLabel={mode === "cpu" ? "Máquina" : "Jogador 2"}
          badgeText={mode === "cpu" ? "Nível Médio" : undefined}
          isCpu={mode === "cpu"}
          sideClass="team-blue"
          selection={selections.blue}
          disabledClubId={selections.black.clubId}
          onSelect={(next) => onChange("blue", next)}
        />
      </div>

      <button className="btn btn-primary btn-large btn-start" onClick={onStart}>
        <IconPlay />
        <span>Iniciar Partida</span>
      </button>
    </div>
  );
}
