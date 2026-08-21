import React, { useState, useEffect } from 'react';
import { Search, Sparkles, CheckCircle2, Database, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { Profile, TrendingTopic, AppRoute } from '../../types';
import { dataService, subscribeToDataChanges } from '../../lib/dataService';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabase';

interface RightSidebarProps {
  onSelectTopic: (topic: string) => void;
  onSelectUser: (user: Profile) => void;
  openSupabaseModal: () => void;
  setCurrentRoute: (route: AppRoute) => void;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({
  onSelectTopic,
  onSelectUser,
  openSupabaseModal,
  setCurrentRoute,
}) => {
  const { currentUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [trends, setTrends] = useState<TrendingTopic[]>([]);
  const [suggestedUsers, setSuggestedUsers] = useState<Profile[]>([]);
  const [followingMap, setFollowingMap] = useState<Record<string, boolean>>({});

  const loadData = async () => {
    const allTrends = dataService.getTrending();
    setTrends(allTrends);

    const profiles = await dataService.getProfiles();
    const otherUsers = profiles.filter(p => p.id !== currentUser?.id).slice(0, 3);
    setSuggestedUsers(otherUsers);

    if (currentUser) {
      const map: Record<string, boolean> = {};
      for (const u of otherUsers) {
        map[u.id] = await dataService.isFollowing(currentUser.id, u.id);
      }
      setFollowingMap(map);
    }
  };

  useEffect(() => {
    loadData();
    const unsubscribe = subscribeToDataChanges(() => {
      loadData();
    });
    return () => unsubscribe();
  }, [currentUser?.id]);

  const handleFollowToggle = async (targetId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) return;
    const isNowFollowing = await dataService.toggleFollow(currentUser.id, targetId);
    setFollowingMap(prev => ({ ...prev, [targetId]: isNowFollowing }));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSelectTopic(searchQuery.trim());
      setCurrentRoute('search');
    }
  };

  return (
    <aside className="hidden lg:flex flex-col gap-4 w-[310px] xl:w-[350px] h-screen sticky top-0 px-4 py-3 overflow-y-auto no-scrollbar select-none z-20 border-l border-[#2F3336] bg-black">
      {/* 1. Search Bar */}
      <form onSubmit={handleSearchSubmit} className="relative group">
        <Search className="absolute left-4 top-3 w-4 h-4 text-[#71767B] group-focus-within:text-[#1D9BF0] transition-colors" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search Onyx..."
          className="w-full bg-[#16181c] border border-[#2F3336] rounded-full py-2.5 pl-11 pr-4 text-sm text-white placeholder-[#71767B] focus:outline-none focus:border-[#1D9BF0] focus:bg-black transition-all"
        />
      </form>

      {/* 2. Premium / Supabase Architecture Card */}
      <div className="glass-panel rounded-2xl p-4 border border-[#2F3336] relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#1D9BF0]/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#1D9BF0]" />
            <h3 className="font-bold text-sm text-white">Supabase Core</h3>
          </div>
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold ${
            isSupabaseConfigured 
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
          }`}>
            {isSupabaseConfigured ? 'PostgreSQL Active' : 'Local Sync'}
          </span>
        </div>
        <p className="text-xs text-[#89919d] leading-relaxed mb-3">
          {isSupabaseConfigured 
            ? 'Connected directly to live PostgreSQL database with Row Level Security & Realtime streams.'
            : 'Running in resilient Local Storage mode. Connect your Supabase project credentials anytime.'}
        </p>
        <button
          onClick={openSupabaseModal}
          className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#1D9BF0]/15 hover:bg-[#1D9BF0]/25 text-[#1D9BF0] text-xs font-bold border border-[#1D9BF0]/30 transition-all cursor-pointer"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Inspect Architecture & SQL</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 3. Trending in Design */}
      <div className="bg-[#101114] rounded-2xl border border-[#2F3336] overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#2F3336]/60">
          <h3 className="font-bold text-[15px] text-white tracking-tight">Trending in Design</h3>
          <Sparkles className="w-4 h-4 text-[#1D9BF0]" />
        </div>
        
        <div className="divide-y divide-[#2F3336]/40">
          {trends.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                onSelectTopic(item.topic);
                setCurrentRoute('search');
              }}
              className="px-4 py-2.5 hover:bg-[#16181c] transition-colors cursor-pointer group flex flex-col gap-0.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#71767B] font-medium">{item.category}</span>
                {item.isLive && (
                  <span className="text-[9px] font-bold text-rose-400 bg-rose-500/10 px-1.5 py-0.2 rounded uppercase">
                    LIVE
                  </span>
                )}
              </div>
              <span className="font-bold text-[14px] text-[#e5e2e1] group-hover:text-[#1D9BF0] transition-colors">
                {item.topic}
              </span>
              <span className="text-[11px] text-[#71767B]">{item.postsCount}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Who to Follow */}
      <div className="bg-[#101114] rounded-2xl border border-[#2F3336] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#2F3336]/60">
          <h3 className="font-bold text-[15px] text-white tracking-tight">Who to follow</h3>
        </div>

        <div className="divide-y divide-[#2F3336]/40">
          {suggestedUsers.map((user) => {
            const isFollowing = followingMap[user.id] || false;
            return (
              <div
                key={user.id}
                onClick={() => onSelectUser(user)}
                className="px-4 py-3 hover:bg-[#16181c] transition-colors cursor-pointer flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={user.avatarUrl}
                    alt={user.displayName}
                    className="w-10 h-10 rounded-full object-cover border border-[#2F3336] shrink-0"
                  />
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-xs text-white truncate group-hover:underline">
                        {user.displayName}
                      </span>
                      {user.isVerified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#1D9BF0] shrink-0" />
                      )}
                    </div>
                    <span className="text-[11px] text-[#71767B] truncate">@{user.username}</span>
                  </div>
                </div>

                <button
                  onClick={(e) => handleFollowToggle(user.id, e)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
                    isFollowing
                      ? 'border border-[#2F3336] text-white hover:border-rose-500/50 hover:text-rose-400 hover:bg-rose-500/10'
                      : 'bg-white text-black hover:bg-[#d7dbdc]'
                  }`}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Meta */}
      <footer className="px-2 py-2 text-[11px] text-[#71767B] flex flex-wrap gap-x-3 gap-y-1">
        <a href="#terms" className="hover:underline">Terms of Service</a>
        <a href="#privacy" className="hover:underline">Privacy Policy</a>
        <a href="#cookies" className="hover:underline">Cookie Policy</a>
        <span>© 2024 Onyx Social Inc.</span>
      </footer>
    </aside>
  );
};
