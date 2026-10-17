import { CLUBS, GOALS_TO_WIN, getClub } from '../../game/config';
import type { Tournament, TournamentMatch, TournamentPhase } from './types';

function shuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Sorteia os 8 participantes do torneio garantindo que o time do jogador
 * esteja presente e que não haja clubes repetidos.
 */
export function drawParticipants(playerTeamId: string): string[] {
  const others = CLUBS.map((c) => c.id).filter((id) => id !== playerTeamId);
  const pickedOthers = shuffle(others).slice(0, 7);
  return shuffle([playerTeamId, ...pickedOthers]);
}

/**
 * Gera os 7 confrontos do torneio (4 quartas, 2 semifinais e 1 final).
 */
export function generateBracket(participantTeamIds: string[]): TournamentMatch[] {
  const quarterfinals: TournamentMatch[] = [0, 1, 2, 3].map((slot) => ({
    id: `qf-${slot + 1}`,
    phase: 'quarterfinal',
    slot,
    homeTeamId: participantTeamIds[slot * 2] ?? null,
    awayTeamId: participantTeamIds[slot * 2 + 1] ?? null,
    homeScore: null,
    awayScore: null,
    winnerTeamId: null,
    status: 'pending',
  }));

  const semifinals: TournamentMatch[] = [0, 1].map((slot) => ({
    id: `sf-${slot + 1}`,
    phase: 'semifinal',
    slot,
    homeTeamId: null,
    awayTeamId: null,
    homeScore: null,
    awayScore: null,
    winnerTeamId: null,
    status: 'pending',
  }));

  const finalMatch: TournamentMatch = {
    id: 'final-1',
    phase: 'final',
    slot: 0,
    homeTeamId: null,
    awayTeamId: null,
    homeScore: null,
    awayScore: null,
    winnerTeamId: null,
    status: 'pending',
  };

  return [...quarterfinals, ...semifinals, finalMatch];
}

/**
 * Simula o placar de uma partida eliminatória entre dois clubes da máquina.
 * Respeita o limite de GOALS_TO_WIN (3 gols) ou desempate nos pênaltis caso empatem.
 */
export function simulateMatchResult(
  homeTeamId: string,
  awayTeamId: string,
): {
  homeScore: number;
  awayScore: number;
  winnerTeamId: string;
  decidedByPenalties: boolean;
} {
  const homeWins = Math.random() < 0.5;
  const winnerGoals = Math.floor(Math.random() * GOALS_TO_WIN) + 1; // 1, 2 ou 3
  const loserGoals = Math.floor(Math.random() * winnerGoals); // sempre menor que winnerGoals
  return {
    homeScore: homeWins ? winnerGoals : loserGoals,
    awayScore: homeWins ? loserGoals : winnerGoals,
    winnerTeamId: homeWins ? homeTeamId : awayTeamId,
    decidedByPenalties: false,
  };
}

/**
 * Encaminha o vencedor de um confronto para a vaga correspondente na próxima fase.
 */
export function advanceWinnerToNextPhase(
  matches: TournamentMatch[],
  completedMatch: TournamentMatch,
): TournamentMatch[] {
  const winner = completedMatch.winnerTeamId;
  if (!winner) return matches;

  if (completedMatch.phase === 'quarterfinal') {
    const sfSlot = Math.floor(completedMatch.slot / 2);
    const isHome = completedMatch.slot % 2 === 0;
    return matches.map((m) => {
      if (m.phase === 'semifinal' && m.slot === sfSlot) {
        return isHome ? { ...m, homeTeamId: winner } : { ...m, awayTeamId: winner };
      }
      return m;
    });
  }

  if (completedMatch.phase === 'semifinal') {
    const isHome = completedMatch.slot === 0;
    return matches.map((m) => {
      if (m.phase === 'final') {
        return isHome ? { ...m, homeTeamId: winner } : { ...m, awayTeamId: winner };
      }
      return m;
    });
  }

  return matches;
}

