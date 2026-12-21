import React, { useState } from 'react';

export interface SubscriptionPauseResumeProps {
  mandateId: string | bigint;
  status: string;
  nextChargeDate?: string | null;
  supportsResume: boolean;
  isLoading?: boolean;
  error?: string | null;
  onPause: (mandateId: string | bigint) => Promise<void>;
  onResume: (mandateId: string | bigint) => Promise<void>;
}

export function SubscriptionPauseResume({
  mandateId,
  status,
  nextChargeDate,
  supportsResume,
  isLoading = false,
  error = null,
  onPause,
  onResume,
}: SubscriptionPauseResumeProps) {
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const isPaused = status.toLowerCase() === 'paused';

  const handleAction = async () => {
    setActionError(null);
    setSubmitting(true);
    try {
      if (isPaused) {
        await onResume(mandateId);
      } else {
        await onPause(mandateId);
      }
    } catch (err) {
      setActionError((err as Error).message || 'Failed to update subscription status');
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div aria-busy="true" className="p-4 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
        Loading subscription status...
      </div>
    );
  }

  const displayError = error || actionError;

  return (
    <div className="p-4 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Subscription #{String(mandateId)}</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Status: <span className="font-semibold capitalize">{status}</span>
          </p>
          {nextChargeDate && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Next Charge Date: {nextChargeDate}
            </p>
          )}
        </div>
        <div>
          {isPaused ? (
            supportsResume ? (
              <button
                type="button"
                disabled={submitting}
                onClick={handleAction}
                aria-label={`Resume subscription ${String(mandateId)}`}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {submitting ? 'Resuming...' : 'Resume Subscription'}
              </button>
            ) : (
              <span className="text-sm text-gray-500 dark:text-gray-400">Resume not supported</span>
            )
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleAction}
              aria-label={`Pause subscription ${String(mandateId)}`}
              className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-yellow-500"
            >
              {submitting ? 'Pausing...' : 'Pause Subscription'}
            </button>
          )}
        </div>
      </div>
      {displayError && (
        <div role="alert" className="mt-3 p-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-sm rounded">
          {displayError}
        </div>
      )}
    </div>
  );
}
