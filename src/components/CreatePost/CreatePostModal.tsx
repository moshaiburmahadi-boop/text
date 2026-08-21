import React, { useState } from 'react';
import { X, Image, Sparkles, Smile, Globe, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { dataService } from '../../lib/dataService';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPostCreated?: () => void;
}

const SAMPLE_MEDIA_OPTIONS = [
  { label: 'Spatial UI 3D Void', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Minimalist Architecture', url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Cyber Interface Dashboard', url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Geometric Dark Mode Render', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80' },
];

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isOpen,
  onClose,
  onPostCreated,
}) => {
  const { currentUser } = useAuth();
  const [content, setContent] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const maxChars = 280;
  const charsLeft = maxChars - content.length;
  const progress = Math.min(100, (content.length / maxChars) * 100);

  const handleSubmit = async () => {
    if ((!content.trim() && !mediaUrl) || isSubmitting || !currentUser) return;

    setIsSubmitting(true);
    try {
      await dataService.createPost(currentUser, content, mediaUrl || undefined);
      setContent('');
      setMediaUrl('');
      setShowMediaPicker(false);
      if (onPostCreated) onPostCreated();
      onClose();
    } catch (err) {
      console.error('Failed to create post', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-start md:items-center justify-center p-0 md:p-4 overflow-y-auto">
      <div className="bg-black border border-[#2F3336] w-full max-w-xl min-h-screen md:min-h-0 md:rounded-3xl flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="glass-nav border-b border-[#2F3336] px-4 py-3 flex items-center justify-between">
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#1c1b1b] text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <span className="font-bold text-sm text-white">Draft</span>
          <button
            onClick={handleSubmit}
            disabled={(!content.trim() && !mediaUrl) || isSubmitting}
            className="bg-[#1D9BF0] hover:bg-[#1a8cd8] disabled:opacity-50 text-white font-bold text-xs px-4 py-1.5 rounded-full transition-all cursor-pointer shadow-md shadow-[#1D9BF0]/25"
          >
            {isSubmitting ? 'Posting...' : 'Post'}
          </button>
        </div>

        {/* Composer Body */}
        <div className="p-4 flex gap-3 flex-1">
          <img
            src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
            alt="You"
            className="w-10 h-10 rounded-full object-cover border border-[#2F3336] shrink-0"
          />
          <div className="flex-1 flex flex-col min-w-0">
            <button className="flex items-center gap-1 text-xs font-semibold text-[#1D9BF0] border border-[#1D9BF0]/30 rounded-full px-2.5 py-0.5 w-fit mb-3">
              <Globe className="w-3 h-3" />
              <span>Everyone can reply</span>
            </button>

            <textarea
              autoFocus
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What is happening?!"
              maxLength={maxChars}
              rows={5}
              className="w-full bg-transparent text-[#e5e2e1] text-lg placeholder-[#71767B] focus:outline-none resize-none leading-relaxed"
            />

            {/* Media preview */}
            {mediaUrl && (
              <div className="relative my-2 rounded-2xl overflow-hidden border border-[#2F3336] group max-h-72">
                <img src={mediaUrl} alt="Preview" className="w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setMediaUrl('')}
                  className="absolute top-2 right-2 p-1.5 bg-black/80 hover:bg-black text-white rounded-full transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Media presets selector */}
            {showMediaPicker && (
              <div className="my-2 p-3 bg-[#131313] border border-[#2F3336] rounded-2xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-white">Select Asset or Enter URL</span>
                  <button onClick={() => setShowMediaPicker(false)} className="text-xs text-[#71767B]">Close</button>
                </div>
                <input
                  type="url"
                  placeholder="Paste image URL..."
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  className="w-full bg-[#1c1b1b] border border-[#2F3336] rounded-xl px-3 py-1.5 text-xs text-white placeholder-[#71767B] focus:outline-none mb-2"
                />
                <div className="grid grid-cols-2 gap-2">
                  {SAMPLE_MEDIA_OPTIONS.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setMediaUrl(opt.url);
                        setShowMediaPicker(false);
                      }}
                      className="flex items-center gap-2 p-1.5 rounded-lg bg-[#1c1b1b] hover:bg-[#252424] border border-[#2F3336] text-left text-xs text-[#bfc7d3]"
                    >
                      <img src={opt.url} alt={opt.label} className="w-8 h-8 rounded object-cover" />
                      <span className="truncate">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Toolbar */}
        <div className="glass-nav border-t border-[#2F3336] p-3 flex items-center justify-between">
          <div className="flex items-center gap-1 text-[#1D9BF0]">
            <button
              type="button"
              onClick={() => setShowMediaPicker(!showMediaPicker)}
              className="p-2 rounded-full hover:bg-[#1D9BF0]/10 transition-colors"
            >
              <Image className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setContent(c => c + ' ✨ ')}
              className="p-2 rounded-full hover:bg-[#1D9BF0]/10 transition-colors"
            >
              <Sparkles className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setContent(c => c + ' 🔥 ')}
              className="p-2 rounded-full hover:bg-[#1D9BF0]/10 transition-colors"
            >
              <Smile className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* Progress circle */}
            <div className="relative w-6 h-6 flex items-center justify-center">
              <svg className="w-6 h-6 transform -rotate-90">
                <circle cx="12" cy="12" r="9" stroke="#2F3336" strokeWidth="2.5" fill="transparent" />
                <circle
                  cx="12"
                  cy="12"
                  r="9"
                  stroke={charsLeft < 20 ? '#f91880' : '#1D9BF0'}
                  strokeWidth="2.5"
                  strokeDasharray={56.5}
                  strokeDashoffset={56.5 - (56.5 * progress) / 100}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
            </div>
            {charsLeft <= 20 && (
              <span className={`text-xs font-mono ${charsLeft < 0 ? 'text-rose-500 font-bold' : 'text-[#71767B]'}`}>
                {charsLeft}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
