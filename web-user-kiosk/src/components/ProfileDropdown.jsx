import React, { useState, useRef, useEffect } from 'react';
import { User as UserIcon, Settings as SettingsIcon, LogOut as LogOutIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ProfileDropdown({ user, onLogout, onSettingsClick }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [queueStatus, setQueueStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (open && user?.token) {
      setLoading(true);
      fetch('http://localhost:8000/api/queue/user-status', {
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Accept': 'application/json',
        },
      })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          setQueueStatus(Array.isArray(data) && data.length > 0 ? data[0] : null);
        })
        .finally(() => setLoading(false));
    }
  }, [open, user]);

  const handleQueueStatusClick = () => {
    if (queueStatus?.department_id) {
      // Open queue display in a new window with the user's department
      const queueDisplayUrl = `http://localhost:5176/?departmentId=${queueStatus.department_id}`;
      window.open(queueDisplayUrl, '_blank');
    } else {
      // If no active queue, open queue display to select a department
      window.open('http://localhost:5176/', '_blank');
    }
    setOpen(false);
  };

  const handleSettingsClick = () => {
    onSettingsClick();
    setOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="flex items-center gap-2">
        {/* Account Icon */}
        <button
          onClick={() => setOpen(!open)}
          className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-14 lg:h-14 rounded-full text-white flex items-center justify-center shadow-md transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 flex-shrink-0"
          style={{
            background: 'linear-gradient(135deg, #9CA3AF 0%, #6B7280 50%, #4B5563 100%)',
            boxShadow: '0 4px 10px rgba(107, 114, 128, 0.4)',
          }}
          title="Profile"
        >
          <UserIcon className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 lg:w-7 lg:h-7" />
        </button>
      </div>

      {open && (
        <div className="absolute right-0 -bottom-80 sm:-bottom-96 w-72 sm:w-80 md:w-96 lg:w-96 bg-white rounded-lg shadow-lg z-50 py-3 border border-gray-200">
          <div className="px-4 pb-3 border-b border-gray-200">
            <p className="font-bold text-gray-900 text-sm md:text-base lg:text-base truncate">{user?.name || 'User'}</p>
            <p className="text-xs md:text-sm text-gray-500 truncate">{user?.email || ''}</p>
          </div>
          <div className="px-4 py-3 border-b border-gray-200 flex flex-col gap-2">
            <button
              onClick={handleQueueStatusClick}
              className="w-full text-center bg-blue-100 hover:bg-blue-200 text-blue-700 font-semibold py-2 rounded text-xs md:text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              View Queue Status
            </button>
            <div className="flex flex-col gap-1 text-xs md:text-sm text-gray-700 mt-2">
              {loading ? (
                <span className="text-blue-600">Loading...</span>
              ) : queueStatus ? (
                <>
                  <span className="text-black font-bold break-all">{queueStatus.full_queue_number} <span className="ml-1 inline-flex items-center px-2 py-1 rounded bg-yellow-100 text-yellow-700 text-xs md:text-xs font-semibold ring-1 ring-yellow-200">{(queueStatus.status || '').toUpperCase()}</span></span>
                  <span className="text-gray-600 truncate text-xs md:text-sm">{queueStatus.transaction_name} - {queueStatus.department_name}</span>
                  <span className="text-xs md:text-xs text-gray-500">{new Date(queueStatus.created_at).toLocaleTimeString()}</span>
                </>
              ) : (
                <span className="text-gray-500">No active queue</span>
              )}
            </div>
          </div>
          <button
            onClick={handleSettingsClick}
            className="w-full text-left px-4 py-2 text-xs md:text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <SettingsIcon className="w-4 h-4 md:w-5 md:h-5 flex-shrink-0" />
            <span className="truncate">Settings</span>
          </button>
          <button
            onClick={onLogout}
            className="w-full text-left px-4 py-2 text-xs md:text-sm text-red-600 hover:bg-gray-100 flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <LogOutIcon className="w-4 h-4 md:w-5 md:h-5 flex-shrink-0" />
            <span className="truncate">Logout</span>
          </button>
        </div>
      )}
    </div>
  );
} 