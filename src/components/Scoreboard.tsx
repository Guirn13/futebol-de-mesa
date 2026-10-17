import { TEAM_NAMES } from '../game/config';
import type { Phase, Score, Team } from '../game/types';

interface ScoreboardProps {
  score: Score;
  currentTeam: Team;
  phase: Phase;
}

export function Scoreboard({ score, currentTeam, phase }: ScoreboardProps) {
  const turnClass = (team: Team) => (phase !== 'over' && currentTeam === team ? 'is-turn' : '');
  const showScore = score.black > 0 || score.blue > 0;

  return (
    <header className="scoreboard">
      <h1 className="score-title">
        <span className={`team team-black ${turnClass('black')}`}>Time {TEAM_NAMES.black}</span>
        {showScore && <span className="team-score">{score.black}</span>}
        <span className="score-sep">X</span>
        {showScore && <span className="team-score">{score.blue}</span>}
        <span className={`team team-blue ${turnClass('blue')}`}>Time {TEAM_NAMES.blue}</span>
      </h1>
    </header>
  );
}
