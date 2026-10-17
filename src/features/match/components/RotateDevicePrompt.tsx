export function RotateDevicePrompt() {
  return (
    <div className="rotate-prompt" aria-hidden="true">
      <svg
        className="rotate-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
        <line x1="12" y1="18" x2="12.01" y2="18" />
      </svg>
      <h2>Gire o celular para a horizontal</h2>
      <p>O campo foi feito para jogar com a tela deitada.</p>
    </div>
  );
}

