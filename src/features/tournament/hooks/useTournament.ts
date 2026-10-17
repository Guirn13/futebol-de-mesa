import { useCallback, useRef, useState } from 'react';
import { GOALS_TO_WIN, type TeamSelection } from '../../../core';
import {
  createTournament,
  getPhaseDifficulty,
  getPlayerNextMatch,
  pickOpponentKit,
  recordPlayerMatchResult,
  simulateRemainingTournament,
} from '../services/tournamentService';
import type { Tournament } from '../types';

export interface NextTournamentMatchConfig {
  matchId: string;
  playerSelection: TeamSelection;
  opponentSelection: TeamSelection;
  difficulty: 'medium' | 'hard' | 'expert';
}

export function useTournament() {
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const activeMatchIdRef = useRef<string | null>(null);

  const startTournament = useCallback((playerSelection: TeamSelection) => {
    const created = createTournament(playerSelection.clubId, playerSelection.kit);
    setTournament(created);
    activeMatchIdRef.current = null;
    return created;
  }, []);

  const prepareNextMatch = useCallback((): NextTournamentMatchConfig | null => {
    if (!tournament) return null;
    const nextMatch = getPlayerNextMatch(tournament);
    if (!nextMatch || !nextMatch.homeTeamId || !nextMatch.awayTeamId) return null;

    const opponentId =
      nextMatch.homeTeamId === tournament.playerTeamId
        ? nextMatch.awayTeamId
        : nextMatch.homeTeamId;
    const oppKit = pickOpponentKit(
      tournament.playerTeamId,
      tournament.playerKit,
      opponentId,
    );

    activeMatchIdRef.current = nextMatch.id;

    return {
      matchId: nextMatch.id,
      playerSelection: {
        clubId: tournament.playerTeamId,
        kit: tournament.playerKit,
      },
      opponentSelection: {
        clubId: opponentId,
        kit: oppKit,
      },
      difficulty: getPhaseDifficulty(nextMatch.phase),
    };
  }, [tournament]);

  const recordActiveMatchResult = useCallback(
    (playerGoals: number, cpuGoals: number) => {
      if (!activeMatchIdRef.current) return;
      const matchId = activeMatchIdRef.current;
      activeMatchIdRef.current = null;
      setTournament((prev) =>
        prev ? recordPlayerMatchResult(prev, matchId, playerGoals, cpuGoals) : null,
      );
    },
    [],
  );

  const forfeitActiveMatch = useCallback((currentPlayerGoals: number) => {
    if (!activeMatchIdRef.current) return;
    const matchId = activeMatchIdRef.current;
    activeMatchIdRef.current = null;
    const safePlayerGoals = Math.min(currentPlayerGoals, GOALS_TO_WIN - 1);
    setTournament((prev) =>
      prev
        ? recordPlayerMatchResult(prev, matchId, safePlayerGoals, GOALS_TO_WIN)
        : null,
    );
  }, []);

  const clearActiveMatch = useCallback(() => {
    activeMatchIdRef.current = null;
  }, []);

  const simulateRemaining = useCallback(() => {
    setTournament((prev) => (prev ? simulateRemainingTournament(prev) : null));
  }, []);

  const isPlayerChampion =
    tournament?.status === 'completed' &&
    tournament.championTeamId === tournament.playerTeamId;

  return {
    tournament,
    isPlayerChampion,
    startTournament,
    prepareNextMatch,
    recordActiveMatchResult,
    forfeitActiveMatch,
    clearActiveMatch,
    simulateRemaining,
  };
}

