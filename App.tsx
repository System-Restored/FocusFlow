
import React, { useState, useEffect } from 'react';
import { ActiveTimer } from './components/ActiveTimer';
import { Dashboard } from './components/Dashboard';
import { AIInsights } from './components/AIInsights';
import { ExportModal } from './components/ExportModal';
import { SubjectEditorModal } from './components/SubjectEditorModal';
import { VaultLock } from './components/VaultLock';
import { SecurityModal } from './components/SecurityModal';
import { Task, DEFAULT_SUBJECTS, Subject } from './types';
import { 
  getTodayDateString, 
  shiftDate, 
  formatDateDisplay, 
  encryptData, 
  decryptData 
} from './utils';
import { ChevronLeftIcon, ChevronRightIcon, SunIcon, MoonIcon, DownloadIcon, ShieldCheckIcon, KeyIcon } from './components/Icons';

interface TimeZoneOption {
  value: string;
  label: string;
}

const getTimeZones = (): TimeZoneOption[] => {
  try {
    const zones = (Intl as any).supportedValuesOf('timeZone');
    const date = new Date();
    return zones.map((tz: string) => {
      try {
        const formatter = new Intl.DateTimeFormat('en-US', {
          timeZone: tz,
          timeZoneName: 'shortOffset'
        });
        const parts = formatter.formatToParts(date);
        const offsetPart = parts.find(p => p.type === 'timeZoneName');
        const offset = offsetPart ? offsetPart.value : 'GMT';
        return { value: tz, label: `(${offset}) ${tz}` };
      } catch (e) {
        return { value: tz, label: tz };
      }
    }).sort((a: TimeZoneOption, b: TimeZoneOption) => a.label.localeCompare(b.label));
  } catch (e) {
    return [{ value: 'UTC', label: 'UTC' }];
  }
};

const TIMEZONES = getTimeZones();

