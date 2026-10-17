interface GameControlsProps {
  onNewMatch: () => void;
  onSetup: () => void;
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
      const orientation = (
        screen as Screen & {
          orientation?: { lock?: (o: string) => Promise<void> };
        }
      ).orientation;
      if (orientation?.lock) {
        await orientation.lock("landscape").catch(() => {});
      }
    }
  } catch {
    // Ignora caso o navegador bloqueie
  }
}

export function GameControls({ onNewMatch, onMenu }: GameControlsProps) {
  return (
    <div className="controls">
      <button
        type="button"
        className="btn btn-primary"
        onClick={onNewMatch}
        title="Reiniciar com as mesmas escalações"
      >
        <svg
          className="icon icon-sm"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
        </svg>
        <span>Revanche</span>
      </button>
      <button type="button" className="btn" onClick={onMenu}>
        <svg
          className="icon icon-sm"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="20" y2="18" />
        </svg>
        <span>Menu</span>
      </button>
    </div>
  );
}
