import React, { useState, useEffect } from 'react';
import { ShieldCheckIcon, ClockIcon, EyeIcon, EyeOffIcon } from './Icons';
import { deriveKey, createHash } from '../utils';

interface VaultLockProps {
  onUnlock: (key: CryptoKey) => void;
}

export const VaultLock: React.FC<VaultLockProps> = ({ onUnlock }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const hash = localStorage.getItem('focusflow_vault_hash');
    setIsInitializing(!hash);
  }, []);

  const handleAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setError(null);
    if (isInitializing && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      if (isInitializing) {
        const hash = await createHash(password);
        localStorage.setItem('focusflow_vault_hash', hash);
        const key = await deriveKey(password);
        onUnlock(key);
      } else {
        const storedHash = localStorage.getItem('focusflow_vault_hash');
        const currentHash = await createHash(password);
        if (currentHash === storedHash) {
          const key = await deriveKey(password);
          onUnlock(key);
        } else {
          setError("Access Denied. Incorrect Master Password.");
        }
      }
    } catch (err) {
      setError("Encryption error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-mesh overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/10 dark:bg-indigo-500/20 rounded-full blur-[120px] -z-10 animate-pulse-slow"></div>
      
      <div className="max-w-md w-full glass p-8 sm:p-12 text-center rounded-[2.5rem] animate-in zoom-in-95 fade-in duration-500 relative">
        <div className="flex justify-center mb-8 relative">
          <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 animate-pulse"></div>
          <div className="w-24 h-24 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-[2rem] flex items-center justify-center text-white shadow-2xl relative">
            <ShieldCheckIcon className="w-12 h-12" />
          </div>
        </div>

        <h2 className="text-4xl font-black text-slate-900 dark:text-slate-100 mb-2 tracking-tighter">
          {isInitializing ? "Setup Vault" : "Encrypted Vault"}
        </h2>
        <p className="text-slate-600 dark:text-slate-400 text-sm font-semibold mb-10 leading-relaxed px-4">
          {isInitializing 
            ? "Choose a strong master password to encrypt your productivity data locally." 
            : "Your session is secured. Please enter your credentials to continue."}
        </p>

        <form onSubmit={handleAction} className="space-y-4">
          <div className="relative group">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isInitializing ? "Master Password" : "Vault Key"}
              className="w-full px-6 py-4 pr-14 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:ring-4 focus:ring-indigo-500/20 outline-none text-center text-xl font-bold tracking-widest placeholder:tracking-normal placeholder:font-bold transition-all"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-500 transition-colors"
            >
              {showPassword ? <EyeOffIcon className="w-6 h-6" /> : <EyeIcon className="w-6 h-6" />}
            </button>
          </div>

          {isInitializing && (
            <div className="animate-in slide-in-from-top-2 fade-in duration-500">
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Vault Key"
                className="w-full px-6 py-4 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:ring-4 focus:ring-indigo-500/20 outline-none text-center text-xl font-bold tracking-widest transition-all"
              />
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 text-red-600 dark:text-red-500 text-xs font-black py-2 rounded-lg animate-bounce">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-16 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black text-lg rounded-2xl shadow-[0_10px_30px_rgba(79,70,229,0.3)] transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
          >
            {loading ? (
               <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <ShieldCheckIcon className="w-6 h-6" />
                {isInitializing ? "Initialize Vault" : "Unlock Dashboard"}
              </>
            )}
          </button>
        </form>

        <div className="mt-12 flex items-center justify-center gap-2 text-slate-500 dark:text-slate-600">
          <ClockIcon className="w-4 h-4" />
          <span className="text-[10px] uppercase font-black tracking-[0.2em]">Zero-Knowledge Protection</span>
        </div>
      </div>
    </div>
  );
};