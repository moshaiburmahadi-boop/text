import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  RefreshCw, 
  Feather, 
  MessageSquare,
  Flame,
  CheckCircle2,
  Database
} from 'lucide-react';
import { AppRoute, Post, Profile } from './types';
import { AuthProvider, useAuth } from './context/AuthContext';
import { dataService, subscribeToDataChanges } from './lib/dataService';
import { DesktopSidebar } from './components/Navigation/DesktopSidebar';
import { MobileTopBar } from './components/Navigation/MobileTopBar';
import { MobileBottomBar } from './components/Navigation/MobileBottomBar';
import { RightSidebar } from './components/RightSidebar/RightSidebar';
import { ComposeBox } from './components/Feed/ComposeBox';
import { PostCard } from './components/Feed/PostCard';
import { PostDetailModal } from './components/Feed/PostDetailModal';
import { CreatePostModal } from './components/CreatePost/CreatePostModal';
import { MessagesView } from './components/Messages/MessagesView';
import { NotificationsView } from './components/Notifications/NotificationsView';
import { ProfileView } from './components/Profile/ProfileView';
import { SearchView } from './components/Search/SearchView';
import { SupabaseStatusModal } from './components/Supabase/SupabaseStatusModal';
import { AuthModal } from './components/Auth/AuthModal';

