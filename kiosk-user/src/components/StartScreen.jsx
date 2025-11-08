import React, { useState } from 'react';
import { useLanguage } from '../utils/LanguageContext';

const StartScreen = ({ onStart, onHaveCode }) => {
  const [showMapModal, setShowMapModal] = useState(false);
  const [showConfirmationDialog, setShowConfirmationDialog] = useState(false);
  const [currentFloorIndex, setCurrentFloorIndex] = useState(0);
  const { t } = useLanguage();

  // Define floor data with actual floor plan images
  const floors = [
    { name: "1st Floor", image: "/1st Floor.png" },
    { name: "2nd Floor", image: "/2nd Floor.png" },
    { name: "3rd Floor", image: "/3rd Floor.png" },
    { name: "4th Floor", image: "/4th Floor.png" },
  ];

  const goToPreviousFloor = () => {
    setCurrentFloorIndex((prev) => (prev > 0 ? prev - 1 : floors.length - 1));
  };

  const goToNextFloor = () => {
    setCurrentFloorIndex((prev) => (prev < floors.length - 1 ? prev + 1 : 0));
  };

  return (
    <div className="flex flex-col items-center py-4 sm:py-8 gap-4 sm:gap-6 px-4">
      <div className="text-center mb-4 sm:mb-6">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-700 leading-tight">
          {t('welcome')} {t('to')}
        </h2>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-extrabold text-gray-700 leading-tight">
          Cabuyao City Hall Kiosk
        </h2>
      </div>


      {/* Regular Queue Button */}
      <button
  className="h-[48px] sm:h-[56px] px-6 sm:px-10 text-lg sm:text-xl font-bold text-white text-center rounded-[16px] border-2 transition-all hover:-translate-y-[2px] flex items-center justify-center mx-auto min-h-[44px] touch-manipulation"
  style={{
    background: '#FFC107',
    borderColor: '#FFB300',
    color: '#4A2E05',
    boxShadow:
      '0 8px 20px rgba(255, 179, 0, 0.35), inset 0 2px 2px rgba(255, 255, 255, 0.7)',
    borderRadius: '2rem',
    transition: 'all 0.3s ease',
    width: '240px',
    maxWidth: '90vw',
    padding: '0 24px',
    cursor: 'pointer',
    textAlign: 'center',
  }}
  onMouseOver={(e) => {
    e.currentTarget.style.background = '#FFD54F';
  }}
  onMouseOut={(e) => {
    e.currentTarget.style.background = '#FFC107';
  }}
  onClick={() => setShowConfirmationDialog(true)}
>
  {t('start')}
</button>


      {/* Priority Queue Button */}
      <button
  className="h-[48px] sm:h-[56px] flex items-center justify-center gap-2 sm:gap-3 px-6 sm:px-10 rounded-[16px] text-base sm:text-lg font-bold text-white text-center border-2 transition-all hover:-translate-y-[2px] mx-auto min-h-[44px] touch-manipulation"
  style={{
    background: '#1E88E5',
    borderColor: '#bbdefb',
    boxShadow:
      '0 6px 16px rgba(33,150,243,0.25), inset 0 1px 0 rgba(255,255,255,0.6)',
      borderRadius: '2rem',
    padding: '0 24px',
    width: '240px',
    maxWidth: '90vw',
    textAlign: 'center',
  }}
  onMouseOver={(e) => {
    e.currentTarget.style.background = '#42A5F5';
  }}
  onMouseOut={(e) => {
    e.currentTarget.style.background = '#1E88E5';
  }}
  onClick={() => onStart(true)}
>
  {t('priority')}
</button>


      {/* Map Button */}
      <button
        className="h-[48px] sm:h-[56px] px-6 sm:px-10 text-lg sm:text-xl font-bold text-white text-center border-2 transition-all hover:-translate-y-[2px] mx-auto flex items-center justify-center gap-2 min-h-[44px] touch-manipulation"
        style={{
          background: '#4CAF50',
          borderColor: '#A5D6A7',
          boxShadow: '0 8px 18px rgba(76,175,80,0.3), inset 0 1px 0 rgba(255,255,255,0.6)',
          borderRadius: '2rem',
          width: '240px',
          maxWidth: '90vw',
          padding: '0 24px',
          textAlign: 'center',
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.background = '#66BB6A';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.background = '#4CAF50';
        }}
        onClick={() => setShowMapModal(true)}
      >
        {t('viewMap')}
      </button>



      {/* Map Modal */}
      {showMapModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-2 sm:p-4">
          <div className="bg-white rounded-lg shadow-xl p-4 sm:p-6 w-full max-w-6xl max-h-[95vh] overflow-hidden relative flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg sm:text-2xl font-bold text-gray-800">Cabuyao City Hall Floor Plans</h2>
              <button
                onClick={() => setShowMapModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl sm:text-3xl font-bold leading-none w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors min-h-[44px] min-w-[44px] touch-manipulation"
                aria-label="Close map"
              >
                ×
              </button>
            </div>

            <div className="flex items-center justify-center bg-gray-100 rounded-lg p-2 sm:p-4 flex-1 overflow-auto min-h-[300px] sm:min-h-[500px]">
              {/* Map image container */}
              <div className="w-full h-full flex items-center justify-center">
                {floors[currentFloorIndex]?.image && (
                  <img
                    src={floors[currentFloorIndex].image}
                    alt={`${floors[currentFloorIndex]?.name} Floor Plan`}
                    className="max-w-full h-auto object-contain shadow-lg"
                    style={{ maxHeight: '70vh' }}
                  />
                )}
              </div>
            </div>

            {/* Simple Navigation Controls */}
            <div className="flex items-center justify-center gap-2 sm:gap-4 mt-4">
              <button
                onClick={goToPreviousFloor}
                className="px-3 sm:px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-semibold transition-colors min-h-[44px] touch-manipulation"
                aria-label="Previous floor"
              >
                ‹
              </button>

              <span className="text-base sm:text-lg font-semibold text-gray-800 px-2">
                {floors[currentFloorIndex]?.name}
              </span>

              <button
                onClick={goToNextFloor}
                className="px-3 sm:px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-semibold transition-colors min-h-[44px] touch-manipulation"
                aria-label="Next floor"
              >
                ›
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Code Dialog */}
      {showConfirmationDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-xl p-6 sm:p-8 max-w-md mx-4 w-full">
            <div className="text-center">
              <h2 className="text-lg sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">
                {t('doYouHaveConfirmationCode')}
              </h2>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
                <button
                  className="px-6 sm:px-8 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold text-base sm:text-lg transition-colors min-h-[44px] touch-manipulation"
                  onClick={() => {
                    setShowConfirmationDialog(false);
                    onHaveCode();
                  }}
                >
                  {t('yes')}
                </button>

                <button
                  className="px-6 sm:px-8 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-semibold text-base sm:text-lg transition-colors min-h-[44px] touch-manipulation"
                  onClick={() => {
                    setShowConfirmationDialog(false);
                    onStart(false);
                  }}
                >
                  {t('no')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default StartScreen;