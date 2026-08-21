import React, { useState } from 'react';
import { 
  Home, 
  Mail, 
  Bell, 
  User, 
  Search, 
  Feather, 
  MoreHorizontal, 
  CheckCircle2, 
  LogOut, 
  Users, 
  Database,
  Sparkles,
  Layers
} from 'lucide-react';
import { AppRoute } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabase';

interface DesktopSidebarProps {
  currentRoute: AppRoute;
  setCurrentRoute: (route: AppRoute) => void;
  openCreateModal: () => void;
  openSupabaseModal: () => void;
  unreadMessagesCount: number;
  unreadNotifsCount: number;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  currentRoute,
  setCurrentRoute,
  openCreateModal,
  openSupabaseModal,
  unreadMessagesCount,
  unreadNotifsCount,
}) => {
  const { currentUser, logout, availableProfiles, switchUser } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSwitchMenu, setShowSwitchMenu] = useState(false);

  const navItems = [
    {
      id: 'feed' as AppRoute,
      label: 'Feed',
      icon: Home,
      badge: 0,
    },
    {
      id: 'search' as AppRoute,
      label: 'Explore',
      icon: Search,
      badge: 0,
    },
    {
      id: 'notifications' as AppRoute,
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotifsCount,
    },
    {
      id: 'messages' as AppRoute,
      label: 'Messages',
      icon: Mail,
      badge: unreadMessagesCount,
    },
    {
      id: 'profile' as AppRoute,
      label: 'Profile',
      icon: User,
      badge: 0,
    },
  ];

  return (
    <aside className="hidden md:flex flex-col justify-between w-[240px] xl:w-[275px] h-screen sticky top-0 px-3 xl:px-4 py-4 border-r border-[#2F3336] select-none z-30 bg-black">
      {/* Top Section: Brand Logo & Navigation Links */}
      <div className="flex flex-col gap-1">
        {/* Brand Logo */}
        <div 
          onClick={() => setCurrentRoute('feed')}
          className="flex items-center gap-3 px-3 py-2 cursor-pointer rounded-full hover:bg-[#131313] transition-colors w-fit group mb-2"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1D9BF0] to-[#0a66a7] flex items-center justify-center shadow-lg shadow-[#1D9BF0]/20 group-hover:scale-105 transition-transform">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-white hidden xl:inline">
            ONYX
          </span>
        </div>

        {/* Navigation Items */}
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentRoute === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentRoute(item.id)}
                className={`flex items-center gap-4 px-4 py-3 rounded-full text-left transition-all duration-150 group relative ${
                  isActive 
                    ? 'font-bold text-white bg-[#16181c]' 
                    : 'text-[#e5e2e1] hover:bg-[#131313] hover:text-white font-medium'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-6 h-6 ${isActive ? 'text-[#1D9BF0]' : 'text-[#bfc7d3] group-hover:text-white'}`} />
                  {item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-[#1D9BF0] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center shadow-sm">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[17px] hidden xl:inline tracking-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Primary Action Button: Post */}
        <div className="mt-4 px-1">
          <button
            onClick={openCreateModal}
            className="w-full bg-[#1D9BF0] hover:bg-[#1a8cd8] active:scale-[0.98] text-white font-bold text-[16px] py-3.5 px-4 rounded-full transition-all duration-150 shadow-md shadow-[#1D9BF0]/25 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Feather className="w-5 h-5" />
            <span className="hidden xl:inline">Post</span>
          </button>
        </div>

        {/* Supabase Status Pill */}
        <div className="mt-4 px-2 hidden xl:block">
          <button
            onClick={openSupabaseModal}
            className="w-full flex items-center justify-between p-2.5 rounded-xl border border-[#2F3336] bg-[#0e0e0e] hover:border-[#3f4851] text-left transition-all text-xs cursor-pointer group"
          >
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isSupabaseConfigured ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span className="text-[#89919d] font-mono group-hover:text-white transition-colors">
                {isSupabaseConfigured ? 'Supabase Live' : 'Local Sync Mode'}
              </span>
            </div>
            <Database className="w-3.5 h-3.5 text-[#89919d] group-hover:text-[#1D9BF0] transition-colors" />
          </button>
        </div>
      </div>

      {/* Bottom Section: Current User Profile Card & Menu */}
      <div className="relative">
        {/* User Popover Menu */}
        {showUserMenu && (
          <div className="absolute bottom-16 left-0 w-64 bg-[#131313] border border-[#2F3336] rounded-2xl p-2 shadow-2xl z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
            {/* Account Switcher Submenu */}
            <div className="px-3 py-2 border-b border-[#2F3336]/60 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#89919d] uppercase tracking-wider">Switch Profile</span>
              <Users className="w-3.5 h-3.5 text-[#89919d]" />
            </div>
            
            <div className="py-1 max-h-48 overflow-y-auto">
              {availableProfiles.map((profile) => (
                <button
                  key={profile.id}
                  onClick={() => {
                    switchUser(profile.id);
                    setShowUserMenu(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left hover:bg-[#201f1f] transition-colors ${
                    currentUser?.id === profile.id ? 'bg-[#201f1f]/80' : ''
                  }`}
                >
                  <img 
                    src={profile.avatarUrl} 
                    alt={profile.displayName}
                    className="w-8 h-8 rounded-full object-cover border border-[#2F3336]" 
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <p className="text-xs font-bold text-white truncate">{profile.displayName}</p>
                      {profile.isVerified && <CheckCircle2 className="w-3 h-3 text-[#1D9BF0] shrink-0" />}
                    </div>
                    <p className="text-[11px] text-[#71767B] truncate">@{profile.username}</p>
                  </div>
                  {currentUser?.id === profile.id && (
                    <span className="w-2 h-2 rounded-full bg-[#1D9BF0]" />
                  )}
                </button>
              ))}
            </div>

            <div className="my-1 border-t border-[#2F3336]/60" />

            <button
              onClick={() => {
                setShowUserMenu(false);
                openSupabaseModal();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#bfc7d3] hover:text-white hover:bg-[#201f1f] rounded-xl transition-colors"
            >
              <Database className="w-4 h-4 text-[#1D9BF0]" />
              <span>Database & SQL Schema</span>
            </button>

            <button
              onClick={() => {
                setShowUserMenu(false);
                logout();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign out @{currentUser?.username}</span>
            </button>
          </div>
        )}

        {/* User Card Trigger */}
        <button
          onClick={() => setShowUserMenu(!showUserMenu)}
          className="w-full flex items-center justify-between p-2.5 rounded-full hover:bg-[#131313] transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <img 
              src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'} 
              alt={currentUser?.displayName || 'User'} 
              className="w-10 h-10 rounded-full object-cover border border-[#2F3336] group-hover:border-[#1D9BF0] transition-colors shrink-0"
            />
            <div className="hidden xl:flex flex-col text-left min-w-0">
              <div className="flex items-center gap-1">
                <span className="font-bold text-sm text-white truncate max-w-[110px]">
                  {currentUser?.displayName || 'Alex Mercer'}
                </span>
                {currentUser?.isVerified && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1D9BF0] shrink-0" />
                )}
              </div>
              <span className="text-xs text-[#71767B] truncate max-w-[110px]">
                @{currentUser?.username || 'alexmercer'}
              </span>
            </div>
          </div>
          <MoreHorizontal className="w-5 h-5 text-[#71767B] group-hover:text-white hidden xl:block" />
        </button>
      </div>
    </aside>
  );
};
