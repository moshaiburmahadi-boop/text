import React from 'react';
import { Layers, Database, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AppRoute } from '../../types';
import { isSupabaseConfigured } from '../../lib/supabase';

interface MobileTopBarProps {
  currentRoute: AppRoute;
  setCurrentRoute: (route: AppRoute) => void;
  openSupabaseModal: () => void;
}

export const MobileTopBar: React.FC<MobileTopBarProps> = ({
  currentRoute: _currentRoute,
  setCurrentRoute,
  openSupabaseModal,
}) => {
  const { currentUser } = useAuth();

  return (
    <header className="md:hidden sticky top-0 z-40 w-full glass-nav border-b border-[#2F3336] px-4 py-2.5 flex items-center justify-between">
      {/* Left: User Avatar (Tapping navigates to profile) */}
      <button 
        onClick={() => setCurrentRoute('profile')} 
        className="relative group cursor-pointer"
        aria-label="View profile"
      >
        <img
          src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
          alt={currentUser?.displayName || 'Profile'}
          className="w-8 h-8 rounded-full object-cover border border-[#2F3336] active:scale-95 transition-transform"
        />
        {currentUser?.isOnline && (
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-black" />
        )}
      </button>

      {/* Center: Brand Logo */}
      <button 
        onClick={() => setCurrentRoute('feed')}
        className="flex items-center gap-1.5 cursor-pointer"
      >
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#1D9BF0] to-[#0a66a7] flex items-center justify-center">
          <Layers className="w-4 h-4 text-white" />
        </div>
        <span className="font-black text-lg tracking-wider text-white">
          ONYX
        </span>
      </button>

      {/* Right: Search & DB status actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setCurrentRoute('search')}
          className="p-1.5 rounded-full text-[#bfc7d3] hover:text-white hover:bg-[#1c1b1b] transition-colors cursor-pointer"
          aria-label="Search"
        >
          <Search className="w-5 h-5" />
        </button>

        <button
          onClick={openSupabaseModal}
          className="p-1.5 rounded-full text-[#bfc7d3] hover:text-white hover:bg-[#1c1b1b] transition-colors relative cursor-pointer"
          aria-label="Supabase Status"
        >
          <Database className="w-5 h-5 text-[#1D9BF0]" />
          <span className={`absolute top-1 right-1 w-2 h-2 rounded-full ${isSupabaseConfigured ? 'bg-emerald-400' : 'bg-amber-400'}`} />
        </button>
      </div>
    </header>
  );
};
