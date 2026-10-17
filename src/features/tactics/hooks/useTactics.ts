import { useCallback, useState } from 'react';
import {
  DEFAULT_FORMATIONS,
  type FormationId,
  type GameMode,
  type MatchFormations,
  type Team,
} from '../../../core';

export function useTactics(mode: GameMode) {
  const [formations, setFormations] = useState<MatchFormations>(DEFAULT_FORMATIONS);
  const [isFormationModalOpen, setIsFormationModalOpen] = useState(false);
  const [formationTargetTeam, setFormationTargetTeam] = useState<Team | null>(null);

  const openFormationModal = useCallback(
    (team?: Team) => {
      if ((mode === 'cpu' || mode === 'tournament') && team === 'blue') return;
      setFormationTargetTeam(
        mode === 'cpu' || mode === 'tournament' ? 'black' : (team ?? null),
      );
      setIsFormationModalOpen(true);
    },
    [mode],
  );

  const closeFormationModal = useCallback(() => {
    setIsFormationModalOpen(false);
  }, []);

  const resetCpuFormation = useCallback((): MatchFormations => {
    let nextFormations: MatchFormations = DEFAULT_FORMATIONS;
    setFormations((prev) => {
      nextFormations = { ...prev, blue: DEFAULT_FORMATIONS.blue };
      return nextFormations;
    });
    return nextFormations;
  }, []);

  const updateTeamFormation = useCallback(
    (
      team: Team,
      formationId: FormationId,
      onAfterUpdate?: (next: MatchFormations) => void,
    ) => {
      if ((mode === 'cpu' || mode === 'tournament') && team === 'blue') return;
      setFormations((prev) => {
        const next = { ...prev, [team]: formationId };
        onAfterUpdate?.(next);
        return next;
      });
    },
    [mode],
  );

  return {
    formations,
    setFormations,
    isFormationModalOpen,
    formationTargetTeam,
    openFormationModal,
    closeFormationModal,
    resetCpuFormation,
    updateTeamFormation,
  };
}

