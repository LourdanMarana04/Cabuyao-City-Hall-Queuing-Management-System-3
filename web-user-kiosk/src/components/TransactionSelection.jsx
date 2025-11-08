import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function TransactionSelection({ department, onSelect, onBack }) {
  if (!department) return null;
  const transactions = department.transactions || [];

  return (
    <div className="flex flex-col items-center w-full px-4 sm:px-6">
      {onBack && (
        <div className="w-full flex justify-start mb-6 sm:mb-8 md:mb-10">
          <button
            className="w-10 sm:w-12 md:w-14 h-10 sm:h-12 md:h-14 flex items-center justify-center
                       bg-white border border-gray-200 rounded-full shadow-md hover:bg-gray-100
                       transition-transform transform hover:scale-105 focus:outline-none active:scale-95 flex-shrink-0"
            onClick={onBack}
            aria-label="Back"
          >
            <ArrowLeft className="w-5 sm:w-6 md:w-7 h-5 sm:h-6 md:h-7 text-blue-700" />
          </button>
        </div>
      )}
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold mb-6 sm:mb-8 md:mb-10 text-red-800 px-2 text-center w-full">Select Transaction</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 w-full max-w-6xl px-2 sm:px-4 py-6 sm:py-8 md:py-10">
        {transactions.length === 0 && (
          <div className="col-span-1 sm:col-span-2 text-gray-500 text-sm sm:text-base md:text-lg">No transactions available.</div>
        )}
        {transactions.map(tx => (
          <button
          key={tx.id}
          onClick={() => onSelect(tx)}
          className="w-full px-4 sm:px-5 md:px-6 py-3 sm:py-4 md:py-5 text-yellow-900 rounded-lg sm:rounded-xl md:rounded-2xl text-sm sm:text-base md:text-lg font-bold shadow-md sm:shadow-lg border border-yellow-300 transition-all duration-200 text-center whitespace-normal break-words flex items-center justify-center hover:scale-105 active:scale-95"
          style={{
            minHeight: '60px',
            background: 'linear-gradient(135deg, #FFD54F 0%, #FFCA28 60%, #FFB300 100%)',
            boxShadow: '0 6px 12px rgba(255, 193, 7, 0.35)',
          }}
        >
          {tx.name}
        </button>
        
        ))}
      </div>
    </div>
  );
} 