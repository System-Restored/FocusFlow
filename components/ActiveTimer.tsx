import React, { useEffect, useState } from 'react';
import { Subject, Task } from '../types';
import { formatDurationDigital, generateId } from '../utils';
import { PlayIcon, PauseIcon, StopIcon, PencilIcon } from './Icons';

interface ActiveTimerProps {
  onTaskComplete: (task: Task) => void;
  subjects: Subject[];
  onEditSubjects: () => void;
}

const STORAGE_KEY = 'focusflow_active_timer';

interface TimerState {
  isRunning: boolean;
  startTime: string | null;
  taskTitle: string;
  subject: string;
  accumulatedTime: number;
  activeSessionStart: number | null;
}

export const ActiveTimer: React.FC<ActiveTimerProps> = ({ onTaskComplete, subjects, onEditSubjects }) => {
  const getInitialState = (): TimerState => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try { return JSON.parse(saved); } catch (e) {}
      }
    }
    return {
      isRunning: false,
      startTime: null,
      taskTitle: '',
      subject: subjects[0]?.name || 'Work',
      accumulatedTime: 0,
      activeSessionStart: null
    };
  };

  const initialState = getInitialState();
  const [isRunning, setIsRunning] = useState(initialState.isRunning);
  const [startTime, setStartTime] = useState<string | null>(initialState.startTime);
  const [taskTitle, setTaskTitle] = useState(initialState.taskTitle);
  const [subject, setSubject] = useState(initialState.subject);
  const [accumulatedTime, setAccumulatedTime] = useState(initialState.accumulatedTime);
  const [activeSessionStart, setActiveSessionStart] = useState<number | null>(initialState.activeSessionStart);

  useEffect(() => {
    const exists = subjects.some(s => s.name === subject);
    if (!exists && subjects.length > 0) setSubject(subjects[0].name);
  }, [subjects]);

  const calculateTotalElapsed = () => {
    if (isRunning && activeSessionStart) {
      const currentSessionSeconds = (Date.now() - activeSessionStart) / 1000;
      return Math.floor(accumulatedTime + currentSessionSeconds);
    }
    return Math.floor(accumulatedTime);
  };

  const [elapsed, setElapsed] = useState(calculateTotalElapsed());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      isRunning, startTime, taskTitle, subject, accumulatedTime, activeSessionStart
    }));
  }, [isRunning, startTime, taskTitle, subject, accumulatedTime, activeSessionStart]);

  useEffect(() => {
    let interval: any;
    if (isRunning) {
      setElapsed(calculateTotalElapsed());
      interval = setInterval(() => setElapsed(calculateTotalElapsed()), 1000);
    } else {
      setElapsed(Math.floor(accumulatedTime));
    }
    return () => clearInterval(interval);
  }, [isRunning, activeSessionStart, accumulatedTime]);

  const handleStart = () => {
    if (!taskTitle.trim()) return;
    if (!startTime) setStartTime(new Date().toISOString());
    setActiveSessionStart(Date.now());
    setIsRunning(true);
  };

  const handlePause = () => {
    if (activeSessionStart) setAccumulatedTime(prev => prev + (Date.now() - activeSessionStart) / 1000);
    setActiveSessionStart(null);
    setIsRunning(false);
  };

  const handleStop = () => {
    if (!startTime) return;
    let finalDuration = accumulatedTime;
    if (isRunning && activeSessionStart) finalDuration += (Date.now() - activeSessionStart) / 1000;
    onTaskComplete({
      id: generateId(),
      title: taskTitle,
      subject,
      startTime,
      endTime: new Date().toISOString(),
      durationSeconds: Math.floor(finalDuration),
    });
    setIsRunning(false); setStartTime(null); setTaskTitle(''); setAccumulatedTime(0); setActiveSessionStart(null); setElapsed(0);
    localStorage.removeItem(STORAGE_KEY);
  };

  const selectedColor = subjects.find(s => s.name === subject)?.color || '#6366f1';

  return (
    <div className="glass rounded-[3rem] p-8 md:p-12 relative overflow-hidden transition-all duration-500 group">
      <div 
        className={`absolute inset-0 transition-opacity duration-1000 opacity-0 group-hover:opacity-5 dark:group-hover:opacity-10 pointer-events-none`}
        style={{ backgroundColor: selectedColor }}
      />
      
      <div className="flex flex-col lg:flex-row items-center gap-12 relative z-10">
        <div className="relative">
          {isRunning && (
             <div 
               className="absolute inset-0 blur-3xl opacity-30 animate-pulse transition-all duration-1000" 
               style={{ backgroundColor: selectedColor }}
             ></div>
          )}
          <div className="flex flex-col items-center">
            <div className={`text-7xl sm:text-8xl font-black font-mono tracking-tighter transition-all duration-500 ${isRunning ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500 scale-95'}`}>
              {formatDurationDigital(elapsed)}
            </div>
            <div className={`text-[10px] font-black uppercase tracking-[0.4em] mt-2 transition-colors duration-500 ${isRunning ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}>
              {isRunning ? 'Flow State Active' : 'Waiting for focus'}
            </div>
          </div>
        </div>

        <div className="flex-1 w-full space-y-8">
          <div className="relative">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 mb-2 block">Objective</label>
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="What are you mastering?"
              disabled={isRunning}
              className="w-full text-3xl font-black bg-transparent border-none focus:ring-0 outline-none text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 transition-all tracking-tight"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Context</label>
              {!isRunning && (
                <button onClick={onEditSubjects} className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 hover:opacity-70 transition-opacity flex items-center gap-1">
                  Edit Subjects <PencilIcon className="w-3 h-3" />
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {subjects.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSubject(s.name)}
                  disabled={isRunning}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                    subject === s.name 
                    ? 'shadow-lg scale-105' 
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
                  }`}
                  style={{
                    backgroundColor: subject === s.name ? s.color : undefined,
                    color: subject === s.name ? 'white' : undefined,
                    boxShadow: subject === s.name ? `0 10px 20px -5px ${s.color}66` : undefined
                  }}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-row lg:flex-col gap-4">
          {!isRunning ? (
             <button
              onClick={handleStart}
              disabled={!taskTitle.trim()}
              className="h-20 w-20 rounded-[2rem] bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all disabled:opacity-20 disabled:cursor-not-allowed"
            >
              <PlayIcon className="w-8 h-8 ml-1" />
            </button>
          ) : (
            <button
              onClick={handlePause}
              className="h-20 w-20 rounded-[2rem] bg-amber-500 hover:bg-amber-600 text-white flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all"
            >
              <PauseIcon className="w-8 h-8" />
            </button>
          )}
          
          {(elapsed > 0 || isRunning) && (
             <button
              onClick={handleStop}
              className="h-20 w-20 rounded-[2rem] bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all"
            >
              <StopIcon className="w-8 h-8" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};