const AppContent: React.FC = () => {
  const { currentUser } = useAuth();
  const [currentRoute, setCurrentRoute] = useState<AppRoute>('feed');
  const [feedTab, setFeedTab] = useState<'for_you' | 'following'>('for_you');
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [viewingProfile, setViewingProfile] = useState<Profile | null>(null);
  const [searchTopic, setSearchTopic] = useState<string>('');
  
  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Unread badge counters
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(1);
  const [unreadNotifsCount, setUnreadNotifsCount] = useState(2);

  const loadFeed = async () => {
    const allPosts = await dataService.getPosts();
    setPosts(allPosts);

    if (currentUser) {
      const notifs = await dataService.getNotifications(currentUser.id);
      setUnreadNotifsCount(notifs.filter(n => !n.isRead).length);

      const convs = await dataService.getConversations(currentUser.id);
      setUnreadMessagesCount(convs.reduce((acc, c) => acc + (c.unreadCount || 0), 0));
    }
  };

  useEffect(() => {
    loadFeed();
    const unsub = subscribeToDataChanges(() => {
      loadFeed();
    });
    return () => unsub();
  }, [currentUser?.id]);

  const handleSelectUser = (profile: Profile) => {
    setViewingProfile(profile);
    setCurrentRoute('profile');
  };

  const handleSelectTopic = (topic: string) => {
    setSearchTopic(topic);
    setCurrentRoute('search');
  };

  const handleStartDirectMessage = (recipient: Profile) => {
    setCurrentRoute('messages');
  };

  // Filter posts based on feed tab
  const displayedPosts = posts.filter(p => {
    if (feedTab === 'following') {
      // In a full social graph, filter by follows
      return p.authorId !== currentUser?.id;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-black text-[#e5e2e1] flex justify-center selection:bg-[#1D9BF0]/30 selection:text-[#1D9BF0]">
      <div className="w-full max-w-7xl flex relative">
        {/* Left Fixed Navigation Column */}
        <DesktopSidebar
          currentRoute={currentRoute}
          setCurrentRoute={(r) => {
            if (r === 'profile') setViewingProfile(currentUser);
            setCurrentRoute(r);
          }}
          openCreateModal={() => setIsCreateModalOpen(true)}
          openSupabaseModal={() => setIsSupabaseModalOpen(true)}
          unreadMessagesCount={unreadMessagesCount}
          unreadNotifsCount={unreadNotifsCount}
        />

        {/* Center Main Work / Stream Container */}
        <main className={`flex-1 min-h-screen pb-20 md:pb-0 ${
          currentRoute === 'messages' ? 'max-w-none' : 'max-w-[620px]'
        }`}>
          {/* Mobile Top App Bar */}
          <MobileTopBar
            currentRoute={currentRoute}
            setCurrentRoute={(r) => {
              if (r === 'profile') setViewingProfile(currentUser);
              setCurrentRoute(r);
            }}
            openSupabaseModal={() => setIsSupabaseModalOpen(true)}
          />

          {/* ROUTE 1: HOME FEED */}
          {currentRoute === 'feed' && (
            <div className="border-r border-[#2F3336] min-h-screen">
              {/* Sticky Top Header with Tabs */}
              <div className="sticky top-0 z-30 glass-nav border-b border-[#2F3336]">
                <div className="flex">
                  <button
                    onClick={() => setFeedTab('for_you')}
                    className={`flex-1 py-3.5 text-sm font-bold text-center transition-colors relative cursor-pointer ${
                      feedTab === 'for_you' ? 'text-white' : 'text-[#71767B] hover:text-[#e5e2e1]'
                    }`}
                  >
                    <span>For you</span>
                    {feedTab === 'for_you' && (
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-[#1D9BF0] rounded-full" />
                    )}
                  </button>

                  <button
                    onClick={() => setFeedTab('following')}
                    className={`flex-1 py-3.5 text-sm font-bold text-center transition-colors relative cursor-pointer ${
                      feedTab === 'following' ? 'text-white' : 'text-[#71767B] hover:text-[#e5e2e1]'
                    }`}
                  >
                    <span>Following</span>
                    {feedTab === 'following' && (
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-[#1D9BF0] rounded-full" />
                    )}
                  </button>
                </div>
              </div>

              {/* Inline Compose Box */}
              <ComposeBox onPostCreated={loadFeed} />

              {/* Posts Feed Stream */}
              <div className="divide-y divide-[#2F3336]/60">
                {displayedPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onPostClick={(p) => setSelectedPost(p)}
                    onUserClick={handleSelectUser}
                    onDelete={loadFeed}
                  />
                ))}
              </div>
            </div>
          )}

          {/* ROUTE 2: MESSAGES */}
          {currentRoute === 'messages' && (
            <MessagesView onUserClick={handleSelectUser} />
          )}

          {/* ROUTE 3: NOTIFICATIONS */}
          {currentRoute === 'notifications' && (
            <NotificationsView
              onUserClick={handleSelectUser}
              onPostClick={(p) => setSelectedPost(p)}
            />
          )}

          {/* ROUTE 4: PROFILE */}
          {currentRoute === 'profile' && (
            <ProfileView
              profile={viewingProfile || currentUser || {
                id: 'anon',
                username: 'guest',
                displayName: 'Guest Member',
                bio: '',
                avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
                bannerUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
                followingCount: 0,
                followersCount: 0,
                postsCount: 0,
                createdAt: '',
                updatedAt: '',
              }}
              onBack={() => setCurrentRoute('feed')}
              onPostClick={(p) => setSelectedPost(p)}
              onUserClick={handleSelectUser}
              onStartMessage={handleStartDirectMessage}
            />
          )}

          {/* ROUTE 5: EXPLORE / SEARCH */}
          {currentRoute === 'search' && (
            <SearchView
              initialQuery={searchTopic}
              onPostClick={(p) => setSelectedPost(p)}
              onUserClick={handleSelectUser}
            />
          )}
        </main>

        {/* Right Sidebar Column (Hidden on mobile/tablet) */}
        {currentRoute !== 'messages' && (
          <RightSidebar
            onSelectTopic={handleSelectTopic}
            onSelectUser={handleSelectUser}
            openSupabaseModal={() => setIsSupabaseModalOpen(true)}
            setCurrentRoute={setCurrentRoute}
          />
        )}

        {/* Mobile Bottom 5-Destination Navigation Bar */}
        <MobileBottomBar
          currentRoute={currentRoute}
          setCurrentRoute={(r) => {
            if (r === 'profile') setViewingProfile(currentUser);
            setCurrentRoute(r);
          }}
          openCreateModal={() => setIsCreateModalOpen(true)}
          unreadMessagesCount={unreadMessagesCount}
          unreadNotifsCount={unreadNotifsCount}
        />
      </div>

      {/* Global Modals */}
      <CreatePostModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onPostCreated={loadFeed}
      />

      <PostDetailModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
        onUserClick={handleSelectUser}
      />

      <SupabaseStatusModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
