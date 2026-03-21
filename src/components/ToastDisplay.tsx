'use client';

import { useToast, ToastType } from '@/lib/toast-context';
import { useEffect, useState } from 'react';

interface ToastDisplayProps {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center';
}

export default function ToastDisplay({
  position = 'top-right',
}: ToastDisplayProps) {
  const { toasts, removeToast } = useToast();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const positionClasses = {
    'top-right': 'top-6 right-6',
    'top-left': 'top-6 left-6',
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'top-center': 'top-6 left-1/2 transform -translate-x-1/2',
  };

  return (
    <div className={`fixed ${positionClasses[position]} z-50 pointer-events-none space-y-3`}>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          toast={toast}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
}

interface ToastProps {
  toast: {
    id: string;
    message: string;
    type: ToastType;
  };
  onClose: () => void;
}

function Toast({ toast, onClose }: ToastProps) {
  const getStyles = (type: ToastType) => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-green-50 dark:bg-green-900',
          border: 'border-green-200 dark:border-green-700',
          text: 'text-green-800 dark:text-green-200',
          icon: '✅',
        };
      case 'error':
        return {
          bg: 'bg-red-50 dark:bg-red-900',
          border: 'border-red-200 dark:border-red-700',
          text: 'text-red-800 dark:text-red-200',
          icon: '❌',
        };
      case 'warning':
        return {
          bg: 'bg-yellow-50 dark:bg-yellow-900',
          border: 'border-yellow-200 dark:border-yellow-700',
          text: 'text-yellow-800 dark:text-yellow-200',
          icon: '⚠️',
        };
      default:
        return {
          bg: 'bg-blue-50 dark:bg-blue-900',
          border: 'border-blue-200 dark:border-blue-700',
          text: 'text-blue-800 dark:text-blue-200',
          icon: 'ℹ️',
        };
    }
  };

  const styles = getStyles(toast.type);

  return (
    <div
      className={`pointer-events-auto flex items-start gap-3 max-w-sm px-4 py-3 rounded-lg border ${styles.bg} ${styles.border} ${styles.text} shadow-lg animate-in fade-in zoom-in slide-in-from-top-2 duration-300`}
      role="alert"
    >
      <span className="text-lg flex-shrink-0">{styles.icon}</span>
      <div className="flex-1">
        <p className="text-sm font-medium">{toast.message}</p>
      </div>
      <button
        onClick={onClose}
        className="text-lg font-bold flex-shrink-0 hover:opacity-70 transition-opacity"
        aria-label="Close notification"
      >
        ✕
      </button>
    </div>
  );
}
