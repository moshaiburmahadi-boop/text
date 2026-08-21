import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  UserPlus, 
  MessageCircle, 
  AtSign, 
  CheckCheck, 
  Sparkles, 
  CheckCircle2,
  Settings
} from 'lucide-react';
import { NotificationItem, Profile, Post } from '../../types';
import { dataService, subscribeToDataChanges } from '../../lib/dataService';
import { useAuth } from '../../context/AuthContext';

interface NotificationsViewProps {
  onUserClick?: (profile: Profile) => void;
  onPostClick?: (post: Post) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  onUserClick,
  onPostClick: _onPostClick,
}) => {
  const { currentUser } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'verified' | 'mentions'>('all');

  const loadData = async () => {
    if (!currentUser) return;
    const list = await dataService.getNotifications(currentUser.id);
    setNotifications(list);
  };

  useEffect(() => {
    loadData();
    const unsub = subscribeToDataChanges(() => {
      loadData();
    });
    return () => unsub();
  }, [currentUser?.id]);

  const handleMarkAllRead = async () => {
    if (!currentUser) return;
    await dataService.markAllNotificationsAsRead(currentUser.id);
  };

  const handleItemClick = async (notif: NotificationItem) => {
    if (!notif.isRead) {
      await dataService.markNotificationAsRead(notif.id);
    }
  };

  const filtered = notifications.filter(n => {
    if (activeTab === 'verified') return n.actor?.isVerified;
    if (activeTab === 'mentions') return n.type === 'mention' || n.type === 'reply';
    return true;
  });

  return (
    <div className="flex-1 min-h-screen bg-black border-r border-[#2F3336]">
      {/* Sticky Header */}
      <div className="sticky top-0 z-30 glass-nav border-b border-[#2F3336]">
        <div className="px-4 py-3 flex items-center justify-between">
          <h1 className="font-extrabold text-xl text-white tracking-tight">Notifications</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={handleMarkAllRead}
              className="flex items-center gap-1 text-xs font-semibold text-[#1D9BF0] hover:underline px-2 py-1 rounded-lg transition-colors cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all as read</span>
            </button>
            <button className="p-2 rounded-full hover:bg-[#1c1b1b] text-[#71767B] hover:text-white transition-colors">
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Filters */}
        <div className="flex border-t border-[#2F3336]/60">
          {(['all', 'verified', 'mentions'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-sm font-bold text-center capitalize transition-colors relative cursor-pointer ${
                activeTab === tab ? 'text-white' : 'text-[#71767B] hover:text-[#e5e2e1]'
              }`}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-[#1D9BF0] rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications Feed */}
      <div className="divide-y divide-[#2F3336]/40">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center text-[#71767B]">
            <Sparkles className="w-10 h-10 text-[#1D9BF0] mb-2 opacity-60" />
            <h3 className="font-bold text-base text-white">Nothing to see here — yet</h3>
            <p className="text-xs text-[#89919d] mt-1 max-w-xs">
              From likes to replies and mentions, you will find all your activity right here.
            </p>
          </div>
        ) : (
          filtered.map((item) => {
            return (
              <div
                key={item.id}
                onClick={() => handleItemClick(item)}
                className={`p-4 flex gap-3.5 hover:bg-[#090909] transition-colors cursor-pointer relative ${
                  !item.isRead ? 'bg-[#0f141a]/40' : ''
                }`}
              >
                {/* Unread Blue Dot */}
                {!item.isRead && (
                  <span className="absolute top-4 right-4 w-2 h-2 rounded-full bg-[#1D9BF0]" />
                )}

                {/* Left Type Icon */}
                <div className="shrink-0 pt-0.5">
                  {item.type === 'like' && (
                    <div className="p-2 rounded-full bg-[#F91880]/15 text-[#F91880]">
                      <Heart className="w-5 h-5 fill-[#F91880]" />
                    </div>
                  )}
                  {item.type === 'follow' && (
                    <div className="p-2 rounded-full bg-[#1D9BF0]/15 text-[#1D9BF0]">
                      <UserPlus className="w-5 h-5" />
                    </div>
                  )}
                  {item.type === 'reply' && (
                    <div className="p-2 rounded-full bg-[#1D9BF0]/15 text-[#1D9BF0]">
                      <MessageCircle className="w-5 h-5 fill-[#1D9BF0]" />
                    </div>
                  )}
                  {item.type === 'mention' && (
                    <div className="p-2 rounded-full bg-purple-500/15 text-purple-400">
                      <AtSign className="w-5 h-5" />
                    </div>
                  )}
                  {item.type === 'system' && (
                    <div className="p-2 rounded-full bg-amber-500/15 text-amber-400">
                      <Sparkles className="w-5 h-5" />
                    </div>
                  )}
                </div>

                {/* Body Content */}
                <div className="flex-1 min-w-0">
                  {/* Actor Avatars */}
                  {item.actors && item.actors.length > 0 ? (
                    <div className="flex -space-x-2 mb-2">
                      {item.actors.map((actor, idx) => (
                        <img
                          key={idx}
                          src={actor.avatarUrl}
                          alt={actor.displayName}
                          className="w-8 h-8 rounded-full object-cover border-2 border-black"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onUserClick) onUserClick(actor);
                          }}
                        />
                      ))}
                    </div>
                  ) : item.actor ? (
                    <img
                      src={item.actor.avatarUrl}
                      alt={item.actor.displayName}
                      className="w-8 h-8 rounded-full object-cover border border-[#2F3336] mb-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onUserClick) onUserClick(item.actor!);
                      }}
                    />
                  ) : null}

                  {/* Text Description */}
                  <div className="text-sm text-white font-medium mb-1">
                    {item.content}
                  </div>

                  {/* Post Snippet Quote */}
                  {item.postSnippet && (
                    <p className="text-xs text-[#89919d] leading-relaxed line-clamp-2 bg-[#121212] p-2 rounded-xl border border-[#2F3336]/40 mt-1">
                      {item.postSnippet}
                    </p>
                  )}

                  {/* Media Snippet */}
                  {item.mediaSnippetUrl && (
                    <div className="mt-2 rounded-xl overflow-hidden border border-[#2F3336] max-w-xs">
                      <img src={item.mediaSnippetUrl} alt="Snippet" className="w-full h-24 object-cover" />
                    </div>
                  )}

                  <span className="text-[10px] text-[#71767B] mt-2 block">
                    {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
