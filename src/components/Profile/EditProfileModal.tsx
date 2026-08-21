import React, { useState } from 'react';
import { X, Camera, Image, Sparkles } from 'lucide-react';
import { Profile } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: Profile;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=400&q=80',
];

const PRESET_BANNERS = [
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80',
];

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
}) => {
  const { updateCurrentProfile } = useAuth();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  const [bannerUrl, setBannerUrl] = useState(profile.bannerUrl);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await updateCurrentProfile({
        displayName: displayName.trim(),
        bio: bio.trim(),
        avatarUrl,
        bannerUrl,
      });
      onClose();
    } catch (err) {
      console.error('Failed to update profile', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-0 md:p-4 overflow-y-auto">
      <div className="bg-black border border-[#2F3336] w-full max-w-lg min-h-screen md:min-h-0 md:rounded-3xl flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="glass-nav border-b border-[#2F3336] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={onClose} className="p-1.5 rounded-full hover:bg-[#1c1b1b] text-white">
              <X className="w-5 h-5" />
            </button>
            <h2 className="font-bold text-base text-white">Edit Profile</h2>
          </div>
          <button
            onClick={handleSave}
            disabled={!displayName.trim() || isSubmitting}
            className="bg-white hover:bg-[#e2e2e2] disabled:opacity-50 text-black font-bold text-xs px-4 py-1.5 rounded-full transition-all cursor-pointer"
          >
            {isSubmitting ? 'Saving...' : 'Save'}
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Banner Photo Selector */}
          <div className="relative h-32 rounded-2xl overflow-hidden border border-[#2F3336] group">
            <img src={bannerUrl} alt="Banner" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-2">
              {PRESET_BANNERS.map((b, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setBannerUrl(b)}
                  className={`w-6 h-6 rounded-full border-2 overflow-hidden ${bannerUrl === b ? 'border-[#1D9BF0]' : 'border-white/60'}`}
                >
                  <img src={b} alt={`Banner ${i}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Avatar Photo Selector */}
          <div className="flex items-center gap-4 px-2 -mt-10">
            <div className="relative w-20 h-20 rounded-full border-4 border-black overflow-hidden group shadow-xl">
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            </div>
            <div className="flex gap-2 pt-8">
              {PRESET_AVATARS.map((a, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setAvatarUrl(a)}
                  className={`w-8 h-8 rounded-full border-2 overflow-hidden ${avatarUrl === a ? 'border-[#1D9BF0]' : 'border-[#2F3336]'}`}
                >
                  <img src={a} alt={`Avatar ${i}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Name Field */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#89919d]">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full bg-[#131313] border border-[#2F3336] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#1D9BF0]"
              maxLength={50}
            />
          </div>

          {/* Bio Field */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#89919d]">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full bg-[#131313] border border-[#2F3336] rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#1D9BF0] resize-none"
              maxLength={160}
            />
          </div>
        </form>
      </div>
    </div>
  );
};
