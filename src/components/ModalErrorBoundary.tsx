import React from 'react';
import { AlertTriangle, RotateCw, X } from 'lucide-react';

interface ModalErrorBoundaryProps {
  isOpen: boolean;
  onClose: () => void;
  modalTitle?: string;
  children: React.ReactNode;
}

interface ModalErrorBoundaryState {
  hasError: boolean;
}

/**
 * Catches lazy JS chunk fetch or render failures inside modal `<Suspense>` boundaries
 * so offline users get a recoverable fallback dialog instead of crashing the map explorer.
 */
export class ModalErrorBoundary extends React.Component<
  ModalErrorBoundaryProps,
  ModalErrorBoundaryState
> {
  state: ModalErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ModalErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error('Lazy modal chunk failed to load:', error);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (!this.props.isOpen) {
      return null;
    }

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-error-boundary-title"
        data-testid="modal-load-error-fallback"
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      >
        <div className="w-full max-w-md rounded-2xl border border-rose-500/40 bg-basalt-900 p-5 text-slate-100 shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="modal-error-boundary-title"
                  className="text-sm font-bold text-white"
                >
                  {this.props.modalTitle ? `${this.props.modalTitle} unavailable` : 'Modal unavailable'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-300">
                  Unable to fetch this panel right now. Check your connection and reload.
                </p>
              </div>
            </div>
            <button
              type="button"
              data-testid="close-modal-error-boundary"
              onClick={this.props.onClose}
              aria-label="Close error dialog"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={this.props.onClose}
              className="rounded-xl border border-slate-700 bg-basalt-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500 transition"
            >
              Close
            </button>
            <button
              type="button"
              data-testid="reload-modal-error-boundary"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-extrabold text-basalt-950 hover:bg-amber-400 transition"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Failed to load modal — Reload</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
