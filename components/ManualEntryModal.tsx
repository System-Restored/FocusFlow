
import React, { useState, useEffect } from 'react';
import { Subject, Task } from '../types';
import { XIcon, ClockIcon } from './Icons';
import { generateId } from '../utils';

interface ManualEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Task, targetDate: string) => void;
  subjects: Subject[];
  defaultDate: string;
}

export const ManualEntryModal: React.FC<ManualEntryModalProps> = ({ 
  isOpen, onClose, onSave, subjects, defaultDate 
}) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(subjects[0]?.name || '');
  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState('09:00:00');
  const [endTime, setEndTime] = useState('09:30:00');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setDate(defaultDate);
      setTitle('');
      setSubject(subjects[0]?.name || '');
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      setStartTime(`${h}:${m}:00`);
      setEndTime(`${h}:${m}:00`);
      setError(null);
    }
  }, [isOpen, defaultDate, subjects]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }

    const startDateTime = new Date(`${date}T${startTime}`);
    const endDateTime = new Date(`${date}T${endTime}`);

    if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
      setError('Invalid date or time format.');
      return;
    }

    if (endDateTime <= startDateTime) {
      setError('End time must be after start time.');
      return;
    }

    const durationSeconds = Math.floor((endDateTime.getTime() - startDateTime.getTime()) / 1000);

    const newTask: Task = {
      id: generateId(),
      title: title.trim(),
      subject,
      startTime: startDateTime.toISOString(),
      endTime: endDateTime.toISOString(),
      durationSeconds
    };

    onSave(newTask, date);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <ClockIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Manual Entry
          </h3>
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">Task Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What did you do?"
              className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">Subject</label>
            <div className="flex flex-wrap gap-2">
              {subjects.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSubject(s.name)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border 
                    ${subject === s.name 
                      ? 'ring-2 ring-offset-1 ring-slate-200 dark:ring-slate-700 scale-105 border-transparent' 
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                    }
                  `}
                  style={{
                    backgroundColor: subject === s.name ? s.color : undefined,
                    color: subject === s.name ? 'white' : undefined,
                    borderColor: subject !== s.name ? 'currentColor' : undefined
                  }}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
               <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">Date</label>
               <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">Start Time</label>
              <input
                type="time"
                step="1"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">End Time</label>
              <input
                type="time"
                step="1"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-2 rounded-lg text-center">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button 
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 dark:text-slate-400 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg shadow-lg shadow-indigo-200 dark:shadow-none transition-all"
            >
              Add Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
