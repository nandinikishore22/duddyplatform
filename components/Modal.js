"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

// Native <dialog>: focus trapping, Escape and the backdrop come from the browser.
export function Modal({ title, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      aria-labelledby="modal-title"
      className="card text-ink-2 shadow-card m-auto w-[min(92vw,520px)] p-0 backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <div className="border-line flex items-center justify-between gap-4 border-b px-5 py-4">
        <h2 id="modal-title" className="text-ink text-lg font-semibold">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="text-muted hover:bg-surface-2 hover:text-ink flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="max-h-[75vh] overflow-y-auto p-5">{children}</div>
    </dialog>
  );
}