const App: React.FC = () => {
  const [vaultKey, setVaultKey] = useState<CryptoKey | null>(null);
  const [timeZone, setTimeZone] = useState('America/New_York');
  const [selectedDate, setSelectedDate] = useState(getTodayDateString(timeZone));
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('theme') === 'dark' ||
        (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  const [subjects, setSubjects] = useState<Subject[]>(DEFAULT_SUBJECTS);

  useEffect(() => {
    if (!vaultKey) return;
    const loadSubjects = async () => {
      const stored = localStorage.getItem('focusflow_subjects_v2');
      if (stored) {
        try {
          const decrypted = await decryptData(stored, vaultKey);
          setSubjects(decrypted);
        } catch (e) { console.error(e); }
      }
    };
    loadSubjects();
  }, [vaultKey]);

  useEffect(() => {
    if (!vaultKey) return;
    const saveSubjects = async () => {
      const encrypted = await encryptData(subjects, vaultKey);
      localStorage.setItem('focusflow_subjects_v2', encrypted);
    };
    saveSubjects();
  }, [subjects, vaultKey]);

  useEffect(() => {
    if (darkMode) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const toggleTheme = () => setDarkMode(!darkMode);

  const todayDateString = getTodayDateString(timeZone);
  const isToday = selectedDate === todayDateString;

  useEffect(() => {
    if (!vaultKey) return;
    const loadTasks = async () => {
      const storedTasks = localStorage.getItem(`focusflow_tasks_v2_${selectedDate}`);
      if (storedTasks) {
        try {
          const decrypted = await decryptData(storedTasks, vaultKey);
          setTasks(decrypted);
        } catch (e) { setTasks([]); }
      } else {
        setTasks([]);
      }
    };
    loadTasks();
  }, [selectedDate, vaultKey]);

  const saveTasksToStorage = async (date: string, tasksToSave: Task[]) => {
    if (!vaultKey) return;
    const encrypted = await encryptData(tasksToSave, vaultKey);
    localStorage.setItem(`focusflow_tasks_v2_${date}`, encrypted);
  };

  const handleTaskComplete = (newTask: Task) => {
    if (selectedDate === todayDateString) {
      const updated = [...tasks, newTask];
      setTasks(updated);
      saveTasksToStorage(selectedDate, updated);
    } else {
      setSelectedDate(todayDateString);
    }
  };

  const handleManualTask = (newTask: Task, targetDate: string) => {
    if (targetDate === selectedDate) {
      const updated = [...tasks, newTask];
      setTasks(updated);
      saveTasksToStorage(targetDate, updated);
    } else {
      (async () => {
        const stored = localStorage.getItem(`focusflow_tasks_v2_${targetDate}`);
        let dayTasks: Task[] = [];
        if (stored && vaultKey) {
          try { dayTasks = await decryptData(stored, vaultKey); } catch(e) {}
        }
        const updated = [...dayTasks, newTask];
        saveTasksToStorage(targetDate, updated);
      })();
    }
  };

  const handleDeleteTask = (id: string) => {
    const updated = tasks.filter(t => t.id !== id);
    setTasks(updated);
    saveTasksToStorage(selectedDate, updated);
  };

  if (!vaultKey) {
    return <VaultLock onUnlock={setVaultKey} />;
  }

  return (
    <div className="min-h-screen pb-20 transition-all duration-500 text-slate-900 dark:text-slate-100">
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 py-3 flex flex-col sm:flex-row items-center justify-between gap-4 transition-all">
        <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-start">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => setSelectedDate(todayDateString)}>
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform">
              F
            </div>
            <span className="font-extrabold text-2xl text-slate-900 dark:text-slate-100 tracking-tighter">FocusFlow</span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={toggleTheme} 
              aria-label="Toggle Theme"
              className="p-2.5 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 transition-all active:scale-95 text-slate-700 dark:text-slate-300"
            >
               {darkMode ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
            </button>
            <button 
              onClick={() => setIsExportModalOpen(true)} 
              aria-label="Export Data"
              className="p-2.5 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 transition-all active:scale-95 text-slate-700 dark:text-slate-300"
            >
               <DownloadIcon className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setIsSecurityModalOpen(true)} 
              aria-label="Security Settings"
              className="p-2.5 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 transition-all active:scale-95 text-slate-700 dark:text-slate-300"
            >
               <KeyIcon className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setVaultKey(null)} 
              aria-label="Lock Vault"
              className="p-2.5 rounded-xl hover:bg-red-500 hover:text-white dark:hover:bg-red-900/40 transition-all active:scale-95 text-slate-700 dark:text-slate-300"
            >
               <ShieldCheckIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
          <select 
            value={timeZone}
            onChange={(e) => setTimeZone(e.target.value)}
            className="text-xs font-black border-none rounded-xl py-2 px-3 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer"
          >
            {TIMEZONES.map((tz: TimeZoneOption) => (
              <option key={tz.value} value={tz.value}>{tz.label}</option>
            ))}
          </select>
          <div className="flex items-center bg-slate-200 dark:bg-slate-800 rounded-xl p-1 border border-slate-200 dark:border-slate-700 shadow-inner">
            <button onClick={() => setSelectedDate(prev => shiftDate(prev, -1))} className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-400 transition-all">
              <ChevronLeftIcon className="w-5 h-5" />
            </button>
            <span className="px-4 text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 min-w-[140px] text-center">
              {isToday ? "Today" : formatDateDisplay(selectedDate)}
            </span>
            <button 
              onClick={() => setSelectedDate(prev => shiftDate(prev, 1))} 
              disabled={isToday}
              className={`p-1.5 rounded-lg transition-all ${isToday ? 'opacity-20 cursor-not-allowed' : 'hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400'}`}
            >
              <ChevronRightIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <header className="mb-10 text-center sm:text-left">
            <h1 className="text-5xl font-black text-slate-900 dark:text-slate-50 tracking-tighter mb-2 transition-colors">
              {isToday ? "The Vault" : "History Log"}
            </h1>
            <div className="flex items-center justify-center sm:justify-start gap-2 opacity-90">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse"></span>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600 dark:text-slate-400">
                AES-256 Bit Encrypted Session
              </p>
            </div>
        </header>

        <div className="space-y-12">
          {isToday && (
            <ActiveTimer 
              onTaskComplete={handleTaskComplete} 
              subjects={subjects}
              onEditSubjects={() => setIsSubjectModalOpen(true)}
            />
          )}

          <Dashboard 
            tasks={tasks} 
            onDeleteTask={handleDeleteTask} 
            subjects={subjects}
            onAddTask={handleManualTask}
            selectedDate={selectedDate}
          />

          <AIInsights tasks={tasks} />
        </div>
      </main>

      <ExportModal isOpen={isExportModalOpen} onClose={() => setIsExportModalOpen(false)} defaultDate={selectedDate} vaultKey={vaultKey} />
      <SubjectEditorModal isOpen={isSubjectModalOpen} onClose={() => setIsSubjectModalOpen(false)} subjects={subjects} onSave={setSubjects} />
      <SecurityModal isOpen={isSecurityModalOpen} onClose={() => setIsSecurityModalOpen(false)} currentVaultKey={vaultKey} onPasswordChanged={setVaultKey} />
    </div>
  );
};

export default App;
