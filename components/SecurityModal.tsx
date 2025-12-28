
import React, { useState } from 'react';
import { XIcon, KeyIcon, ShieldCheckIcon, EyeIcon, EyeOffIcon } from './Icons';
import { deriveKey, createHash, decryptData, encryptData } from '../utils';

interface SecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentVaultKey: CryptoKey;
  onPasswordChanged: (newKey: CryptoKey) => void;
}

export const SecurityModal: React.FC<SecurityModalProps> = ({ 
  isOpen, 
  onClose, 
  currentVaultKey,
  onPasswordChanged 
}) => {
  const [step, setStep] = useState<'verify' | 'new' | 'migrating' | 'success'>('verify');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  if (!isOpen) return null;

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const storedHash = localStorage.getItem('focusflow_vault_hash');
    const inputHash = await createHash(currentPassword);
    
    if (inputHash === storedHash) {
      setStep('new');
    } else {
      setError("Incorrect current password.");
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }
    if (newPassword.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }

    setStep('migrating');
    setError(null);

    try {
      const newKey = await deriveKey(newPassword);
      
      // Migration Logic
      // 1. Re-encrypt subjects
      const subjRaw = localStorage.getItem('focusflow_subjects_v2');
      if (subjRaw) {
        const decrypted = await decryptData(subjRaw, currentVaultKey);
        const encrypted = await encryptData(decrypted, newKey);
        localStorage.setItem('focusflow_subjects_v2', encrypted);
      }
      setProgress(20);

      // 2. Re-encrypt all historical tasks
      const keysToMigrate = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith('focusflow_tasks_v2_')) {
          keysToMigrate.push(key);
        }
      }

      for (let i = 0; i < keysToMigrate.length; i++) {
        const key = keysToMigrate[i];
        const tasksRaw = localStorage.getItem(key);
        if (tasksRaw) {
          const decrypted = await decryptData(tasksRaw, currentVaultKey);
          const encrypted = await encryptData(decrypted, newKey);
          localStorage.setItem(key, encrypted);
        }
        setProgress(20 + Math.floor(((i + 1) / keysToMigrate.length) * 70));
      }

      // 3. Update security hash
      const newHash = await createHash(newPassword);
      localStorage.setItem('focusflow_vault_hash', newHash);
      
      setProgress(100);
      onPasswordChanged(newKey);
      setStep('success');
    } catch (err) {
      console.error(err);
      setError("Critical error during migration. Please refresh and try again.");
      setStep('new');
    }
  };

  const handleClose = () => {
    if (step === 'migrating') return;
    setStep('verify');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl w-full max-w-md border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200">
        
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-3">
            <KeyIcon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            Vault Security
          </h3>
          {step !== 'migrating' && (
            <button onClick={handleClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-colors">
              <XIcon className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="p-8">
          {step === 'verify' && (
            <form onSubmit={handleVerify} className="space-y-6">
              <p className="text-sm text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                To update your master password, we first need to verify your current identity.
              </p>
              <div className="relative">
                <input
                  type={showPasswords ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current Master Password"
                  autoFocus
                  className="w-full px-5 py-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-4 focus:ring-indigo-500/20 outline-none font-bold tracking-widest transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords(!showPasswords)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-500"
                >
                  {showPasswords ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                </button>
              </div>
              {error && <p className="text-xs font-black text-red-500 text-center animate-bounce">{error}</p>}
              <button type="submit" className="w-full py-4 bg-slate-900 dark:bg-white dark:text-slate-900 text-white font-black rounded-xl hover:opacity-90 transition-opacity">
                Verify Identity
              </button>
            </form>
          )}

          {step === 'new' && (
            <form onSubmit={handlePasswordChange} className="space-y-5">
              <p className="text-sm text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                Authorized. Enter your new master password. This will re-encrypt all your data.
              </p>
              <input
                type={showPasswords ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New Password"
                className="w-full px-5 py-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-4 focus:ring-indigo-500/20 outline-none font-bold tracking-widest transition-all"
              />
              <input
                type={showPasswords ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm New Password"
                className="w-full px-5 py-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-4 focus:ring-indigo-500/20 outline-none font-bold tracking-widest transition-all"
              />
              {error && <p className="text-xs font-black text-red-500 text-center">{error}</p>}
              <button type="submit" className="w-full py-4 bg-indigo-600 text-white font-black rounded-xl hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20">
                Migrate & Update
              </button>
            </form>
          )}

          {step === 'migrating' && (
            <div className="py-10 text-center space-y-6">
              <div className="relative w-24 h-24 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-indigo-100 dark:border-indigo-900/30"></div>
                <div 
                  className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"
                  style={{ clipPath: `inset(0 0 0 ${100-progress}%)` }}
                ></div>
                <div className="absolute inset-0 flex items-center justify-center font-black text-indigo-600">
                  {progress}%
                </div>
              </div>
              <div>
                <h4 className="font-black text-slate-900 dark:text-white">Re-encrypting Vault</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-widest font-bold">Do not close the browser</p>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="py-6 text-center space-y-6 animate-in zoom-in-95">
              <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto">
                <ShieldCheckIcon className="w-10 h-10" />
              </div>
              <div>
                <h4 className="text-xl font-black text-slate-900 dark:text-white">Migration Complete</h4>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Your master password has been updated and all data has been re-secured.</p>
              </div>
              <button onClick={handleClose} className="w-full py-4 bg-slate-900 dark:bg-white dark:text-slate-900 text-white font-black rounded-xl transition-all">
                Return to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
