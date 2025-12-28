import React, { useState, useEffect } from 'react';
import { Subject } from '../types';
import { XIcon, PlusIcon, TrashIcon, ArrowUpIcon, ArrowDownIcon, SettingsIcon } from './Icons';
import { generateId } from '../utils';

interface SubjectEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
  onSave: (newSubjects: Subject[]) => void;
}

export const SubjectEditorModal: React.FC<SubjectEditorModalProps> = ({ isOpen, onClose, subjects, onSave }) => {
  const [localSubjects, setLocalSubjects] = useState<Subject[]>([]);

  // Initialize local state when modal opens
  useEffect(() => {
    if (isOpen) {
      setLocalSubjects(JSON.parse(JSON.stringify(subjects)));
    }
  }, [isOpen, subjects]);

  if (!isOpen) return null;

  const handleNameChange = (id: string, newName: string) => {
    setLocalSubjects(prev => prev.map(s => s.id === id ? { ...s, name: newName } : s));
  };

  const handleColorChange = (id: string, newColor: string) => {
    setLocalSubjects(prev => prev.map(s => s.id === id ? { ...s, color: newColor } : s));
  };

  const handleDelete = (id: string) => {
    if (localSubjects.length <= 1) {
      alert("You must have at least one subject.");
      return;
    }
    setLocalSubjects(prev => prev.filter(s => s.id !== id));
  };

  const handleAdd = () => {
    const newSubject: Subject = {
      id: generateId(),
      name: 'New Subject',
      color: '#64748b'
    };
    setLocalSubjects(prev => [...prev, newSubject]);
  };

  const moveSubject = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === localSubjects.length - 1) return;

    const newSubjects = [...localSubjects];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    // Swap
    [newSubjects[index], newSubjects[targetIndex]] = [newSubjects[targetIndex], newSubjects[index]];
    setLocalSubjects(newSubjects);
  };

  const handleSave = () => {
    onSave(localSubjects);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-lg border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 max-h-[85vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Edit Subjects
          </h3>
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* List */}
        <div className="p-4 overflow-y-auto">
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            Customize your tracking categories. Re-arrange them to change the order they appear on the timer.
          </p>
          
          <div className="space-y-2">
            {localSubjects.map((subject, index) => (
              <div key={subject.id} className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg group">
                {/* Color Picker */}
                <div className="relative shrink-0 w-8 h-8 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700 cursor-pointer hover:scale-105 transition-transform">
                  <input
                    type="color"
                    value={subject.color}
                    onChange={(e) => handleColorChange(subject.id, e.target.value)}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] p-0 border-0 cursor-pointer"
                  />
                </div>

                {/* Name Input */}
                <input
                  type="text"
                  value={subject.name}
                  onChange={(e) => handleNameChange(subject.id, e.target.value)}
                  className="flex-1 bg-transparent border-none outline-none text-slate-900 dark:text-slate-100 font-medium placeholder:text-slate-400 focus:ring-0"
                  placeholder="Subject Name"
                />

                {/* Controls */}
                <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                   <button
                    onClick={() => moveSubject(index, 'up')}
                    disabled={index === 0}
                    className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 disabled:opacity-30 text-slate-500"
                    title="Move Up"
                  >
                    <ArrowUpIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => moveSubject(index, 'down')}
                    disabled={index === localSubjects.length - 1}
                    className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 disabled:opacity-30 text-slate-500"
                    title="Move Down"
                  >
                    <ArrowDownIcon className="w-4 h-4" />
                  </button>
                  <div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"></div>
                  <button
                    onClick={() => handleDelete(subject.id)}
                    className="p-1.5 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-500 transition-colors"
                    title="Delete Subject"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={handleAdd}
            className="mt-4 w-full py-2.5 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 dark:text-slate-400 font-semibold hover:border-indigo-400 hover:text-indigo-500 dark:hover:border-indigo-500 dark:hover:text-indigo-400 transition-all flex items-center justify-center gap-2"
          >
            <PlusIcon className="w-5 h-5" />
            Add New Subject
          </button>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-slate-600 dark:text-slate-400 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg shadow-lg shadow-indigo-200 dark:shadow-none transition-all"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};
