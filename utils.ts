
import { Task } from './types';

// ------------------------------------------------------------------
// Formatting Utilities
// ------------------------------------------------------------------

export const formatDuration = (seconds: number): string => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  if (h > 0) return `${h}h ${m}m ${s}s`;
  return `${m}m ${s}s`;
};

export const formatDurationDigital = (seconds: number): string => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
};

export const generateId = (): string => Math.random().toString(36).substring(2, 9);

export const getTodayDateString = (timeZone: string = 'America/New_York'): string => {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());
  } catch (e) {
    const d = new Date();
    const offset = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - offset).toISOString().split('T')[0];
  }
};

export const shiftDate = (dateStr: string, days: number): string => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatDateDisplay = (dateStr: string): string => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { 
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
  });
};

// ------------------------------------------------------------------
// Cryptography (AES-GCM)
// ------------------------------------------------------------------

const VAULT_SALT_KEY = 'focusflow_vault_salt';

export async function deriveKey(password: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  let salt = localStorage.getItem(VAULT_SALT_KEY);
  
  if (!salt) {
    const newSalt = crypto.getRandomValues(new Uint8Array(16));
    salt = btoa(String.fromCharCode(...newSalt));
    localStorage.setItem(VAULT_SALT_KEY, salt);
  }

  const saltBytes = Uint8Array.from(atob(salt), c => c.charCodeAt(0));
  const baseKey = await crypto.subtle.importKey(
    'raw', 
    encoder.encode(password), 
    'PBKDF2', 
    false, 
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltBytes, iterations: 100000, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptData(data: any, key: CryptoKey): Promise<string> {
  const encoder = new TextEncoder();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encodedData = encoder.encode(JSON.stringify(data));
  
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encodedData
  );

  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(encrypted), iv.length);
  
  return btoa(String.fromCharCode(...combined));
}

export async function decryptData(encryptedBase64: string, key: CryptoKey): Promise<any> {
  const combined = Uint8Array.from(atob(encryptedBase64), c => c.charCodeAt(0));
  const iv = combined.slice(0, 12);
  const data = combined.slice(12);
  
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    data
  );

  const decoder = new TextDecoder();
  return JSON.parse(decoder.decode(decrypted));
}

// Verification helper (SHA-256)
export async function createHash(str: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(str);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ------------------------------------------------------------------
// Export Utilities
// ------------------------------------------------------------------

// (Note: Export will now need to be handled by the App with access to the CryptoKey)
// These helpers are kept for logic but ExportModal will handle decryption.

export const triggerDownload = (content: string, filename: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportTasksToCSV = (tasks: Task[], startDate: string, endDate: string) => {
  const headers = ['ID', 'Date', 'Title', 'Subject', 'Start Time', 'End Time', 'Duration (Seconds)', 'Duration (Formatted)'];
  const rows = tasks.map(t => {
    const dateStr = t.startTime.split('T')[0];
    return [
      `"${t.id}"`, `"${dateStr}"`, `"${t.title.replace(/"/g, '""')}"`, 
      `"${t.subject}"`, `"${t.startTime}"`, `"${t.endTime || ''}"`,
      t.durationSeconds, `"${formatDuration(t.durationSeconds)}"`
    ].join(',');
  });
  const csvContent = [headers.join(','), ...rows].join('\n');
  triggerDownload(csvContent, `focusflow_export_${startDate}_to_${endDate}.csv`, 'text/csv;charset=utf-8;');
};
