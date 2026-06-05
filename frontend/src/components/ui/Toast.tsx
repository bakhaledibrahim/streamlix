"use client";

import toast from "react-hot-toast";
import { CheckCircle, XCircle, Loader2, AlertTriangle, X } from "lucide-react";

interface ToastOptions {
  duration?: number;
  position?: "top-right" | "top-center" | "top-left" | "bottom-right" | "bottom-center" | "bottom-left";
}

interface ActionButton {
  label: string;
  onClick: () => void;
}

function PremiumToast({
  icon,
  title,
  description,
  actions,
  onDismiss,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actions?: ActionButton[];
  onDismiss?: () => void;
}) {
  return (
    <div className="toast-glass flex items-start gap-3 p-4 min-w-[320px] max-w-md">
      {icon && <div className="mt-0.5 shrink-0">{icon}</div>}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white">{title}</p>
        {description && (
          <p className="mt-0.5 text-xs text-white/50">{description}</p>
        )}
        {actions && actions.length > 0 && (
          <div className="mt-3 flex gap-2">
            {actions.map((action, i) => (
              <button
                key={i}
                onClick={action.onClick}
                className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="shrink-0 rounded-full p-1 text-white/30 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

export function showSuccessToast(
  message: string,
  options?: ToastOptions
) {
  return toast.custom(
    (t) => (
      <PremiumToast
        icon={<CheckCircle className="h-5 w-5 text-success" />}
        title={message}
        onDismiss={() => toast.dismiss(t.id)}
      />
    ),
    { duration: 4000, position: "top-right", ...options }
  );
}

export function showErrorToast(
  message: string,
  options?: ToastOptions
) {
  return toast.custom(
    (t) => (
      <PremiumToast
        icon={<XCircle className="h-5 w-5 text-error" />}
        title={message}
        onDismiss={() => toast.dismiss(t.id)}
      />
    ),
    { duration: 5000, position: "top-right", ...options }
  );
}

export function showLoadingToast(
  message: string,
  options?: ToastOptions
) {
  return toast.custom(
    (t) => (
      <PremiumToast
        icon={<Loader2 className="h-5 w-5 text-primary animate-spin" />}
        title={message}
        onDismiss={() => toast.dismiss(t.id)}
      />
    ),
    { duration: Infinity, position: "top-right", ...options }
  );
}

export function showPromiseToast<T>(
  promise: Promise<T>,
  messages: {
    loading: string;
    success: string;
    error: string;
  },
  options?: ToastOptions
) {
  return toast.promise(promise, {
    loading: (
      <div className="flex items-center gap-3">
        <Loader2 className="h-5 w-5 text-primary animate-spin" />
        <span className="text-sm font-semibold text-white">{messages.loading}</span>
      </div>
    ),
    success: (
      <div className="flex items-center gap-3">
        <CheckCircle className="h-5 w-5 text-success" />
        <span className="text-sm font-semibold text-white">{messages.success}</span>
      </div>
    ),
    error: (
      <div className="flex items-center gap-3">
        <XCircle className="h-5 w-5 text-error" />
        <span className="text-sm font-semibold text-white">{messages.error}</span>
      </div>
    ),
  }, {
    style: {
      background: "rgba(28, 28, 36, 0.95)",
      backdropFilter: "blur(24px)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: "1rem",
      boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
      color: "white",
      padding: "12px 16px",
    },
    ...options,
  });
}

export function showWarningToast(
  message: string,
  options?: ToastOptions
) {
  return toast.custom(
    (t) => (
      <PremiumToast
        icon={<AlertTriangle className="h-5 w-5 text-warning" />}
        title={message}
        onDismiss={() => toast.dismiss(t.id)}
      />
    ),
    { duration: 4000, position: "top-right", ...options }
  );
}

export {
  PremiumToast,
  toast,
};
