import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '../lib/utils';

export type ToastType = 'success' | 'error' | 'info';

interface Props {
  message: string;
  type: ToastType;
  isVisible: boolean;
  onClose: () => void;
  duration?: number;
}

const MARK: Record<ToastType, string> = {
  success: 'bg-live',
  error: 'bg-danger',
  info: 'bg-muted',
};

export const Toast: React.FC<Props> = ({
  message,
  type,
  isVisible,
  onClose,
  duration = 5000
}) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose, duration]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          role={type === 'error' ? 'alert' : 'status'}
          initial={{ opacity: 0, y: 16, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: 8, x: '-50%' }}
          className="fixed bottom-8 left-1/2 z-[200] flex items-center gap-3 pl-4 pr-1.5 py-1.5 min-h-12 rounded-xl bg-own text-on-own shadow-[0_16px_32px_-16px_rgba(25,23,19,0.5)] w-max max-w-[min(440px,calc(100vw-32px))]"
        >
          <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', MARK[type])} />
          <p className="flex-1 text-sm leading-snug">{message}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss"
            className="size-9 shrink-0 inline-flex items-center justify-center rounded-lg opacity-70 hover:opacity-100 transition-opacity"
          >
            <X size={16} strokeWidth={1.75} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
