import React from 'react';
import { Home, Mail, Plus, Bell, User } from 'lucide-react';
import { AppRoute } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface MobileBottomBarProps {
  currentRoute: AppRoute;
  setCurrentRoute: (route: AppRoute) => void;
  openCreateModal: () => void;
  unreadMessagesCount: number;
  unreadNotifsCount: number;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = ({
  currentRoute,
  setCurrentRoute,
  openCreateModal,
  unreadMessagesCount,
  unreadNotifsCount,
}) => {
  const { currentUser } = useAuth();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-nav border-t border-[#2F3336] pb-safe px-3 py-1.5 flex items-center justify-around select-none">
      {/* 1. Feed */}
      <button
        onClick={() => setCurrentRoute('feed')}
        className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors ${
          currentRoute === 'feed' ? 'text-[#1D9BF0]' : 'text-[#89919d] hover:text-[#e5e2e1]'
        }`}
        aria-label="Home Feed"
      >
        <Home className="w-6 h-6" />
        <span className="text-[10px] mt-0.5 font-medium">Feed</span>
      </button>

      {/* 2. Messages */}
      <button
        onClick={() => setCurrentRoute('messages')}
        className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors relative ${
          currentRoute === 'messages' ? 'text-[#1D9BF0]' : 'text-[#89919d] hover:text-[#e5e2e1]'
        }`}
        aria-label="Messages"
      >
        <div className="relative">
          <Mail className="w-6 h-6" />
          {unreadMessagesCount > 0 && (
            <span className="absolute -top-1 -right-1.5 bg-[#1D9BF0] text-white text-[9px] font-bold px-1 rounded-full min-w-[15px] h-[15px] flex items-center justify-center">
              {unreadMessagesCount}
            </span>
          )}
        </div>
        <span className="text-[10px] mt-0.5 font-medium">Messages</span>
      </button>

      {/* 3. Center Emphasized Create (+) Button */}
      <div className="relative -top-2 flex items-center justify-center px-1">
        <button
          onClick={openCreateModal}
          className="w-13 h-13 rounded-full bg-gradient-to-tr from-[#1D9BF0] to-[#38bdf8] text-white flex items-center justify-center shadow-lg shadow-[#1D9BF0]/40 border-2 border-black active:scale-90 transition-all cursor-pointer"
          aria-label="Create Post"
        >
          <Plus className="w-7 h-7 stroke-[2.5]" />
        </button>
      </div>

      {/* 4. Notifications */}
      <button
        onClick={() => setCurrentRoute('notifications')}
        className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors relative ${
          currentRoute === 'notifications' ? 'text-[#1D9BF0]' : 'text-[#89919d] hover:text-[#e5e2e1]'
        }`}
        aria-label="Notifications"
      >
        <div className="relative">
          <Bell className="w-6 h-6" />
          {unreadNotifsCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-[#1D9BF0] w-2.5 h-2.5 rounded-full border-2 border-black" />
          )}
        </div>
        <span className="text-[10px] mt-0.5 font-medium">Alerts</span>
      </button>

      {/* 5. Profile */}
      <button
        onClick={() => setCurrentRoute('profile')}
        className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors ${
          currentRoute === 'profile' ? 'text-[#1D9BF0]' : 'text-[#89919d] hover:text-[#e5e2e1]'
        }`}
        aria-label="My Profile"
      >
        {currentUser?.avatarUrl ? (
          <img 
            src={currentUser.avatarUrl} 
            alt="Profile" 
            className={`w-6 h-6 rounded-full object-cover ${currentRoute === 'profile' ? 'ring-2 ring-[#1D9BF0]' : ''}`} 
          />
        ) : (
          <User className="w-6 h-6" />
        )}
        <span className="text-[10px] mt-0.5 font-medium">Profile</span>
      </button>
    </nav>
  );
};
