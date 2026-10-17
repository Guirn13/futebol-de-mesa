import { GOALS_TO_WIN } from '../game/config';

interface MainMenuProps {
  onStart: () => void;
}

export function MainMenu({ onStart }: MainMenuProps) {
  return (
    <div className="menu">
      <h1 className="menu-title">TIME PRETO X TIME AZUL</h1>
      <p className="menu-subtitle">
        Arraste uma peça do seu time para mirar e solte para chutar. Primeiro a {GOALS_TO_WIN} gols vence.
      </p>
      <button className="btn btn-primary btn-large" onClick={onStart}>
        Jogar
      </button>
    </div>
  );
}
