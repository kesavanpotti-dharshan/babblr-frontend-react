import React from 'react';
import { cn } from '../lib/utils';
import { ModalShell } from './ModalShell';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
}

export const ConfirmModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger'
}) => (
  <ModalShell isOpen={isOpen} onClose={onClose} title={title}>
    <p className="px-6 pt-4 text-[15px] leading-relaxed text-ink-2">{message}</p>
    <div className="px-6 py-5 flex items-center justify-end gap-2">
      <button type="button" onClick={onClose} className="btn-ghost">
        {cancelText}
      </button>
      <button
        type="button"
        onClick={() => {
          onConfirm();
          onClose();
        }}
        className={cn(
          "btn-primary",
          variant === 'danger' && "bg-danger text-sheet",
          variant === 'info' && "bg-ink text-sheet"
        )}
      >
        {confirmText}
      </button>
    </div>
  </ModalShell>
);
