'use client';

import React, { ReactNode, useState, useEffect } from 'react';

interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
}

export function ErrorBoundary({ children, fallback }: Props) {
  const [hasError, setHasError] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const errorHandler = (event: ErrorEvent) => {
      console.error('Uncaught error:', event.error);
      setHasError(true);
      setError(event.error);
    };

    const promiseRejectionHandler = (event: PromiseRejectionEvent) => {
      console.error('Unhandled promise rejection:', event.reason);
      setHasError(true);
      setError(event.reason instanceof Error ? event.reason : new Error(String(event.reason)));
    };

    window.addEventListener('error', errorHandler);
    window.addEventListener('unhandledrejection', promiseRejectionHandler);

    return () => {
      window.removeEventListener('error', errorHandler);
      window.removeEventListener('unhandledrejection', promiseRejectionHandler);
    };
  }, []);

  if (hasError) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return (
      <div className="p-6 m-4 bg-red-50 border border-red-200 rounded-xl text-red-900">
        <h2 className="text-lg font-bold mb-2">Ops! Algo deu errado.</h2>
        <p className="text-sm mb-4">Ocorreu um erro inesperado ao carregar esta parte do aplicativo.</p>
        <pre className="p-4 bg-white rounded border border-red-100 text-xs overflow-auto max-h-40">
          {error?.message}
        </pre>
        <button
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
          onClick={() => {
            setHasError(false);
            setError(null);
          }}
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
