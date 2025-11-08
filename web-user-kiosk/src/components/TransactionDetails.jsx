import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const TransactionDetails = ({ departmentId, transactionId, onBack, children }) => {
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTransaction = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/departments/${departmentId}`);
        if (!response.ok) {
          if (response.status === 429) {
            throw new Error('Too many requests. Please wait a moment and try again.');
          }
          throw new Error(`Failed to fetch department (${response.status})`);
        }
        const dept = await response.json();
        const tx = (dept.transactions || []).find(t => String(t.id) === String(transactionId));
        setTransaction(tx);
      } catch (err) {
        setError(err.message || 'Failed to load transaction details');
      } finally {
        setLoading(false);
      }
    };
    fetchTransaction();
  }, [departmentId, transactionId]);

  if (loading) return <div className="text-center py-8">Loading transaction details...</div>;
  if (error) return <div className="text-center text-red-600 py-8">{error}</div>;
  if (!transaction) return <div className="text-center py-8">Transaction not found.</div>;

  return (
    <div className="w-full flex flex-col items-center bg-white px-4 sm:px-6">
      {/* Back button */}
      {onBack && (
        <div className="w-full flex justify-start mb-6 sm:mb-8 md:mb-10 pt-2 sm:pt-3 md:pt-4">
          <button
            className="w-10 sm:w-12 md:w-14 h-10 sm:h-12 md:h-14 flex items-center justify-center rounded-full bg-white shadow-md border border-gray-200 hover:bg-gray-100 transition-all focus:outline-none active:scale-95 flex-shrink-0"
            onClick={onBack}
            aria-label="Back"
          >
            <ArrowLeft className="w-5 sm:w-6 md:w-7 h-5 sm:h-6 md:h-7 text-blue-700" />
          </button>
        </div>
      )}

      {/* Title */}
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-red-700 drop-shadow-[2px_2px_3px_rgba(0,0,0,0.25)] tracking-wide mb-6 sm:mb-8 md:mb-10 px-2 text-center w-full">Transaction Details</h2>

      {/* Card container - responsive layout */}
      <div className="flex gap-4 sm:gap-6 lg:gap-8 flex-col lg:flex-row w-full max-w-5xl mx-auto px-2 sm:px-4">
        
        {/* Checklist Section */}
        <div className="flex-1 bg-white border border-gray-300 rounded-xl sm:rounded-2xl shadow-lg overflow-hidden">
          <div
            className="px-4 sm:px-6 md:px-8 py-3 sm:py-4 md:py-5 text-center border-b border-gray-200"
            style={{
              background:
                "linear-gradient(135deg, rgb(250,223,136) 0%, rgb(253,209,78) 60%, rgb(255,192,44) 100%)",
              boxShadow:
                "0 6px 12px rgba(255,193,7,0.25)",
            }}
          >
            <h3 className="text-base sm:text-xl md:text-2xl font-bold text-red-700 tracking-wide">
              Checklist Requirements
            </h3>
          </div>

          <div>
            <table className="w-full border-collapse text-sm sm:text-base md:text-lg bg-white">
              <thead>
                <tr className="bg-gray-100">
                  <th className="py-2 sm:py-3 md:py-4 px-3 sm:px-4 md:px-5 text-left font-bold text-gray-800 uppercase tracking-wide text-xs sm:text-sm md:text-base">
                    Requirement
                  </th>
                  <th className="py-2 sm:py-3 md:py-4 px-3 sm:px-4 md:px-5 text-left font-bold text-gray-800 uppercase tracking-wide text-xs sm:text-sm md:text-base hidden sm:table-cell">
                    Where to Secure
                  </th>
                </tr>
              </thead>
              <tbody>
                {transaction.requirements?.length > 0 ? (
                  transaction.requirements.map((req, idx) => {
                    let text = req.text;
                    let where = req.where || "";
                    if (typeof text === "object" && text !== null) {
                      where = text.where || "";
                      text = text.text || "";
                    }
                    return (
                      <tr
                        key={idx}
                        className={`${
                          idx % 2 === 0 ? "bg-white" : "bg-yellow-50"
                        } hover:bg-yellow-100 transition`}
                      >
                        <td className="py-2 sm:py-3 md:py-4 px-3 sm:px-4 md:px-5 border-b border-gray-200 text-sm sm:text-base md:text-lg">{text}</td>
                        <td className="py-2 sm:py-3 md:py-4 px-3 sm:px-4 md:px-5 border-b border-gray-200 text-sm sm:text-base md:text-lg hidden sm:table-cell">{where}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={2} className="py-3 sm:py-4 md:py-5 text-center text-gray-400 italic text-sm sm:text-base md:text-lg">
                      No requirements listed.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Procedures Section */}
        <div className="flex-1 bg-white border border-gray-300 rounded-xl sm:rounded-2xl shadow-lg overflow-hidden">
          <div
            className="px-4 sm:px-6 md:px-8 py-3 sm:py-4 md:py-5 text-center border-b border-gray-200"
            style={{
              background:
                "linear-gradient(135deg, rgb(250,223,136) 0%, rgb(253,209,78) 60%, rgb(255,192,44) 100%)",
              boxShadow:
                "0 6px 12px rgba(255,193,7,0.25)",
            }}
          >
            <h3 className="text-base sm:text-xl md:text-2xl font-bold text-red-700 tracking-wide">
              Procedures
            </h3>
          </div>

          <div>
            <table className="w-full border-collapse text-sm sm:text-base md:text-lg bg-white">
              <thead>
                <tr className="bg-gray-100">
                  <th className="py-2 sm:py-3 md:py-4 px-3 sm:px-4 md:px-5 text-center font-bold text-gray-800 uppercase tracking-wide text-xs sm:text-sm md:text-base">
                    Procedure
                  </th>
                </tr>
              </thead>
              <tbody>
                {transaction.procedures?.length > 0 ? (
                  transaction.procedures.map((proc, idx) => {
                    let text = proc.text;
                    if (typeof text === "object" && text !== null) {
                      text = text.text || "";
                    }
                    return (
                      <tr
                        key={idx}
                        className={`${
                          idx % 2 === 0 ? "bg-white" : "bg-yellow-50"
                        } hover:bg-yellow-100 transition`}
                      >
                        <td className="py-2 sm:py-3 md:py-4 px-3 sm:px-4 md:px-5 border-b border-gray-200 text-left text-sm sm:text-base md:text-lg">
                          <span className="font-semibold mr-2 sm:mr-3">{idx + 1}.</span>
                          {text}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td className="py-3 sm:py-4 md:py-5 text-center text-gray-400 italic text-sm sm:text-base md:text-lg">
                      No procedures listed.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Transaction Name - moved below for better layout */}
      <h2 className="text-base sm:text-xl md:text-2xl font-extrabold text-blue-700 text-center drop-shadow-md my-6 sm:my-8 md:my-10 w-full max-w-5xl mx-auto px-2 sm:px-4">
        {transaction.name}
      </h2>

      {/* Footer Buttons */}
      {children && (
        <div className="w-full flex flex-col sm:flex-row justify-center gap-4 sm:gap-5 md:gap-6 pb-4 sm:pb-6 md:pb-8 px-2 sm:px-4">{children}</div>
      )}
    </div>
  );
};

export default TransactionDetails; 