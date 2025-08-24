import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  HomeIcon,
  GiftIcon,
  UserGroupIcon,
  BookmarkIcon,
  BellIcon,
} from '@heroicons/react/24/outline';

const MobileNavigation: React.FC = () => {
  const navigation = [
    { name: 'Home', href: '/', icon: HomeIcon },
    { name: 'Rewards', href: '/rewards', icon: GiftIcon },
    { name: 'Referrals', href: '/referrals', icon: UserGroupIcon },
    { name: 'Watchlist', href: '/watchlist', icon: BookmarkIcon },
    { name: 'Notifications', href: '/notifications', icon: BellIcon },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800 lg:hidden z-40">
      <div className="flex justify-around items-center py-2">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) =>
              `flex flex-col items-center py-2 px-3 rounded-lg transition-colors ${
                isActive
                  ? 'text-blue-500'
                  : 'text-gray-400 hover:text-white'
              }`
            }
          >
            <item.icon className="h-6 w-6" />
            <span className="text-xs mt-1">{item.name}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
};

export default MobileNavigation;