import { useEffect, useState } from 'react';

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
        screen as Screen & { orientation?: { lock?: (o: string) => Promise<void> } }
      ).orientation;
      if (orientation?.lock) {
        await orientation.lock('landscape').catch(() => {});
      }
    }
  } catch {
    // Ignora caso o navegador bloqueie
  }
}

export function requestMobileFullscreenIfNeeded(): void {
  if (
    window.matchMedia('(max-width: 960px)').matches &&
    canUseFullscreen() &&
    !isDocumentFullscreen()
  ) {
    void toggleDocumentFullscreen();
  }
}

export function useFullscreen() {
  const [isSupported, setIsSupported] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setIsSupported(canUseFullscreen());
    const sync = () => setIsFullscreen(isDocumentFullscreen());
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
    };
  }, []);

  return {
    isSupported,
    isFullscreen,
    toggleFullscreen: toggleDocumentFullscreen,
  };
}

