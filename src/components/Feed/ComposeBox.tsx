import React, { useState } from 'react';
import { Image, Smile, Sparkles, X, Globe } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { dataService } from '../../lib/dataService';

interface ComposeBoxProps {
  onPostCreated?: () => void;
  placeholder?: string;
  isCompact?: boolean;
}

const SAMPLE_MEDIA_OPTIONS = [
  { label: 'Spatial UI 3D Void', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Minimalist Architecture', url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Cyber Interface Dashboard', url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Geometric Dark Mode Render', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80' },
];

export const ComposeBox: React.FC<ComposeBoxProps> = ({ 
  onPostCreated, 
  placeholder = "What is happening?!",
  isCompact = false 
}) => {
  const { currentUser } = useAuth();
  const [content, setContent] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const maxChars = 280;
  const charsLeft = maxChars - content.length;
  const progress = Math.min(100, (content.length / maxChars) * 100);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!content.trim() && !mediaUrl) || isSubmitting || !currentUser) return;

    setIsSubmitting(true);
    try {
      await dataService.createPost(currentUser, content, mediaUrl || undefined);
      setContent('');
      setMediaUrl('');
      setShowMediaPicker(false);
      if (onPostCreated) onPostCreated();
    } catch (err) {
      console.error('Failed to post', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`p-4 border-b border-[#2F3336] bg-black ${isCompact ? '' : 'border-t md:border-t-0'}`}>
      <div className="flex gap-3">
        <img
          src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
          alt={currentUser?.displayName || 'User'}
          className="w-10 h-10 rounded-full object-cover border border-[#2F3336] shrink-0"
        />

        <div className="flex-1 flex flex-col min-w-0">
          {/* Audience Pill */}
          <button className="flex items-center gap-1 text-xs font-semibold text-[#1D9BF0] border border-[#1D9BF0]/30 rounded-full px-2.5 py-0.5 w-fit mb-2 hover:bg-[#1D9BF0]/10 transition-colors">
            <Globe className="w-3 h-3" />
            <span>Everyone can reply</span>
          </button>

          {/* Text input area */}
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={placeholder}
            maxLength={maxChars}
            rows={isCompact ? 2 : 3}
            className="w-full bg-transparent text-[#e5e2e1] text-base placeholder-[#71767B] focus:outline-none resize-none leading-relaxed"
          />

          {/* Media Preview if attached */}
          {mediaUrl && (
            <div className="relative my-2 rounded-2xl overflow-hidden border border-[#2F3336] group max-h-72">
              <img src={mediaUrl} alt="Attached preview" className="w-full object-cover" />
              <button
                type="button"
                onClick={() => setMediaUrl('')}
                className="absolute top-2 right-2 p-1.5 bg-black/75 hover:bg-black text-white rounded-full transition-all cursor-pointer shadow-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Media Preset Selector Dropdown */}
          {showMediaPicker && (
            <div className="my-2 p-3 bg-[#131313] border border-[#2F3336] rounded-2xl animate-in fade-in duration-150">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Image className="w-3.5 h-3.5 text-[#1D9BF0]" />
                  Attach Visual Asset
                </span>
                <button 
                  onClick={() => setShowMediaPicker(false)}
                  className="text-xs text-[#71767B] hover:text-white"
                >
                  Close
                </button>
              </div>

              {/* URL Input */}
              <div className="flex gap-2 mb-3">
                <input
                  type="url"
                  placeholder="Paste direct image URL..."
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  className="flex-1 bg-[#1c1b1b] border border-[#2F3336] rounded-xl px-3 py-1.5 text-xs text-white placeholder-[#71767B] focus:outline-none focus:border-[#1D9BF0]"
                />
              </div>

              {/* Curated Presets */}
              <div className="grid grid-cols-2 gap-2">
                {SAMPLE_MEDIA_OPTIONS.map((opt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setMediaUrl(opt.url);
                      setShowMediaPicker(false);
                    }}
                    className="flex items-center gap-2 p-1.5 rounded-lg bg-[#1c1b1b] hover:bg-[#252424] border border-[#2F3336] text-left transition-colors"
                  >
                    <img src={opt.url} alt={opt.label} className="w-8 h-8 rounded object-cover" />
                    <span className="text-[11px] text-[#bfc7d3] truncate">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Toolbar */}
          <div className="flex items-center justify-between pt-3 border-t border-[#2F3336]/60 mt-2">
            <div className="flex items-center gap-1 text-[#1D9BF0]">
              <button
                type="button"
                onClick={() => setShowMediaPicker(!showMediaPicker)}
                className="p-2 rounded-full hover:bg-[#1D9BF0]/10 transition-colors cursor-pointer"
                title="Add Image"
              >
                <Image className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => setContent(prev => prev + ' ✨ ')}
                className="p-2 rounded-full hover:bg-[#1D9BF0]/10 transition-colors cursor-pointer"
                title="Add Sparkle"
              >
                <Sparkles className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => setContent(prev => prev + ' 🚀 ')}
                className="p-2 rounded-full hover:bg-[#1D9BF0]/10 transition-colors cursor-pointer"
                title="Add Emoji"
              >
                <Smile className="w-5 h-5" />
              </button>
            </div>

            {/* Right: Character Count Ring + Post Button */}
            <div className="flex items-center gap-3">
              {content.length > 0 && (
                <div className="flex items-center gap-2">
                  {/* Progress Ring */}
                  <div className="relative w-5 h-5 flex items-center justify-center">
                    <svg className="w-5 h-5 transform -rotate-90">
                      <circle
                        cx="10"
                        cy="10"
                        r="8"
                        stroke="#2F3336"
                        strokeWidth="2"
                        fill="transparent"
                      />
                      <circle
                        cx="10"
                        cy="10"
                        r="8"
                        stroke={charsLeft < 20 ? '#f91880' : '#1D9BF0'}
                        strokeWidth="2"
                        strokeDasharray={50.26}
                        strokeDashoffset={50.26 - (50.26 * progress) / 100}
                        strokeLinecap="round"
                        fill="transparent"
                        className="transition-all duration-150"
                      />
                    </svg>
                  </div>
                  {charsLeft <= 20 && (
                    <span className={`text-[11px] font-mono ${charsLeft < 0 ? 'text-rose-500 font-bold' : 'text-[#71767B]'}`}>
                      {charsLeft}
                    </span>
                  )}
                </div>
              )}

              <button
                onClick={() => handleSubmit()}
                disabled={(!content.trim() && !mediaUrl) || isSubmitting}
                className="bg-[#1D9BF0] hover:bg-[#1a8cd8] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm px-4 py-1.5 rounded-full transition-all duration-150 active:scale-95 cursor-pointer shadow-sm shadow-[#1D9BF0]/25"
              >
                {isSubmitting ? 'Posting...' : 'Post'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
