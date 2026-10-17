import { getClub } from '../game/config';
import type { GameMode, MatchSelections, Phase, Score, Team } from '../game/types';

interface ScoreboardProps {
  score: Score;
  currentTeam: Team;
  phase: Phase;
  mode: GameMode;
  selections: MatchSelections;
}

export function Scoreboard({ score, currentTeam, phase, mode, selections }: ScoreboardProps) {
  const turnClass = (team: Team) => (phase !== 'over' && currentTeam === team ? 'is-turn' : '');
  const showScore = score.black > 0 || score.blue > 0;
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
        {showScore && <span className="team-score">{score.black}</span>}
        <span className="score-sep">X</span>
        {showScore && <span className="team-score">{score.blue}</span>}
        <span className={`team team-blue ${turnClass('blue')}`}>
          <span className="name-full">{blueFull}</span>
          <span className="name-short">{blueShort}</span>
        </span>
      </h1>
    </header>
  );
}
