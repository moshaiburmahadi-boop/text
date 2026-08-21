import React, { useState } from 'react';
import { 
  MessageCircle, 
  Repeat2, 
  Heart, 
  Share, 
  Bookmark, 
  MoreHorizontal, 
  CheckCircle2, 
  Trash2, 
  Link2, 
  Code2,
  BarChart2
} from 'lucide-react';
import { Post, Profile } from '../../types';
import { dataService } from '../../lib/dataService';
import { useAuth } from '../../context/AuthContext';

interface PostCardProps {
  post: Post;
  onPostClick?: (post: Post) => void;
  onUserClick?: (profile: Profile) => void;
  onDelete?: (postId: string) => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  onPostClick,
  onUserClick,
  onDelete,
}) => {
  const { currentUser } = useAuth();
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);
  const [isReposted, setIsReposted] = useState(post.isReposted || false);
  const [repostsCount, setRepostsCount] = useState(post.repostsCount || 0);
  const [isBookmarked, setIsBookmarked] = useState(post.isBookmarked || false);
  const [showMenu, setShowMenu] = useState(false);
  const [showToast, setShowToast] = useState<string | null>(null);

  const isAuthor = currentUser?.id === post.authorId;

  // Format relative time
  const formatTimeAgo = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffMins < 1) return 'just now';
      if (diffMins < 60) return `${diffMins}m`;
      if (diffHours < 24) return `${diffHours}h`;
      if (diffDays < 7) return `${diffDays}d`;
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return '2h';
    }
  };

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) return;
    const nextState = !isLiked;
    setIsLiked(nextState);
    setLikesCount(prev => Math.max(0, prev + (nextState ? 1 : -1)));
    try {
      const res = await dataService.toggleLikePost(post.id, currentUser.id);
      setIsLiked(res.isLiked);
      setLikesCount(res.likesCount);
    } catch (err) {
      console.error('Like toggle error', err);
    }
  };

  const handleRepost = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) return;
    const nextState = !isReposted;
    setIsReposted(nextState);
    setRepostsCount(prev => Math.max(0, prev + (nextState ? 1 : -1)));
    try {
      const res = await dataService.toggleRepost(post.id, currentUser.id);
      setIsReposted(res.isReposted);
      setRepostsCount(res.repostsCount);
    } catch (err) {
      console.error('Repost toggle error', err);
    }
  };

  const handleBookmark = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextState = !isBookmarked;
    setIsBookmarked(nextState);
    await dataService.toggleBookmark(post.id);
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser || !isAuthor) return;
    setShowMenu(false);
    await dataService.deletePost(post.id, currentUser.id);
    if (onDelete) onDelete(post.id);
  };

  const handleCopyLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    navigator.clipboard.writeText(window.location.origin + `/post/${post.id}`);
    setShowToast('Link copied to clipboard');
    setTimeout(() => setShowToast(null), 2500);
  };

  const formatContentWithHashtags = (text: string) => {
    const words = text.split(/(\s+)/);
    return words.map((word, idx) => {
      if (word.startsWith('#') || word.startsWith('@')) {
        return (
          <span 
            key={idx} 
            className="text-[#1D9BF0] hover:underline cursor-pointer font-medium"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            {word}
          </span>
        );
      }
      return word;
    });
  };

  return (
    <article 
      onClick={() => onPostClick && onPostClick(post)}
      className="p-4 border-b border-[#2F3336] hover:bg-[#080808] transition-colors cursor-pointer relative group/card"
    >
      {/* Optional Toast feedback */}
      {showToast && (
        <div className="absolute top-2 right-4 bg-[#1D9BF0] text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg z-30 animate-in fade-in duration-150">
          {showToast}
        </div>
      )}

      <div className="flex gap-3">
        {/* Author Avatar */}
        <div 
          onClick={(e) => {
            e.stopPropagation();
            if (onUserClick) onUserClick(post.author);
          }}
          className="relative group shrink-0"
        >
          <img
            src={post.author.avatarUrl}
            alt={post.author.displayName}
            className="w-10 h-10 rounded-full object-cover border border-[#2F3336] group-hover:border-[#1D9BF0] transition-colors"
          />
        </div>

        {/* Post Main Content */}
        <div className="flex-1 min-w-0">
          {/* Header Row: Author Name, @username, Timestamp, More Options */}
          <div className="flex items-center justify-between mb-1">
            <div 
              onClick={(e) => {
                e.stopPropagation();
                if (onUserClick) onUserClick(post.author);
              }}
              className="flex items-center gap-1.5 truncate group/author"
            >
              <span className="font-bold text-[15px] text-white truncate group-hover/author:underline">
                {post.author.displayName}
              </span>
              {post.author.isVerified && (
                <CheckCircle2 className="w-4 h-4 text-[#1D9BF0] shrink-0" />
              )}
              <span className="text-sm text-[#71767B] truncate">
                @{post.author.username}
              </span>
              <span className="text-[#71767B] text-xs">·</span>
              <span className="text-sm text-[#71767B] shrink-0 hover:underline">
                {formatTimeAgo(post.createdAt)}
              </span>
            </div>

            {/* Post Menu Button */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className="p-1.5 rounded-full text-[#71767B] hover:text-[#1D9BF0] hover:bg-[#1D9BF0]/10 transition-colors"
                aria-label="More options"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {showMenu && (
                <div className="absolute right-0 top-8 w-48 bg-[#131313] border border-[#2F3336] rounded-2xl p-1.5 shadow-2xl z-40 animate-in fade-in duration-100">
                  <button
                    onClick={handleCopyLink}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#e5e2e1] hover:text-white hover:bg-[#201f1f] rounded-xl transition-colors"
                  >
                    <Link2 className="w-4 h-4 text-[#1D9BF0]" />
                    <span>Copy link to post</span>
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowMenu(false);
                      setShowToast(`Post ID: ${post.id.slice(0, 8)}...`);
                      setTimeout(() => setShowToast(null), 2000);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#e5e2e1] hover:text-white hover:bg-[#201f1f] rounded-xl transition-colors"
                  >
                    <Code2 className="w-4 h-4 text-[#89919d]" />
                    <span>View Supabase Record</span>
                  </button>

                  {isAuthor && (
                    <button
                      onClick={handleDelete}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete post</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Text Content */}
          <div className="text-[15px] text-[#e5e2e1] leading-relaxed whitespace-pre-line break-words mb-3">
            {formatContentWithHashtags(post.content)}
          </div>

          {/* Media Attachment if present */}
          {post.mediaUrl && (
            <div className="mb-3 rounded-2xl overflow-hidden border border-[#2F3336] bg-[#121212] max-h-96">
              <img
                src={post.mediaUrl}
                alt={post.mediaAlt || "Attached media"}
                className="w-full h-full object-cover hover:scale-[1.01] transition-transform duration-300"
                loading="lazy"
              />
            </div>
          )}

          {/* Action Row */}
          <div className="flex items-center justify-between text-[#71767B] max-w-md pt-1">
            {/* Reply */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onPostClick) onPostClick(post);
              }}
              className="flex items-center gap-1.5 hover:text-[#1D9BF0] group/action transition-colors text-xs"
            >
              <div className="p-2 rounded-full group-hover/action:bg-[#1D9BF0]/10 transition-colors">
                <MessageCircle className="w-4 h-4" />
              </div>
              <span className="tabular-nums">{post.repliesCount || 0}</span>
            </button>

            {/* Repost */}
            <button
              onClick={handleRepost}
              className={`flex items-center gap-1.5 hover:text-[#00BA7C] group/action transition-colors text-xs ${
                isReposted ? 'text-[#00BA7C]' : ''
              }`}
            >
              <div className="p-2 rounded-full group-hover/action:bg-[#00BA7C]/10 transition-colors">
                <Repeat2 className="w-4 h-4" />
              </div>
              <span className="tabular-nums">{repostsCount}</span>
            </button>

            {/* Like */}
            <button
              onClick={handleLike}
              className={`flex items-center gap-1.5 hover:text-[#F91880] group/action transition-colors text-xs ${
                isLiked ? 'text-[#F91880]' : ''
              }`}
            >
              <div className="p-2 rounded-full group-hover/action:bg-[#F91880]/10 transition-colors">
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#F91880]' : ''}`} />
              </div>
              <span className="tabular-nums">{likesCount}</span>
            </button>

            {/* Views metric */}
            <div className="hidden sm:flex items-center gap-1 text-xs hover:text-[#1D9BF0] transition-colors">
              <div className="p-2 rounded-full">
                <BarChart2 className="w-4 h-4" />
              </div>
              <span className="tabular-nums">{(post.viewsCount || 1200).toLocaleString()}</span>
            </div>

            {/* Bookmark & Share */}
            <div className="flex items-center gap-0.5">
              <button
                onClick={handleBookmark}
                className={`p-2 rounded-full hover:text-[#1D9BF0] hover:bg-[#1D9BF0]/10 transition-colors ${
                  isBookmarked ? 'text-[#1D9BF0]' : ''
                }`}
                title="Bookmark"
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-[#1D9BF0]' : ''}`} />
              </button>

              <button
                onClick={handleCopyLink}
                className="p-2 rounded-full hover:text-[#1D9BF0] hover:bg-[#1D9BF0]/10 transition-colors"
                title="Share"
              >
                <Share className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
