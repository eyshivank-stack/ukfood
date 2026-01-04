'use client';

import React from 'react';
import { AlertCircle } from 'lucide-react';

interface ErrorBoundaryProps {
    error?: string;
    retry?: () => void;
    children?: React.ReactNode;
}

export const ErrorBoundary: React.FC<ErrorBoundaryProps> = ({ error, retry, children }) => {
    if (error) {
        return (
            <div className="flex flex-col items-center justify-center p-8 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <AlertCircle className="w-12 h-12 text-red-600 dark:text-red-400 mb-4" />
                <h3 className="text-lg font-semibold text-red-900 dark:text-red-200 mb-2">
                    Error Loading Data
                </h3>
                <p className="text-sm text-red-700 dark:text-red-300 mb-4 text-center max-w-md">
                    {error}
                </p>
                {retry && (
                    <button
                        onClick={retry}
                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                    >
                        Retry
                    </button>
                )}
            </div>
        );
    }

    return <>{children}</>;
};
