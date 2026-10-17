interface GameControlsProps {
  onNewMatch: () => void;
  onMenu: () => void;
}

export function GameControls({ onNewMatch, onMenu }: GameControlsProps) {
  return (
    <div className="controls">
      <button className="btn btn-primary" onClick={onNewMatch}>
        Nova partida
      </button>
      <button className="btn" onClick={onMenu}>
        Menu
      </button>
    </div>
  );
}

