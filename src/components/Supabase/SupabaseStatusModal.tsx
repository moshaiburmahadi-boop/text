import React, { useState } from 'react';
import { 
  X, 
  Database, 
  ShieldCheck, 
  Copy, 
  Check, 
  Layers, 
  RefreshCw, 
  ExternalLink,
  TableProperties
} from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';
import { dataService } from '../../lib/dataService';

interface SupabaseStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TABLES = [
  { name: 'profiles', rls: 'Public read, Owner update', purpose: 'User identity, bio, avatar, counters' },
  { name: 'posts', rls: 'Public read, Auth insert, Owner delete', purpose: 'Micro-posts (280 chars), media attachments' },
  { name: 'comments', rls: 'Public read, Auth insert', purpose: 'Thread replies & discussions' },
  { name: 'likes', rls: 'Public read, Unique(user_id, post_id)', purpose: 'Post engagement metrics' },
  { name: 'reposts', rls: 'Public read, Unique(user_id, post_id)', purpose: 'Feed amplification' },
  { name: 'follows', rls: 'Public read, Unique(follower, following)', purpose: 'Social graph connections' },
  { name: 'conversations', rls: 'Member only via RLS', purpose: 'Direct & group messaging' },
  { name: 'messages', rls: 'Member only via RLS', purpose: 'Real-time encrypted text & media' },
  { name: 'notifications', rls: 'Recipient only via RLS', purpose: 'Likes, follows, replies, system alerts' },
];

export const SupabaseStatusModal: React.FC<SupabaseStatusModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'architecture' | 'schema'>('architecture');
  const [resetting, setResetting] = useState(false);

  if (!isOpen) return null;

  const sqlSchemaSnippet = `-- Run this in your Supabase SQL Editor:
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  bio TEXT DEFAULT '',
  avatar_url TEXT DEFAULT 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
  banner_url TEXT DEFAULT 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
  is_verified BOOLEAN DEFAULT FALSE,
  following_count INT DEFAULT 0,
  followers_count INT DEFAULT 0,
  posts_count INT DEFAULT 0,
  is_online BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(content) > 0 AND char_length(content) <= 280),
  media_url TEXT,
  media_alt TEXT,
  likes_count INT DEFAULT 0,
  replies_count INT DEFAULT 0,
  reposts_count INT DEFAULT 0,
  views_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Full schema with RLS policies located in /supabase/schema.sql`;

  const handleCopySQL = () => {
    navigator.clipboard.writeText(sqlSchemaSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetData = () => {
    setResetting(true);
    dataService.resetLocalDatabase();
    setTimeout(() => {
      setResetting(false);
      onClose();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-black border border-[#2F3336] w-full max-w-2xl rounded-3xl flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95 duration-150 max-h-[90vh]">
        {/* Header */}
        <div className="glass-nav border-b border-[#2F3336] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#1D9BF0]/15 flex items-center justify-center border border-[#1D9BF0]/30">
              <Database className="w-5 h-5 text-[#1D9BF0]" />
            </div>
            <div>
              <h2 className="font-extrabold text-base text-white">Supabase Architecture</h2>
              <p className="text-xs text-[#71767B]">PostgreSQL · Row Level Security · Realtime</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#1c1b1b] text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-[#2F3336] px-5 bg-[#0a0a0a]">
          <button
            onClick={() => setActiveTab('architecture')}
            className={`py-3 px-4 text-xs font-bold transition-colors relative cursor-pointer ${
              activeTab === 'architecture' ? 'text-white' : 'text-[#71767B] hover:text-white'
            }`}
          >
            Database & Status
            {activeTab === 'architecture' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1D9BF0]" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('schema')}
            className={`py-3 px-4 text-xs font-bold transition-colors relative cursor-pointer ${
              activeTab === 'schema' ? 'text-white' : 'text-[#71767B] hover:text-white'
            }`}
          >
            SQL Migration Schema
            {activeTab === 'schema' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1D9BF0]" />
            )}
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {activeTab === 'architecture' ? (
            <>
              {/* Connection Status Card */}
              <div className="p-4 rounded-2xl bg-[#101114] border border-[#2F3336] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${isSupabaseConfigured ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                  <div>
                    <h4 className="text-sm font-bold text-white">
                      {isSupabaseConfigured ? 'Supabase Live Connected' : 'Local Storage Sync Mode'}
                    </h4>
                    <p className="text-xs text-[#89919d]">
                      {isSupabaseConfigured
                        ? 'Authenticated & connected via VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY'
                        : 'Simulating full PostgreSQL RLS and Realtime with reactive browser storage'}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-[#1c1b1b] border border-[#2F3336] text-[#bfc7d3]">
                  v2.0
                </span>
              </div>

              {/* Schema Table Grid */}
              <div>
                <h4 className="text-xs font-bold text-[#89919d] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <TableProperties className="w-3.5 h-3.5 text-[#1D9BF0]" />
                  PostgreSQL Data Tables & RLS Policies
                </h4>
                <div className="border border-[#2F3336] rounded-2xl overflow-hidden divide-y divide-[#2F3336]/60">
                  {TABLES.map((t) => (
                    <div key={t.name} className="p-3 bg-[#0d0e10] flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <span className="font-mono font-bold text-[#1D9BF0]">{t.name}</span>
                        <p className="text-[#89919d] text-[11px] truncate">{t.purpose}</p>
                      </div>
                      <span className="text-[10px] font-mono bg-[#16181c] px-2 py-0.5 rounded text-[#71767B] border border-[#2F3336] shrink-0">
                        {t.rls}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reset seed action */}
              <div className="pt-2 flex items-center justify-between border-t border-[#2F3336]/60">
                <span className="text-xs text-[#71767B]">Need to restore initial mock posts & users?</span>
                <button
                  onClick={handleResetData}
                  disabled={resetting}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#2F3336] hover:bg-[#1c1b1b] text-xs text-[#e5e2e1] font-semibold transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
                  <span>Reset Seed Data</span>
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#89919d]">Complete SQL migration ready for Supabase Studio</span>
                <button
                  onClick={handleCopySQL}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#1D9BF0] text-white text-xs font-bold hover:bg-[#1a8cd8] transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy SQL'}</span>
                </button>
              </div>
              <pre className="p-4 rounded-2xl bg-[#090a0c] border border-[#2F3336] text-[11px] font-mono text-[#bfc7d3] overflow-x-auto max-h-72 leading-relaxed">
                {sqlSchemaSnippet}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
