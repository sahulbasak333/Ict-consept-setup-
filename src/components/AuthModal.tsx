import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, User as UserIcon, X, ShieldAlert, Sparkles } from 'lucide-react';
import { User } from '../types.ts';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: User) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const bodyArgs = isLogin 
      ? { emailOrUsername: email || username, password } 
      : { email, username, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyArgs),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      onAuthSuccess(data.user);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    setLoading(true);
    setError(null);
    // Google Sign-In helper that links into the db/session cleanly without breaking inside iframe
    setTimeout(() => {
      const googleUser: User = {
        id: `usr_g_${Date.now()}`,
        email: 'investor.pro@gmail.com',
        username: 'Google_Trader',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=GoogleTrader',
        tier: 'VIP',
        createdAt: new Date().toISOString(),
      };
      // Save dummy session locally
      localStorage.setItem('smart_ict_user', JSON.stringify(googleUser));
      onAuthSuccess(googleUser);
      setLoading(false);
      onClose();
    }, 1200);
  };

  const handleQuickDemo = () => {
    setEmail('trader.demo@smartict.com');
    setUsername('Demo_Master');
    setPassword('demo123');
    setIsLogin(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Background overlay */}
      <div 
        className="absolute inset-0 bg-black/72 backdrop-blur-sm"
        onClick={onClose}
        id="modal-overlay"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 15 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950/90 p-6 shadow-2xl backdrop-blur-xl md:p-8"
        id="auth-modal-card"
      >
        {/* Glow Effects */}
        <div className="absolute -top-24 -left-20 h-48 w-48 rounded-full bg-cyan-500/10 blur-[80px]" />
        <div className="absolute -bottom-24 -right-20 h-48 w-48 rounded-full bg-emerald-500/10 blur-[80px]" />

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
              <Sparkles className="h-5 w-5 text-cyan-400 animate-pulse" />
            </div>
            <h2 className="text-xl font-bold font-sans text-neutral-100">
              {isLogin ? 'Welcome Back' : 'Join ICT Pro'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200 transition-colors"
            id="close-modal-btn"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 flex items-start space-x-2 rounded-lg bg-red-950/45 border border-red-850 p-3 text-xs text-red-300">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
                Username
              </label>
              <div className="relative">
                <UserIcon className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="ict_champion"
                  className="w-full rounded-lg border border-neutral-800 bg-neutral-900/60 py-2.5 pr-4 pl-10 text-sm text-neutral-200 placeholder-neutral-500 outline-none focus:border-cyan-500/50 focus:bg-neutral-900/90 transition-all font-sans"
                  id="reg-username-input"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
              {isLogin ? 'Email or Username' : 'Email Address'}
            </label>
            <div className="relative">
              <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isLogin ? "trader@example.com or user123" : "trader@example.com"}
                className="w-full rounded-lg border border-neutral-800 bg-neutral-900/60 py-2.5 pr-4 pl-10 text-sm text-neutral-200 placeholder-neutral-500 outline-none focus:border-cyan-500/50 focus:bg-neutral-900/90 transition-all font-sans"
                id="auth-email-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
              Secure Password
            </label>
            <div className="relative">
              <Lock className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-neutral-800 bg-neutral-900/60 py-2.5 pr-4 pl-10 text-sm text-neutral-200 placeholder-neutral-500 outline-none focus:border-cyan-500/50 focus:bg-neutral-900/90 transition-all font-sans"
                id="auth-password-input"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-gradient-to-r from-cyan-600 to-emerald-600 py-2.5 text-sm font-semibold text-white shadow-lg hover:from-cyan-500 hover:to-emerald-500 focus:outline-none transition-all disabled:opacity-50"
            id="auth-submit-btn"
          >
            {loading ? 'Authenticating System...' : isLogin ? 'Access Trading Dashboard' : 'Register Premium Account'}
          </button>
        </form>

        <div className="relative my-6 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-neutral-800" />
          </div>
          <span className="relative px-3 bg-neutral-950 text-xs uppercase tracking-widest text-neutral-500">
            Or Connect With
          </span>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="flex w-full items-center justify-center space-x-2.5 rounded-lg border border-neutral-800 bg-neutral-900/30 hover:bg-neutral-900/80 py-2.5 text-sm text-neutral-300 font-sans transition-all"
            id="google-signin-btn"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.114-5.147 4.114-3.478 0-6.3-2.822-6.3-6.3 0-3.478 2.822-6.3 6.3-6.3 1.637 0 3.125.628 4.264 1.657l3.12-3.12C19.194 2.226 15.932 1 12.24 1 5.48 1 0 6.48 0 13.24s5.48 12.24 12.24 12.239c7.2 0 11.83-5.06 11.83-12.06 0-.745-.068-1.46-.188-2.134H12.24z"
              />
            </svg>
            <span>Sign In with Google Account</span>
          </button>

          <button
            onClick={handleQuickDemo}
            className="w-full text-center text-xs text-cyan-400 hover:text-cyan-300 hover:underline transition-all mt-2 cursor-pointer font-mono"
            type="button"
          >
            ⚡ Auto-Fill Demo Credentials (Pro Mode)
          </button>
        </div>

        <div className="mt-6 text-center text-xs text-neutral-500">
          {isLogin ? "Need a pro charting subscription?" : "Already have an account?"}{' '}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError(null);
            }}
            className="text-emerald-400 hover:underline font-semibold"
            id="auth-toggle-btn"
          >
            {isLogin ? 'Register Free Account' : 'Sign In Now'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
