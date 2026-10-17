import { useCallback, useEffect, useRef, useState } from 'react';
import { GameCanvas } from '../components/GameCanvas';
import { GameControls } from '../components/GameControls';
import { MainMenu } from '../components/MainMenu';
import { Scoreboard } from '../components/Scoreboard';
import {
  FIRST_TEAM,
  GOAL_PAUSE_MS,
  GOALS_TO_WIN,
  TEAM_NAMES,
  otherTeam,
} from '../game/config';
import { PhysicsWorld } from '../game/physics';
import type { Phase, Score, Team } from '../game/types';

const EMPTY_SCORE: Score = { black: 0, blue: 0 };

export default function App() {
  const [screen, setScreen] = useState<'menu' | 'game'>('menu');
  const [phase, setPhase] = useState<Phase>('aiming');
  const [score, setScore] = useState<Score>(EMPTY_SCORE);
  const [currentTeam, setCurrentTeam] = useState<Team>(FIRST_TEAM);
  const [lastScorer, setLastScorer] = useState<Team | null>(null);
  const [winner, setWinner] = useState<Team | null>(null);

  const [world] = useState(() => new PhysicsWorld());
  const scoreRef = useRef<Score>(EMPTY_SCORE);
  const goalTimer = useRef<number | undefined>(undefined);

  const clearGoalTimer = () => {
    if (goalTimer.current !== undefined) {
      window.clearTimeout(goalTimer.current);
      goalTimer.current = undefined;
    }
  };

  useEffect(() => clearGoalTimer, []);

  const newMatch = useCallback(() => {
    clearGoalTimer();
    world.resetPositions();
    scoreRef.current = EMPTY_SCORE;
    setScore(EMPTY_SCORE);
    setCurrentTeam(FIRST_TEAM);
    setLastScorer(null);
    setWinner(null);
    setPhase('aiming');
  }, [world]);

  const startGame = () => {
    newMatch();
    setScreen('game');
  };

  const backToMenu = () => {
    clearGoalTimer();
    world.resetPositions();
    setScreen('menu');
  };

  const handleShot = useCallback(() => setPhase('moving'), []);

  // A vez só muda quando todas as peças e a bola param.
  const handleSettled = useCallback(() => {
    setCurrentTeam((t) => otherTeam(t));
    setPhase('aiming');
  }, []);

  const handleGoal = useCallback(
    (scorer: Team) => {
      const next = { ...scoreRef.current, [scorer]: scoreRef.current[scorer] + 1 };
      scoreRef.current = next;
      setScore(next);
      setLastScorer(scorer);

      if (next[scorer] >= GOALS_TO_WIN) {
        setWinner(scorer);
        setPhase('over');
        return;
      }

      setPhase('goal');
      clearGoalTimer();
      goalTimer.current = window.setTimeout(() => {
        goalTimer.current = undefined;
        world.resetPositions();
        // Quem sofreu o gol dá a saída.
        setCurrentTeam(otherTeam(scorer));
        setPhase('aiming');
      }, GOAL_PAUSE_MS);
    },
    [world],
  );

  if (screen === 'menu') {
    return (
      <main className="app">
        <MainMenu onStart={startGame} />
      </main>
    );
  }

  return (
    <main className="app">
      <Scoreboard score={score} currentTeam={currentTeam} phase={phase} />

      <div className="board">
        <GameCanvas
          world={world}
          phase={phase}
          currentTeam={currentTeam}
          onShot={handleShot}
          onSettled={handleSettled}
          onGoal={handleGoal}
        />

        {phase === 'goal' && lastScorer && (
          <div className="overlay overlay-goal">
            <div className={`overlay-card team-${lastScorer}`}>
              <h2>GOOOL!</h2>
              <p>Time {TEAM_NAMES[lastScorer]}</p>
            </div>
          </div>
        )}

        {phase === 'over' && winner && (
          <div className="overlay">
            <div className={`overlay-card team-${winner}`}>
              <h2>Time {TEAM_NAMES[winner]} venceu!</h2>
              <p>
                {score.black} × {score.blue}
              </p>
              <button className="btn btn-primary btn-large" onClick={newMatch}>
                Nova partida
              </button>
            </div>
          </div>
        )}
      </div>

      <GameControls onNewMatch={newMatch} onMenu={backToMenu} />
    </main>
  );
}