function isPlayerInMatch(match: TournamentMatch, playerTeamId: string): boolean {
  return match.homeTeamId === playerTeamId || match.awayTeamId === playerTeamId;
}

/**
 * Simula todas as partidas prontas (com os 2 times definidos e pendentes)
 * de uma determinada fase que NÃO envolvem o jogador (ou todas, se `includePlayer` for true).
 */
export function simulatePhaseMatches(
  tournament: Tournament,
  phase: TournamentPhase,
  includePlayer = false,
): Tournament {
  let matches = [...tournament.matches];
  let championTeamId = tournament.championTeamId;
  let status = tournament.status;

  for (const m of matches) {
    if (m.phase !== phase || m.status === 'completed') continue;
    if (!m.homeTeamId || !m.awayTeamId) continue;
    if (!includePlayer && isPlayerInMatch(m, tournament.playerTeamId)) continue;

    const sim = simulateMatchResult(m.homeTeamId, m.awayTeamId);
    const updatedMatch: TournamentMatch = {
      ...m,
      homeScore: sim.homeScore,
      awayScore: sim.awayScore,
      winnerTeamId: sim.winnerTeamId,
      decidedByPenalties: sim.decidedByPenalties,
      status: 'completed',
    };

    matches = matches.map((item) => (item.id === m.id ? updatedMatch : item));
    matches = advanceWinnerToNextPhase(matches, updatedMatch);

    if (updatedMatch.phase === 'final') {
      championTeamId = updatedMatch.winnerTeamId;
      status = 'completed';
    }
  }

  return {
    ...tournament,
    matches,
    championTeamId,
    status,
  };
}

/**
 * Cria um novo torneio de 8 clubes e já simula os confrontos das quartas de final
 * que não envolvem o jogador.
 */
export function createTournament(playerTeamId: string, playerKit: 1 | 2): Tournament {
  const participantTeamIds = drawParticipants(playerTeamId);
  const matches = generateBracket(participantTeamIds);

  const initial: Tournament = {
    id: `tour-${Date.now()}`,
    playerTeamId,
    playerKit,
    participantTeamIds,
    matches,
    eliminated: false,
    eliminatedInPhase: null,
    championTeamId: null,
    status: 'in-progress',
  };

  return simulatePhaseMatches(initial, 'quarterfinal', false);
}

/**
 * Retorna o próximo confronto pendente do jogador (se ele ainda estiver vivo no torneio).
 */
export function getPlayerNextMatch(tournament: Tournament): TournamentMatch | null {
  if (tournament.eliminated || tournament.status === 'completed') return null;
  return (
    tournament.matches.find(
      (m) =>
        m.status !== 'completed' &&
        m.homeTeamId !== null &&
        m.awayTeamId !== null &&
        isPlayerInMatch(m, tournament.playerTeamId),
    ) ?? null
  );
}

/**
 * Registra o placar da partida jogada pelo usuário e atualiza o chaveamento.
 */
