import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { ICONS } from '../constants';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white/90 backdrop-blur-lg shadow-sm sticky top-0 z-40 border-b border-gray-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <div className="flex-shrink-0">
                <svg className="h-9 w-9 text-teal-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L3 5v6.09c0 5.05 3.41 9.76 8.5 11.18l.5.14.5-.14c5.09-1.42 8.5-6.13 8.5-11.18V5l-9-3zm-1 14l-3-3 1.41-1.41L11 13.17l4.59-4.59L17 10l-6 6z"/>
                </svg>
            </div>
            <div className="ml-3">
              <h1 className="text-xl font-bold text-gray-800 tracking-tight">HealthGuardian</h1>
            </div>
          </div>
          {user && (
            <div className="flex items-center">
              <span className="text-gray-700 text-sm mr-4 hidden sm:block">Welcome, {user.name}</span>
              <button
                onClick={logout}
                className="flex items-center text-gray-600 hover:text-teal-600 transition-colors p-2 rounded-full hover:bg-gray-100"
                aria-label="Logout"
                title="Logout"
              >
                {ICONS.logout}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};