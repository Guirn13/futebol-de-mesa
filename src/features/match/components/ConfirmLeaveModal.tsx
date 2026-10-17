interface ConfirmLeaveModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmLeaveModal({
  isOpen,
  onCancel,
  onConfirm,
}: ConfirmLeaveModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Confirmar saída da partida"
      onClick={onCancel}
    >
      <div className="modal-card confirm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <h2>Abandonar partida?</h2>
          </div>
        </div>
        <p className="confirm-modal-text">
          Se voltar ao menu agora, você perderá a partida. Deseja confirmar?
        </p>
        <div className="overlay-actions">
          <button
            type="button"
            className="btn btn-large"
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn btn-primary btn-large"
            onClick={onConfirm}
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
}