export function recordPlayerMatchResult(
  tournament: Tournament,
  matchId: string,
  playerGoals: number,
  cpuGoals: number,
): Tournament {
  const target = tournament.matches.find((m) => m.id === matchId);
  if (!target || target.status === 'completed' || !target.homeTeamId || !target.awayTeamId) {
    return tournament;
  }

  const playerIsHome = target.homeTeamId === tournament.playerTeamId;
  const opponentId = playerIsHome ? target.awayTeamId : target.homeTeamId;
  const homeScore = playerIsHome ? playerGoals : cpuGoals;
  const awayScore = playerIsHome ? cpuGoals : playerGoals;
  const playerWon = playerGoals > cpuGoals;
  const winnerTeamId = playerWon ? tournament.playerTeamId : opponentId;

  const completedMatch: TournamentMatch = {
    ...target,
    homeScore,
    awayScore,
    winnerTeamId,
    decidedByPenalties: false,
    status: 'completed',
  };

  let matches = tournament.matches.map((m) => (m.id === matchId ? completedMatch : m));
  matches = advanceWinnerToNextPhase(matches, completedMatch);

  let eliminated = tournament.eliminated;
  let eliminatedInPhase = tournament.eliminatedInPhase;
  let championTeamId = tournament.championTeamId;
  let status = tournament.status;

  if (!playerWon) {
    eliminated = true;
    eliminatedInPhase = target.phase;
  } else if (target.phase === 'final') {
    championTeamId = winnerTeamId;
    status = 'completed';
  }

  let updated: Tournament = {
    ...tournament,
    matches,
    eliminated,
    eliminatedInPhase,
    championTeamId,
    status,
  };

  // Se o jogador venceu nas quartas ou semifinal, simula os outros confrontos da fase seguinte
  // que não envolvem o jogador, para deixar o chaveamento atualizado.
  if (playerWon && target.phase === 'quarterfinal') {
    updated = simulatePhaseMatches(updated, 'quarterfinal', false);
    updated = simulatePhaseMatches(updated, 'semifinal', false);
  } else if (playerWon && target.phase === 'semifinal') {
    updated = simulatePhaseMatches(updated, 'semifinal', false);
  }

  return updated;
}

/**
 * Simula todos os confrontos pendentes até definir o campeão (usado após eliminação).
 */
export function simulateRemainingTournament(tournament: Tournament): Tournament {
  let next = { ...tournament };
  const phases: TournamentPhase[] = ['quarterfinal', 'semifinal', 'final'];
  for (const phase of phases) {
    next = simulatePhaseMatches(next, phase, true);
  }
  return next;
}

/**
 * Escolhe automaticamente o uniforme do adversário (1 ou 2) para evitar conflito visual com o uniforme do jogador.
 */
export function pickOpponentKit(
  playerTeamId: string,
  playerKit: 1 | 2,
  opponentTeamId: string,
): 1 | 2 {
  const playerDesign = getClub(playerTeamId).kits[playerKit];
  const oppClub = getClub(opponentTeamId);
  const oppKit1 = oppClub.kits[1];

  if (oppKit1.colors[0] === playerDesign.colors[0]) {
    return 2;
  }
  return 1;
}

export function getPhaseLabel(phase: TournamentPhase): string {
  if (phase === 'quarterfinal') return 'Quartas de Final';
  if (phase === 'semifinal') return 'Semifinal';
  return 'Grande Final';
}

export function getPhaseDifficulty(phase: TournamentPhase): 'medium' | 'hard' | 'expert' {
  if (phase === 'quarterfinal') return 'medium';
  if (phase === 'semifinal') return 'hard';
  return 'expert';
}

export function getPhaseDifficultyLabel(phase: TournamentPhase): string {
  if (phase === 'quarterfinal') return 'Dificuldade: Média';
  if (phase === 'semifinal') return 'Dificuldade: Difícil';
  return 'Dificuldade: Especialista';
}

export function getPlayerFinalStanding(tournament: Tournament): string {
  if (tournament.championTeamId === tournament.playerTeamId) {
    return 'Campeão';
  }
  if (tournament.eliminatedInPhase === 'final') {
    return 'Vice-campeão';
  }
  if (tournament.eliminatedInPhase === 'semifinal') {
    return 'Eliminado na Semifinal';
  }
  if (tournament.eliminatedInPhase === 'quarterfinal') {
    return 'Eliminado nas Quartas de Final';
  }
  return 'Em disputa';
}

/**
 * Retorna a lista de confrontos vencidos pelo campeão em ordem (Quartas -> Semifinal -> Final).
 */
export function getChampionPath(tournament: Tournament): TournamentMatch[] {
  if (!tournament.championTeamId) return [];
  return tournament.matches.filter(
    (m) => m.status === 'completed' && m.winnerTeamId === tournament.championTeamId,
  );
}

