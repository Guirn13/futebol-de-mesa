import { useEffect, useState } from 'react';

interface GameControlsProps {
  isTournament?: boolean;
  onNewMatch: () => void;
  onMenu: () => void;
}

type FullscreenDoc = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
  webkitFullscreenEnabled?: boolean;
};

type FullscreenEl = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

export function canUseFullscreen(): boolean {
  const doc = document as FullscreenDoc;
  const el = document.documentElement as FullscreenEl;
  return Boolean(
    (doc.fullscreenEnabled || doc.webkitFullscreenEnabled) &&
      (el.requestFullscreen || el.webkitRequestFullscreen),
  );
}

export function isDocumentFullscreen(): boolean {
  const doc = document as FullscreenDoc;
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

export async function toggleDocumentFullscreen(): Promise<void> {
  const doc = document as FullscreenDoc;
  const el = document.documentElement as FullscreenEl;
  try {
    if (isDocumentFullscreen()) {
      if (doc.exitFullscreen) await doc.exitFullscreen();
      else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
    } else {
      if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
      // Tenta travar em landscape quando suportado pelo navegador
      const orientation = (screen as Screen & { orientation?: { lock?: (o: string) => Promise<void> } }).orientation;
      if (orientation?.lock) {
        await orientation.lock('landscape').catch(() => {});
      }
    }
  } catch {
    // Ignora caso o navegador bloqueie
  }
}

export function GameControls({
  isTournament,
  onNewMatch,
  onMenu,
}: GameControlsProps) {
  const [supported, setSupported] = useState(false);
  const [isFs, setIsFs] = useState(false);

  useEffect(() => {
    setSupported(canUseFullscreen());
    const sync = () => setIsFs(isDocumentFullscreen());
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
    };
  }, []);

  return (
    <div className="controls">
      {supported && (
        <button
          type="button"
          className="btn"
          onClick={toggleDocumentFullscreen}
          title={isFs ? 'Sair da tela cheia' : 'Tela cheia'}
        >
          {isFs ? (
            <svg className="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 3v3a2 2 0 0 1-2 2H3" />
              <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
              <path d="M3 16h3a2 2 0 0 1 2 2v3" />
              <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
            </svg>
          ) : (
            <svg className="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 3H5a2 2 0 0 0-2 2v3" />
              <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
              <path d="M3 16v3a2 2 0 0 0 2 2h3" />
              <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
            </svg>
          )}
          <span>{isFs ? 'Sair' : 'Tela cheia'}</span>
        </button>
      )}
      {!isTournament && (
        <button type="button" className="btn btn-primary" onClick={onNewMatch}>
          <svg className="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          <span>Nova partida</span>
        </button>
      )}
      <button type="button" className="btn" onClick={onMenu}>
        <svg className="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="20" y2="18" />
        </svg>
        <span>Menu</span>
      </button>
    </div>
  );
}
