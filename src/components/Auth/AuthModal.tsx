import React, { useState } from 'react';
import { X, Layers, Mail, Lock, User, AtSign, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
}) => {
  const { login, register, availableProfiles, switchUser } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (mode === 'login') {
      const res = await login(email, password);
      setLoading(false);
      if (res.success) {
        onClose();
      } else {
        setError(res.error || 'Invalid credentials');
      }
    } else {
      if (!name.trim() || !username.trim() || !email.trim() || !password) {
        setError('Please fill in all fields.');
        setLoading(false);
        return;
      }
      const res = await register({ name, username, email, pass: password });
      setLoading(false);
      if (res.success) {
        onClose();
      } else {
        setError(res.error || 'Registration failed');
      }
    }
  };

  const handleDemoSwitch = async (profileId: string) => {
    await switchUser(profileId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-black border border-[#2F3336] w-full max-w-md rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1D9BF0] to-[#0a66a7] flex items-center justify-center shadow-lg shadow-[#1D9BF0]/20">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#1c1b1b] text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <h2 className="text-2xl font-extrabold text-white tracking-tight mb-1">
          {mode === 'login' ? 'Sign in to Onyx' : 'Join Onyx today'}
        </h2>
        <p className="text-xs text-[#89919d] mb-6">
          {mode === 'login'
            ? 'Access your network, messages, and bookmarks.'
            : 'Create your identity on the premium text network.'}
        </p>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <>
              <div>
                <label className="text-xs font-semibold text-[#89919d] block mb-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-[#71767B]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Mercer"
                    className="w-full bg-[#131313] border border-[#2F3336] rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#71767B] focus:outline-none focus:border-[#1D9BF0]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#89919d] block mb-1">Username</label>
                <div className="relative">
                  <AtSign className="absolute left-3.5 top-3 w-4 h-4 text-[#71767B]" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="alexmercer"
                    className="w-full bg-[#131313] border border-[#2F3336] rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#71767B] focus:outline-none focus:border-[#1D9BF0]"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="text-xs font-semibold text-[#89919d] block mb-1">Email address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-[#71767B]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-[#131313] border border-[#2F3336] rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#71767B] focus:outline-none focus:border-[#1D9BF0]"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#89919d] block mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-[#71767B]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#131313] border border-[#2F3336] rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#71767B] focus:outline-none focus:border-[#1D9BF0]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-[#1D9BF0] hover:bg-[#1a8cd8] disabled:opacity-50 text-white font-bold py-3 rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#1D9BF0]/30"
          >
            <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Switch Mode Toggle */}
        <div className="mt-4 text-center">
          <button
            onClick={() => {
              setError(null);
              setMode(mode === 'login' ? 'register' : 'login');
            }}
            className="text-xs text-[#89919d] hover:text-[#1D9BF0] transition-colors cursor-pointer"
          >
            {mode === 'login'
              ? "Don't have an account? Sign up"
              : 'Already have an account? Sign in'}
          </button>
        </div>

        {/* 1-Click Demo Profiles Section */}
        <div className="mt-6 pt-4 border-t border-[#2F3336]/60">
          <span className="text-[11px] font-bold text-[#71767B] uppercase tracking-wider block mb-2">
            Or quick demo sign in
          </span>
          <div className="grid grid-cols-2 gap-2">
            {availableProfiles.slice(0, 4).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleDemoSwitch(p.id)}
                className="flex items-center gap-2 p-2 rounded-xl bg-[#131313] border border-[#2F3336] hover:border-[#1D9BF0] text-left transition-colors cursor-pointer"
              >
                <img src={p.avatarUrl} alt={p.displayName} className="w-6 h-6 rounded-full object-cover" />
                <span className="text-xs font-semibold text-[#bfc7d3] truncate">{p.displayName}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
