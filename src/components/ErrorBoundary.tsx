'use client';

import { ReactNode, useState } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

export default function ErrorBoundary({ children, fallback }: Props) {
  const [hasError, setHasError] = useState(false);

  const handleError = (error: Error) => {
    console.error('Error caught by boundary:', error);
    setHasError(true);
  };

  if (hasError) {
    return (
      fallback || (
        <div className="min-h-screen bg-red-50 dark:bg-red-900 flex items-center justify-center p-6">
          <div className="bg-white dark:bg-gray-900 rounded-lg border border-red-200 dark:border-red-700 p-8 max-w-md">
            <div className="text-4xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              Something went wrong
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              An unexpected error occurred. Please try refreshing the page or contact support.
            </p>
            <button
              onClick={() => {
                setHasError(false);
                window.location.reload();
              }}
              className="w-full px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      )
    );
  }

  return <ErrorBoundaryWrapper onError={handleError}>{children}</ErrorBoundaryWrapper>;
}

function ErrorBoundaryWrapper({
  children,
  onError,
}: {
  children: ReactNode;
  onError: (error: Error) => void;
}) {
  return <>{children}</>;
}
