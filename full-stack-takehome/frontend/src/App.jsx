import React, { useState } from 'react';
import { TickerInput } from './components/TickerInput';
import { JobProgress } from './components/JobProgress';
import { ReviewTable } from './components/ReviewTable';
import { useProfileBuild } from './hooks/useProfileBuild';

function App() {
  const { status, progress, profile, error, currentTicker, startJob, reset } = useProfileBuild();
  const [lastTicker, setLastTicker] = useState('');

  const handleStart = (ticker) => {
    setLastTicker(ticker);
    startJob(ticker);
  };

  const handleRetry = () => {
    if (lastTicker) {
      startJob(lastTicker);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">OS for Public Companies</h1>
          <p className="mt-4 text-lg text-gray-500">
            Automatically compile and review comprehensive profiles from SEC filings and news.
          </p>
        </div>

        {/* Input Phase */}
        {status === 'idle' && (
          <TickerInput onStart={handleStart} disabled={false} />
        )}

        {/* Running / Failed Phase */}
        {(status === 'running' || status === 'failed') && (
          <>
            <TickerInput onStart={handleStart} disabled={true} />
            <JobProgress 
              status={status} 
              progress={progress} 
              error={error} 
              onRetry={handleRetry} 
            />
          </>
        )}

        {/* Done Phase: Review UI */}
        {status === 'done' && profile && (
          <ReviewTable 
            profile={profile} 
            ticker={currentTicker} 
            onReset={reset} 
          />
        )}
      </div>
    </div>
  );
}

export default App;
