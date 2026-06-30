import React from 'react';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';

export function JobProgress({ status, progress, error, onRetry }) {
  if (status === 'idle' || status === 'done') return null;

  return (
    <div className="w-full max-w-md mx-auto mt-6 bg-white rounded-xl shadow-md p-6">
      {status === 'running' && (
        <>
          <div className="flex justify-between items-end mb-2">
            <span className="text-sm font-medium text-blue-700 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Assembling Profile...
            </span>
            <span className="text-sm font-medium text-gray-600">{progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div 
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-500 ease-out" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-500 mt-3 text-center">
            This can take around 30-40 seconds as we fetch data from multiple sources.
          </p>
        </>
      )}

      {status === 'failed' && (
        <div className="flex flex-col items-center text-center">
          <AlertCircle className="w-10 h-10 text-red-500 mb-2" />
          <h3 className="text-lg font-semibold text-gray-800">Build Failed</h3>
          <p className="text-sm text-gray-600 mb-4">{error || 'Something went wrong while building the profile.'}</p>
          <button 
            onClick={onRetry}
            className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
