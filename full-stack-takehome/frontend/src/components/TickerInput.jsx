import React, { useState } from 'react';
import { Search } from 'lucide-react';

export function TickerInput({ onStart, disabled }) {
  const [ticker, setTicker] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (ticker.trim()) {
      onStart(ticker.trim());
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-xl shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Build Company Profile</h2>
      <p className="text-gray-500 mb-6">Enter a public company ticker to automatically compile SEC filings and news.</p>
      
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          value={ticker}
          onChange={(e) => setTicker(e.target.value.toUpperCase())}
          disabled={disabled}
          placeholder="e.g. AAPL, TSLA, XYZ"
          className="block w-full pl-10 pr-24 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500 transition-colors"
        />
        <button
          type="submit"
          disabled={!ticker.trim() || disabled}
          className="absolute right-2 top-2 bottom-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md px-4 disabled:bg-blue-300 transition-colors"
        >
          Build
        </button>
      </form>
    </div>
  );
}
