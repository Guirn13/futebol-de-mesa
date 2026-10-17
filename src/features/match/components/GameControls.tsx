import {
  IconFullscreenEnter,
  IconFullscreenExit,
  IconMenu,
  IconRefresh,
  useFullscreen,
} from '../../../shared';

interface GameControlsProps {
  isTournament?: boolean;
  onNewMatch: () => void;
  onMenu: () => void;
}

export function GameControls({
  isTournament = false,
  onNewMatch,
  onMenu,
}: GameControlsProps) {
  const { isSupported, isFullscreen, toggleFullscreen } = useFullscreen();

  return (
    <div className="controls sidebar-card">
      {isSupported && (
        <button
          type="button"
          className="btn"
          onClick={toggleFullscreen}
          title={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
        >
          {isFullscreen ? <IconFullscreenExit /> : <IconFullscreenEnter />}
          <span>{isFullscreen ? 'Sair' : 'Tela cheia'}</span>
        </button>
      )}
      {!isTournament && (
        <button type="button" className="btn btn-primary" onClick={onNewMatch}>
          <IconRefresh className="icon icon-sm" />
          <span>Nova partida</span>
        </button>
      )}
      <button type="button" className="btn" onClick={onMenu}>
        <IconMenu />
        <span>Menu</span>
      </button>
    </div>
  );
}

