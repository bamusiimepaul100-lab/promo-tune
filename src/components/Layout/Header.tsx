import React from 'react';
import { useAuth } from '../../contexts/useAuth';
import { Bars3Icon, UserIcon } from '@heroicons/react/24/outline';

interface HeaderProps {
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { userProfile } = useAuth();

  return (
    <header className="bg-gray-900 border-b border-gray-800 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <button
            onClick={onMenuClick}
            className="lg:hidden text-gray-400 hover:text-white mr-3"
          >
            <Bars3Icon className="w-6 h-6" />
          </button>
          
          <div className="lg:hidden flex items-center">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">PT</span>
            </div>
            <span className="ml-3 text-white font-semibold">PromoTune</span>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="hidden sm:flex items-center text-sm text-gray-300">
            <div className="flex items-center bg-gray-800 px-3 py-1 rounded-full">
              <span className="text-yellow-400 mr-1">💰</span>
              <span>{userProfile?.coins || 0} coins</span>
            </div>
          </div>
          
          <div className="lg:hidden">
            <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center">
              <UserIcon className="w-5 h-5 text-gray-300" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;