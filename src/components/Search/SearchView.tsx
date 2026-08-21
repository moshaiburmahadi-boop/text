import React, { useState, useEffect } from 'react';
import { Search, Sparkles, CheckCircle2, X } from 'lucide-react';
import { Profile, Post, TrendingTopic } from '../../types';
import { dataService } from '../../lib/dataService';
import { PostCard } from '../Feed/PostCard';

interface SearchViewProps {
  initialQuery?: string;
  onPostClick?: (post: Post) => void;
  onUserClick?: (profile: Profile) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({
  initialQuery = '',
  onPostClick,
  onUserClick,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState<'top' | 'people' | 'posts'>('top');
  const [results, setResults] = useState<{ users: Profile[]; posts: Post[] }>({ users: [], posts: [] });
  const [trends, setTrends] = useState<TrendingTopic[]>([]);

  useEffect(() => {
    setTrends(dataService.getTrending());
  }, []);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const handleSearch = async () => {
      if (query.trim()) {
        const res = await dataService.search(query);
        setResults(res);
      } else {
        setResults({ users: [], posts: [] });
      }
    };
    const timer = setTimeout(handleSearch, 150);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="flex-1 min-h-screen bg-black border-r border-[#2F3336]">
      {/* Search Header */}
      <div className="sticky top-0 z-30 glass-nav border-b border-[#2F3336] p-3">
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-[#71767B]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search keywords, #hashtags, @creators..."
            className="w-full bg-[#16181c] border border-[#2F3336] rounded-full py-2 pl-10 pr-10 text-sm text-white placeholder-[#71767B] focus:outline-none focus:border-[#1D9BF0]"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3 p-1 rounded-full text-[#71767B] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Tab options if searching */}
        {query && (
          <div className="flex border-t border-[#2F3336]/60 mt-2">
            {(['top', 'people', 'posts'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2 text-xs font-bold capitalize transition-colors relative ${
                  activeTab === tab ? 'text-white' : 'text-[#71767B]'
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-[#1D9BF0] rounded-full" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Body Content */}
      <div className="p-4">
        {query.trim() ? (
          <div className="space-y-6">
            {/* People Matches */}
            {(activeTab === 'top' || activeTab === 'people') && results.users.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-[#89919d] uppercase tracking-wider mb-2">People</h3>
                <div className="bg-[#101114] border border-[#2F3336] rounded-2xl divide-y divide-[#2F3336]/40 overflow-hidden">
                  {results.users.map((user) => (
                    <div
                      key={user.id}
                      onClick={() => onUserClick && onUserClick(user)}
                      className="p-3.5 flex items-center justify-between hover:bg-[#16181c] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <img src={user.avatarUrl} alt={user.displayName} className="w-10 h-10 rounded-full object-cover border border-[#2F3336]" />
                        <div>
                          <div className="flex items-center gap-1">
                            <span className="font-bold text-sm text-white">{user.displayName}</span>
                            {user.isVerified && <CheckCircle2 className="w-3.5 h-3.5 text-[#1D9BF0]" />}
                          </div>
                          <span className="text-xs text-[#71767B]">@{user.username}</span>
                          {user.bio && <p className="text-xs text-[#89919d] line-clamp-1 mt-0.5">{user.bio}</p>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Posts Matches */}
            {(activeTab === 'top' || activeTab === 'posts') && results.posts.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-[#89919d] uppercase tracking-wider mb-2">Posts</h3>
                <div className="border border-[#2F3336] rounded-2xl overflow-hidden divide-y divide-[#2F3336]">
                  {results.posts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      onPostClick={onPostClick}
                      onUserClick={onUserClick}
                    />
                  ))}
                </div>
              </div>
            )}

            {results.users.length === 0 && results.posts.length === 0 && (
              <div className="text-center py-12 text-[#71767B]">
                <p className="text-sm font-semibold text-white">No results for "{query}"</p>
                <p className="text-xs text-[#89919d] mt-1">Try searching for something else or check your spelling.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="font-bold text-lg text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#1D9BF0]" />
              <span>Explore Topics</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {trends.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setQuery(item.topic)}
                  className="p-4 rounded-2xl bg-[#101114] border border-[#2F3336] hover:border-[#1D9BF0]/50 transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-xs text-[#71767B] mb-1">
                    <span>{item.category}</span>
                    {item.isLive && <span className="text-rose-400 font-bold uppercase text-[10px]">LIVE</span>}
                  </div>
                  <h3 className="font-bold text-base text-white group-hover:text-[#1D9BF0] transition-colors">{item.topic}</h3>
                  <span className="text-xs text-[#71767B]">{item.postsCount}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
