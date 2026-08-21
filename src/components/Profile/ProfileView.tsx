import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Calendar, 
  MapPin, 
  Link as LinkIcon, 
  CheckCircle2, 
  Mail, 
  MoreHorizontal,
  Sparkles
} from 'lucide-react';
import { Profile, Post } from '../../types';
import { dataService, subscribeToDataChanges } from '../../lib/dataService';
import { useAuth } from '../../context/AuthContext';
import { PostCard } from '../Feed/PostCard';
import { EditProfileModal } from './EditProfileModal';

interface ProfileViewProps {
  profile: Profile;
  onBack?: () => void;
  onPostClick?: (post: Post) => void;
  onUserClick?: (profile: Profile) => void;
  onStartMessage?: (recipient: Profile) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile: initialProfile,
  onBack,
  onPostClick,
  onUserClick,
  onStartMessage,
}) => {
  const { currentUser } = useAuth();
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [activeTab, setActiveTab] = useState<'posts' | 'replies' | 'likes'>('posts');
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [likedPosts, setLikedPosts] = useState<Post[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const isMe = currentUser?.id === profile.id;

  const loadData = async () => {
    // Refresh profile details
    const updated = await dataService.getProfileById(profile.id);
    if (updated) setProfile(updated);

    // Refresh posts
    const allPosts = await dataService.getPosts();
    setUserPosts(allPosts.filter(p => p.authorId === profile.id));
    setLikedPosts(allPosts.filter(p => p.isLiked));

    if (currentUser && !isMe) {
      const followState = await dataService.isFollowing(currentUser.id, profile.id);
      setIsFollowing(followState);
    }
  };

  useEffect(() => {
    setProfile(initialProfile);
    loadData();
    const unsub = subscribeToDataChanges(() => {
      loadData();
    });
    return () => unsub();
  }, [initialProfile.id, currentUser?.id]);

  const handleFollowToggle = async () => {
    if (!currentUser) return;
    const nextState = await dataService.toggleFollow(currentUser.id, profile.id);
    setIsFollowing(nextState);
    setProfile(prev => ({
      ...prev,
      followersCount: Math.max(0, prev.followersCount + (nextState ? 1 : -1))
    }));
  };

  return (
    <div className="flex-1 min-h-screen bg-black border-r border-[#2F3336]">
      {/* Sticky Header */}
      <div className="sticky top-0 z-30 glass-nav border-b border-[#2F3336] px-4 py-2 flex items-center gap-6">
        {onBack && (
          <button
            onClick={onBack}
            className="p-2 rounded-full hover:bg-[#1c1b1b] text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <div>
          <div className="flex items-center gap-1.5">
            <h1 className="font-extrabold text-lg text-white leading-tight">{profile.displayName}</h1>
            {profile.isVerified && <CheckCircle2 className="w-4 h-4 text-[#1D9BF0]" />}
          </div>
          <span className="text-xs text-[#71767B]">{userPosts.length} Posts</span>
        </div>
      </div>

      {/* Banner Image */}
      <div className="relative h-44 sm:h-56 bg-[#16181c] overflow-hidden">
        <img
          src={profile.bannerUrl || 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80'}
          alt="Banner"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
      </div>

      {/* Profile Info Bar */}
      <div className="px-4 pb-4">
        {/* Avatar & Action Button Row */}
        <div className="flex items-end justify-between relative -mt-16 sm:-mt-20 mb-4">
          <div className="relative group">
            <img
              src={profile.avatarUrl}
              alt={profile.displayName}
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-black bg-black shadow-2xl"
            />
            {profile.isOnline && (
              <span className="absolute bottom-2 right-2 w-4 h-4 rounded-full bg-emerald-500 border-2 border-black" />
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isMe && (
              <>
                <button
                  onClick={() => onStartMessage && onStartMessage(profile)}
                  className="p-2.5 rounded-full border border-[#2F3336] text-white hover:bg-[#1c1b1b] transition-colors"
                  title="Direct Message"
                >
                  <Mail className="w-4 h-4" />
                </button>
                <button className="p-2.5 rounded-full border border-[#2F3336] text-white hover:bg-[#1c1b1b] transition-colors">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </>
            )}

            {isMe ? (
              <button
                onClick={() => setShowEditModal(true)}
                className="px-5 py-2 rounded-full border border-[#2F3336] text-white hover:bg-[#1c1b1b] font-bold text-sm transition-all cursor-pointer"
              >
                Edit profile
              </button>
            ) : (
              <button
                onClick={handleFollowToggle}
                className={`px-5 py-2 rounded-full font-bold text-sm transition-all cursor-pointer ${
                  isFollowing
                    ? 'border border-[#2F3336] text-white hover:border-rose-500/50 hover:text-rose-400 hover:bg-rose-500/10'
                    : 'bg-white text-black hover:bg-[#d7dbdc]'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            )}
          </div>
        </div>

        {/* Name & Username */}
        <div className="mb-3">
          <div className="flex items-center gap-1.5">
            <h2 className="font-extrabold text-xl text-white">{profile.displayName}</h2>
            {profile.isVerified && <CheckCircle2 className="w-5 h-5 text-[#1D9BF0]" />}
          </div>
          <span className="text-sm text-[#71767B]">@{profile.username}</span>
        </div>

        {/* Bio */}
        {profile.bio && (
          <p className="text-[15px] text-[#e5e2e1] leading-relaxed mb-3 whitespace-pre-line max-w-xl">
            {profile.bio}
          </p>
        )}

        {/* Metadata (Joined date, location, web) */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#71767B] mb-4">
          <div className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            <span>San Francisco, CA</span>
          </div>
          <div className="flex items-center gap-1">
            <LinkIcon className="w-3.5 h-3.5 text-[#1D9BF0]" />
            <a href="https://onyx.social" target="_blank" rel="noreferrer" className="text-[#1D9BF0] hover:underline">
              onyx.social/{profile.username}
            </a>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>Joined January 2024</span>
          </div>
        </div>

        {/* Followers / Following Counters */}
        <div className="flex items-center gap-4 text-xs">
          <button className="hover:underline text-[#71767B]">
            <strong className="text-white font-bold">{profile.followingCount.toLocaleString()}</strong> Following
          </button>
          <button className="hover:underline text-[#71767B]">
            <strong className="text-white font-bold">{profile.followersCount.toLocaleString()}</strong> Followers
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#2F3336] sticky top-12 z-20 glass-nav">
        {(['posts', 'replies', 'likes'] as const).map((tab) => (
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

      {/* Tab Contents */}
      <div className="divide-y divide-[#2F3336]/40">
        {activeTab === 'posts' && (
          userPosts.length === 0 ? (
            <div className="p-8 text-center text-[#71767B]">
              <Sparkles className="w-8 h-8 text-[#1D9BF0] mx-auto mb-2 opacity-50" />
              <p className="text-sm font-semibold text-white">No posts yet</p>
              <p className="text-xs text-[#89919d] mt-1">When @{profile.username} posts, they'll show up here.</p>
            </div>
          ) : (
            userPosts.map(post => (
              <PostCard
                key={post.id}
                post={post}
                onPostClick={onPostClick}
                onUserClick={onUserClick}
              />
            ))
          )
        )}

        {activeTab === 'replies' && (
          <div className="p-8 text-center text-[#71767B]">
            <p className="text-sm font-semibold text-white">Discussion replies</p>
            <p className="text-xs text-[#89919d] mt-1">Replies by @{profile.username} will be indexed here.</p>
          </div>
        )}

        {activeTab === 'likes' && (
          likedPosts.length === 0 ? (
            <div className="p-8 text-center text-[#71767B]">
              <p className="text-sm font-semibold text-white">No liked posts</p>
              <p className="text-xs text-[#89919d] mt-1">Posts liked by @{profile.username} will appear here.</p>
            </div>
          ) : (
            likedPosts.map(post => (
              <PostCard
                key={post.id}
                post={post}
                onPostClick={onPostClick}
                onUserClick={onUserClick}
              />
            ))
          )
        )}
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <EditProfileModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          profile={profile}
        />
      )}
    </div>
  );
};
