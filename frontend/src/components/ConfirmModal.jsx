import React, { useEffect, useRef } from "react";

export default function ConfirmModal({ title, children, onClose, onConfirm, busy = false, error, confirmLabel = "Delete event" }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, []);
  return (
    <dialog ref={ref} className="eh-dialog" aria-labelledby="eh-dialog-title"
      onCancel={(e) => { e.preventDefault(); if (!busy) onClose(); }}>
      <div className="eh-dialog-content">
        <h2 id="eh-dialog-title">{title}</h2>
        {children}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="eh-dialog-actions">
          <button type="button" className="secondary" autoFocus disabled={busy} onClick={onClose}>{onConfirm ? "Cancel" : "Close"}</button>
          {onConfirm && <button type="button" className="danger" disabled={busy} onClick={onConfirm}>{busy ? "Deleting…" : confirmLabel}</button>}
        </div>
      </div>
    </dialog>
  );
}
