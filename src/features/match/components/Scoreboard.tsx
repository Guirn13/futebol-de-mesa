import {
  getClub,
  type GameMode,
  type MatchSelections,
  type Phase,
  type Score,
  type Team,
} from '../../../core';
import { formatClock } from '../../../shared';

const LOW_TIME_THRESHOLD_SECONDS = 30;

interface ScoreboardProps {
  score: Score;
  currentTeam: Team;
  phase: Phase;
  mode: GameMode;
  selections: MatchSelections;
  remainingSeconds: number;
  isOvertime: boolean;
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

  const isLowTime = !isOvertime && remainingSeconds <= LOW_TIME_THRESHOLD_SECONDS;
  const timerStateClass = isOvertime ? 'is-overtime' : isLowTime ? 'is-low' : '';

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
          className={`match-timer ${timerStateClass}`}
          title={isOvertime ? 'Tempo Extra: quem marcar vence' : 'Tempo restante'}
        >
          {isOvertime ? 'TEMPO EXTRA' : formatClock(remainingSeconds)}
        </span>
      </h1>
    </header>
  );
}

