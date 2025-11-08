import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

export default function DepartmentSelection({ onSelect, onBack }) {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/departments`);
        if (!response.ok) throw new Error('Failed to fetch departments');
        const data = await response.json();
        setDepartments(data);
      } catch (err) {
        setError('Failed to load departments');
      } finally {
        setLoading(false);
      }
    };
    fetchDepartments();
  }, []);

  if (loading) return <div className="text-center py-8">Loading departments...</div>;
  if (error) return <div className="text-center text-red-600 py-8">{error}</div>;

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
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold mb-6 sm:mb-8 md:mb-10 text-red-800 px-2 text-center w-full">Select Department</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 w-full max-w-6xl px-2 sm:px-4 py-6 sm:py-8 md:py-10">
          {departments.filter(dept => dept.active !== false).map(dept => (
            <button
              key={dept.id}
              onClick={() => onSelect(dept)}
              className="w-full px-4 sm:px-5 md:px-6 py-3 sm:py-4 md:py-5 text-yellow-900 rounded-lg sm:rounded-xl md:rounded-2xl text-sm sm:text-base md:text-lg font-bold shadow-md sm:shadow-lg border border-yellow-300 transition-all duration-200 text-center whitespace-normal break-words flex items-center justify-center hover:scale-105 active:scale-95"
              style={{
                minHeight: '60px',
                background: 'linear-gradient(135deg, #FFD54F 0%, #FFCA28 60%, #FFB300 100%)',
                boxShadow: '0 6px 12px rgba(255, 193, 7, 0.35)',
              }}
            >
              {dept.name}
            </button>
          ))}
        </div>

    </div>
  );
} 