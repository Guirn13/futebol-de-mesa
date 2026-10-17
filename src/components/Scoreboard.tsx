import { getClub } from '../game/config';
import type { GameMode, MatchSelections, Phase, Score, Team } from '../game/types';

interface ScoreboardProps {
  score: Score;
  currentTeam: Team;
  phase: Phase;
  mode: GameMode;
  selections: MatchSelections;
  remainingSeconds: number;
  isOvertime: boolean;
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function Scoreboard({
  score,
  currentTeam,
  phase,
  mode,
  selections,
  remainingSeconds,
  isOvertime,
}: ScoreboardProps) {
  const turnClass = (team: Team) => (phase !== 'over' && currentTeam === team ? 'is-turn' : '');
  const clubBlack = getClub(selections.black.clubId);
  const clubBlue = getClub(selections.blue.clubId);
  const isVsCpu = mode === 'cpu' || mode === 'tournament';
  const blueFull = isVsCpu ? `${clubBlue.name} (CPU)` : clubBlue.name;
  const blueShort = isVsCpu ? `${clubBlue.shortName} (CPU)` : clubBlue.shortName;

  return (
    <header className="scoreboard">
      <h1 className="score-title">
        <span className={`team team-black ${turnClass('black')}`}>
          <span className="name-full">{clubBlack.name}</span>
          <span className="name-short">{clubBlack.shortName}</span>
        </span>
        <span className="team-score">{score.black}</span>
        <span className="score-sep">X</span>
        <span className="team-score">{score.blue}</span>
        <span className={`team team-blue ${turnClass('blue')}`}>
          <span className="name-full">{blueFull}</span>
          <span className="name-short">{blueShort}</span>
        </span>
        <span
          className={`match-timer ${isOvertime ? 'is-overtime' : remainingSeconds <= 30 ? 'is-low' : ''}`}
          title={isOvertime ? 'Tempo Extra: quem marcar vence' : 'Tempo restante'}
        >
          {isOvertime ? 'TEMPO EXTRA' : formatClock(remainingSeconds)}
        </span>
      </h1>
    </header>
  );
}
