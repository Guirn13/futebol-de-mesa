export type TournamentPhase = 'quarterfinal' | 'semifinal' | 'final';

export type MatchStatus = 'pending' | 'in-progress' | 'completed';

export interface TournamentMatch {
  id: string;
  phase: TournamentPhase;
  slot: number;
  homeTeamId: string | null;
  awayTeamId: string | null;
  homeScore: number | null;
  awayScore: number | null;
  winnerTeamId: string | null;
  decidedByPenalties?: boolean;
  status: MatchStatus;
}

export interface Tournament {
  id: string;
  playerTeamId: string;
  playerKit: 1 | 2;
  participantTeamIds: string[];
  matches: TournamentMatch[];
  eliminated: boolean;
  eliminatedInPhase: TournamentPhase | null;
  championTeamId: string | null;
  status: 'in-progress' | 'completed';
}

