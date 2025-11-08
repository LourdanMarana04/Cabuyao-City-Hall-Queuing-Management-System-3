import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import DepartmentSelection from '../components/DepartmentSelection';
import TransactionSelection from '../components/TransactionSelection';
import NumberDisplay from '../components/NumberDisplay';
import TransactionDetails from '../components/TransactionDetails';
import RequirementFormFiller from '../components/RequirementFormFiller';
import logo from '../assets/logo-seal.png';
import ProfileDropdown from '../components/ProfileDropdown';
import UserSettings from '../components/UserSettings';
import Footer from '../components/Footer';

export default function KioskHome() {
  const { user, token, logout } = useAuth();
  const [step, setStep] = useState(0);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [queueData, setQueueData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [requirementWithForm, setRequirementWithForm] = useState(null);
  const [showFormFiller, setShowFormFiller] = useState(false);
  const [showQueueConfirm, setShowQueueConfirm] = useState(false);
  const [formAnswers, setFormAnswers] = useState(null);
  const [originalPdf, setOriginalPdf] = useState(null);
  const [showSettings, setShowSettings] = useState(false);

  const handleDepartmentSelect = (dept) => {
    setSelectedDepartment(dept);
    setStep(1);
  };

  const handleTransactionSelect = (tx) => {
    setSelectedTransaction(tx);
    setStep(2);
  };

  const handleShowFormFiller = () => {
    if (!selectedTransaction) return;
    const reqWithForm = (selectedTransaction.requirements || []).find(
      req => req.hasForm || (req.text && (req.text.formContent || req.text.fields))
    );
    if (reqWithForm) {
      setRequirementWithForm(reqWithForm);
      setShowFormFiller(true);
    }
  };

  const handleFormSubmit = (answers) => {
    setShowFormFiller(false);
    setShowQueueConfirm(true);
    setFormAnswers(answers);
    // Save the original PDF (base64) for overlay
    if (requirementWithForm && requirementWithForm.text && requirementWithForm.text.formContent) {
      setOriginalPdf(requirementWithForm.text.formContent);
    }
  };

  const handleQueueConfirm = (proceed) => {
    setShowQueueConfirm(false);
    if (proceed) {
      handleProceedToQueue();
    } else {
      // Return to transaction details
      setStep(2);
    }
  };

  const handleProceedToQueue = async () => {
    setLoading(true);
    setError(null);
    try {
      // Check if user is a senior citizen
      const isSeniorCitizen = localStorage.getItem('isSeniorCitizen') === 'true';
      
      const response = await fetch('http://127.0.0.1:8000/api/queue/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          department_id: selectedDepartment.id,
          transaction_id: selectedTransaction.id,
          priority: false,
          source: 'web',
          senior_citizen: isSeniorCitizen,
        }),
      });
      if (!response.ok) throw new Error('Failed to generate queue number');
      const queueResponse = await response.json();
      setQueueData({
        queueId: queueResponse.queue_id,
        queueNumber: queueResponse.queue_number,
        confirmationCode: queueResponse.confirmation_code,
        department: queueResponse.department,
        transaction: queueResponse.transaction,
        estimatedWaitTime: queueResponse.estimated_wait_time,
        timestamp: queueResponse.timestamp,
        priority: queueResponse.priority,
        senior_citizen: queueResponse.senior_citizen,
        status: queueResponse.status,
      });
      setStep(3);
    } catch (err) {
      setError('Failed to generate queue number. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRestart = () => {
    setStep(0);
    setSelectedDepartment(null);
    setSelectedTransaction(null);
    setQueueData(null);
    setError(null);
    // Clear senior citizen status when restarting
    localStorage.removeItem('isSeniorCitizen');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 overflow-x-hidden">
      {/* Top Nav Bar */}
          <nav
            className="w-full flex items-center justify-between px-2 sm:px-3 md:px-6 lg:px-8 xl:px-10 py-2 sm:py-3 md:py-4 fixed top-0 left-0 z-10 backdrop-blur-md shadow-lg border-b overflow-visible"
            style={{
              background: 'linear-gradient(90deg, rgba(33, 150, 243, 0.85) 0%, rgba(25, 118, 210, 0.85) 50%, rgba(13, 71, 161, 0.9) 100%)',
              borderBottom: '2px solid rgba(144, 202, 249, 0.4)',
              boxShadow: '0 4px 12px rgba(13, 71, 161, 0.3)',
            }}
          >
            <div className="flex items-center gap-1 sm:gap-2 md:gap-3 lg:gap-4 min-w-0 flex-1 min-w-0">
              <img
                src={logo}
                alt="Cabuyao Seal"
                className="w-8 sm:w-10 md:w-12 lg:w-14 xl:w-16 h-8 sm:h-10 md:h-12 lg:h-14 xl:h-16 rounded-full shadow-md ring-2 ring-white/50 flex-shrink-0"
                style={{ boxShadow: '0 0 8px rgba(255, 255, 255, 0.2)' }}
              />
              <span className="font-bold text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl tracking-wide text-white drop-shadow-md line-clamp-1 sm:line-clamp-2 overflow-hidden flex-1 min-w-0">
                <span className="hidden sm:inline">CABUYAO CITY HALL KIOSK</span>
                <span className="sm:hidden">CITY HALL KIOSK</span>
              </span>
            </div>

            <div className="flex-shrink-0 ml-2">
              <ProfileDropdown user={user} onLogout={logout} onSettingsClick={() => setShowSettings(true)} />
            </div>
          </nav>

      {/* Main Content */}
      <div className="w-full bg-white pt-16 sm:pt-20 md:pt-24 lg:pt-28 xl:pt-32 pb-12 sm:pb-16 px-3 sm:px-4 md:px-6 lg:px-8 xl:px-10 flex flex-col items-center justify-center min-h-screen overflow-x-hidden">
        {step === 0 && (
          <DepartmentSelection onSelect={handleDepartmentSelect} />
        )}
        {step === 1 && selectedDepartment && (
          <TransactionSelection
            department={selectedDepartment}
            onSelect={handleTransactionSelect}
            onBack={() => setStep(0)}
          />
        )}
        {step === 2 && selectedDepartment && selectedTransaction && (
          <div className="flex flex-col items-center w-full">
            <TransactionDetails
              departmentId={selectedDepartment.id}
              transactionId={selectedTransaction.id}
              onBack={() => setStep(1)}
            >
              <div className="flex flex-col items-center w-full mt-6">
                {error && <div className="mb-4 bg-red-100 border border-red-300 text-red-700 rounded-lg px-3 sm:px-4 py-2 text-sm sm:text-base">{error}</div>}
                {/* Check if any requirement has a form */}
                {selectedTransaction.requirements && selectedTransaction.requirements.some(
                  req => req.hasForm || (req.text && (req.text.formContent || req.text.fields))
                ) ? (
                  <button
                    className="px-4 sm:px-6 py-2 sm:py-3 text-white rounded-lg text-sm sm:text-lg font-semibold shadow-md transition-all duration-300"
                    style={{
                      background: 'linear-gradient(to right, #3B82F6, #2563EB, #1D4ED8)',
                    }}
                    onClick={handleShowFormFiller}
                  >
                    Fill Out Form
                  </button>

                ) : (
                  <button
                    className={`px-4 sm:px-6 py-2 sm:py-3 text-white rounded-lg text-sm sm:text-lg font-semibold shadow-md transition-all duration-300 ${
                      loading ? 'cursor-not-allowed' : 'hover:opacity-90'
                    }`}
                    style={{
                      background: loading
                        ? 'linear-gradient(to right, #9CA3AF, #6B7280)' // gray gradient for loading
                        : 'linear-gradient(to right, #16A34A, #15803D, #166534)', // green gradient
                    }}
                    onClick={handleProceedToQueue}
                    disabled={loading}
                  >
                    {loading ? 'Generating Queue Number...' : 'Proceed to Queue'}
                  </button>
                )}
              </div>
            </TransactionDetails>
            {/* Show RequirementFormFiller as a modal or page */}
            {showFormFiller && requirementWithForm && (
              <RequirementFormFiller
                requirement={requirementWithForm}
                onBack={() => setShowFormFiller(false)}
                onSubmit={handleFormSubmit}
              />
            )}
            {/* Show queue confirmation dialog */}
            {showQueueConfirm && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 backdrop-blur-[2px] px-4 py-4">
                <div className="bg-white rounded-lg shadow-lg p-6 sm:p-8 w-full max-w-md relative flex flex-col items-center">
                  <h2 className="text-lg sm:text-xl font-bold mb-4 text-blue-700">Proceed to Queue?</h2>
                  <p className="mb-6 text-gray-700 text-center text-sm sm:text-base">Do you want to proceed with queueing?</p>
                  <div className="flex gap-3 sm:gap-4 w-full">
                    <button
                      onClick={() => handleQueueConfirm(true)}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold shadow-md transition focus:outline-none focus-visible:ring-2 focus-visible:ring-green-600 text-sm sm:text-base"
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => handleQueueConfirm(false)}
                      className="flex-1 bg-gray-400 hover:bg-gray-500 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold shadow-md transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-500 text-sm sm:text-base"
                    >
                      No
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}
        {step === 3 && queueData && (
          <NumberDisplay
            queueData={queueData}
            onRestart={handleRestart}
            formAnswers={formAnswers}
            originalPdf={originalPdf}
          />
        )}
      </div>

      {/* Footer */}
      <Footer />

      {/* User Settings Modal */}
      {showSettings && (
        <UserSettings onBack={() => setShowSettings(false)} />
      )}
    </div>
  );
} 