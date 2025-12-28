
import React, { useState } from 'react';
import { XIcon, DownloadIcon } from './Icons';
import { shiftDate, decryptData, exportTasksToCSV, triggerDownload } from '../utils';
import { Task } from '../types';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultDate: string;
  vaultKey: CryptoKey;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, defaultDate, vaultKey }) => {
  const [startDate, setStartDate] = useState(defaultDate);
  const [endDate, setEndDate] = useState(defaultDate);
  const [format, setFormat] = useState<'csv' | 'json'>('csv');
  const [isExporting, setIsExporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExport = async () => {
    setIsExporting(true);
    setStatusMessage(null);
    
    try {
      const allTasks: Task[] = [];
      let currentDate = startDate;
      
      while (currentDate <= endDate) {
        const stored = localStorage.getItem(`focusflow_tasks_v2_${currentDate}`);
        if (stored) {
          try {
            const decrypted = await decryptData(stored, vaultKey);
            if (Array.isArray(decrypted)) allTasks.push(...decrypted);
          } catch(e) {}
        }
        currentDate = shiftDate(currentDate, 1);
      }

      if (allTasks.length === 0) {
        setStatusMessage("No tasks found in this range.");
        setIsExporting(false);
        return;
      }

      if (format === 'csv') {
        exportTasksToCSV(allTasks, startDate, endDate);
      } else {
        const json = JSON.stringify(allTasks, null, 2);
        triggerDownload(json, `focusflow_export_${startDate}_to_${endDate}.json`, 'application/json');
      }
      
      setStatusMessage(`Exported ${allTasks.length} tasks successfully.`);
      setTimeout(onClose, 1500);
    } catch (e) {
      setStatusMessage("Export failed.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <DownloadIcon className="w-5 h-5 text-indigo-600" />
            Secure Export
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"><XIcon className="w-5 h-5" /></button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Start</label>
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">End</label>
              <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full p-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
             {['csv', 'json'].map(f => (
               <button 
                 key={f} 
                 onClick={() => setFormat(f as any)}
                 className={`p-3 rounded-xl border-2 font-bold uppercase ${format === f ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700' : 'border-slate-100 dark:border-slate-800'}`}
               >
                 {f}
               </button>
             ))}
          </div>

          {statusMessage && <p className="text-center text-sm font-medium text-indigo-600">{statusMessage}</p>}
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 font-medium">Cancel</button>
          <button 
            onClick={handleExport}
            disabled={isExporting}
            className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-lg shadow-lg"
          >
            {isExporting ? "Decrypting..." : "Download File"}
          </button>
        </div>
      </div>
    </div>
  );
};
