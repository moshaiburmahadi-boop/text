import React, { useState, useEffect } from 'react';
import { 
  X, 
  ArrowLeft, 
  MessageCircle, 
  Repeat2, 
  Heart, 
  Share, 
  Bookmark, 
  CheckCircle2, 
  Send 
} from 'lucide-react';
import { Post, Comment, Profile } from '../../types';
import { dataService, subscribeToDataChanges } from '../../lib/dataService';
import { useAuth } from '../../context/AuthContext';

interface PostDetailModalProps {
  post: Post | null;
  onClose: () => void;
  onUserClick?: (profile: Profile) => void;
}

export const PostDetailModal: React.FC<PostDetailModalProps> = ({
  post,
  onClose,
  onUserClick,
}) => {
  const { currentUser } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [replyText, setReplyText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLiked, setIsLiked] = useState(post?.isLiked || false);
  const [likesCount, setLikesCount] = useState(post?.likesCount || 0);

  useEffect(() => {
    if (!post) return;
    setIsLiked(post.isLiked || false);
    setLikesCount(post.likesCount || 0);

    const loadComments = async () => {
      const list = await dataService.getComments(post.id);
      setComments(list);
    };

    loadComments();
    const unsub = subscribeToDataChanges(() => {
      loadComments();
    });
    return () => unsub();
  }, [post?.id]);

  if (!post) return null;

  const handleLike = async () => {
    if (!currentUser) return;
    const next = !isLiked;
    setIsLiked(next);
    setLikesCount(prev => Math.max(0, prev + (next ? 1 : -1)));
    const res = await dataService.toggleLikePost(post.id, currentUser.id);
    setIsLiked(res.isLiked);
    setLikesCount(res.likesCount);
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !currentUser || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await dataService.addComment(post.id, currentUser, replyText);
      setReplyText('');
    } catch (err) {
      console.error('Failed to reply', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDateFull = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + ' · ' +
             date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-0 md:p-4 overflow-y-auto">
      <div className="bg-black border border-[#2F3336] w-full max-w-2xl min-h-screen md:min-h-0 md:max-h-[90vh] md:rounded-3xl flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95 duration-150">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 glass-nav border-b border-[#2F3336] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-[#1c1b1b] text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5 md:hidden" />
              <X className="w-5 h-5 hidden md:block" />
            </button>
            <h2 className="font-bold text-lg text-white">Post Thread</h2>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Post Author Info */}
          <div className="flex items-center gap-3">
            <img
              src={post.author.avatarUrl}
              alt={post.author.displayName}
              onClick={() => onUserClick && onUserClick(post.author)}
              className="w-12 h-12 rounded-full object-cover border border-[#2F3336] cursor-pointer hover:border-[#1D9BF0]"
            />
            <div 
              onClick={() => onUserClick && onUserClick(post.author)}
              className="cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-base text-white hover:underline">
                  {post.author.displayName}
                </span>
                {post.author.isVerified && (
                  <CheckCircle2 className="w-4 h-4 text-[#1D9BF0]" />
                )}
              </div>
              <span className="text-sm text-[#71767B]">@{post.author.username}</span>
            </div>
          </div>

          {/* Post Content */}
          <p className="text-lg text-[#e5e2e1] leading-relaxed whitespace-pre-line break-words">
            {post.content}
          </p>

          {/* Media */}
          {post.mediaUrl && (
            <div className="rounded-2xl overflow-hidden border border-[#2F3336]">
              <img src={post.mediaUrl} alt="Post Attachment" className="w-full object-cover" />
            </div>
          )}

          {/* Timestamp & Views */}
          <div className="py-3 border-y border-[#2F3336] text-xs text-[#71767B] flex items-center justify-between">
            <span>{formatDateFull(post.createdAt)}</span>
            <span><strong className="text-white">{(post.viewsCount || 1400).toLocaleString()}</strong> Views</span>
          </div>

          {/* Interactive Counters */}
          <div className="py-2 border-b border-[#2F3336] text-xs text-[#71767B] flex gap-6">
            <span><strong className="text-white">{post.repostsCount || 0}</strong> Reposts</span>
            <span><strong className="text-white">{likesCount}</strong> Likes</span>
            <span><strong className="text-white">{comments.length}</strong> Replies</span>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-around py-1 text-[#71767B]">
            <button className="p-2 hover:text-[#1D9BF0] transition-colors"><MessageCircle className="w-5 h-5" /></button>
            <button className="p-2 hover:text-[#00BA7C] transition-colors"><Repeat2 className="w-5 h-5" /></button>
            <button onClick={handleLike} className={`p-2 transition-colors ${isLiked ? 'text-[#F91880]' : 'hover:text-[#F91880]'}`}>
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-[#F91880]' : ''}`} />
            </button>
            <button className="p-2 hover:text-[#1D9BF0] transition-colors"><Bookmark className="w-5 h-5" /></button>
            <button className="p-2 hover:text-[#1D9BF0] transition-colors"><Share className="w-5 h-5" /></button>
          </div>

          {/* Reply Input Form */}
          <form onSubmit={handleSendReply} className="flex gap-3 py-3 border-t border-[#2F3336]">
            <img
              src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
              alt="You"
              className="w-10 h-10 rounded-full object-cover border border-[#2F3336] shrink-0"
            />
            <div className="flex-1 flex gap-2">
              <input
                type="text"
                placeholder="Post your reply..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="flex-1 bg-[#131313] border border-[#2F3336] rounded-full px-4 py-2 text-sm text-white placeholder-[#71767B] focus:outline-none focus:border-[#1D9BF0]"
              />
              <button
                type="submit"
                disabled={!replyText.trim() || isSubmitting}
                className="bg-[#1D9BF0] hover:bg-[#1a8cd8] disabled:opacity-50 text-white font-bold text-xs px-4 py-2 rounded-full transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>Reply</span>
                <Send className="w-3 h-3" />
              </button>
            </div>
          </form>

          {/* Replies / Comments List */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold text-[#89919d] uppercase tracking-wider">Discussion</h3>
            {comments.length === 0 ? (
              <p className="text-xs text-[#71767B] italic text-center py-4">No replies yet. Be the first to start the conversation!</p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="p-3 rounded-2xl bg-[#0d0e10] border border-[#2F3336]/60 flex gap-3">
                  <img
                    src={comment.author.avatarUrl}
                    alt={comment.author.displayName}
                    onClick={() => onUserClick && onUserClick(comment.author)}
                    className="w-9 h-9 rounded-full object-cover border border-[#2F3336] shrink-0 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-white">{comment.author.displayName}</span>
                      {comment.author.isVerified && <CheckCircle2 className="w-3 h-3 text-[#1D9BF0]" />}
                      <span className="text-[11px] text-[#71767B]">@{comment.author.username}</span>
                    </div>
                    <p className="text-sm text-[#e5e2e1] mt-1 leading-relaxed">{comment.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
