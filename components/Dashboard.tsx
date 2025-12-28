import React, { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Task, Subject } from '../types';
import { formatDuration } from '../utils';
import { TrashIcon, PlusIcon } from './Icons';
import { ManualEntryModal } from './ManualEntryModal';

interface DashboardProps {
  tasks: Task[];
  onDeleteTask: (id: string) => void;
  onAddTask: (task: Task, targetDate: string) => void;
  subjects: Subject[];
  selectedDate: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ tasks, onDeleteTask, onAddTask, subjects, selectedDate }) => {
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);

  const subjectData = useMemo(() => {
    const map = new Map<string, number>();
    subjects.forEach(s => map.set(s.name, 0));
    tasks.forEach(task => {
      const current = map.get(task.subject) || 0;
      map.set(task.subject, current + task.durationSeconds);
    });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.value > 0);
  }, [tasks, subjects]);

  const totalSeconds = tasks.reduce((acc, t) => acc + t.durationSeconds, 0);

  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString([], { 
      hour: 'numeric', 
      minute: '2-digit', 
      second: '2-digit', 
      hour12: true 
    });
  };

  const getSubjectColor = (subjectName: string) => {
    const found = subjects.find(s => s.name === subjectName);
    return found ? found.color : '#94a3b8';
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors duration-300">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Time Distribution</h3>
            <div className="h-64 w-full">
              {subjectData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={subjectData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {subjectData.map((entry, index) => {
                        return <Cell key={`cell-${index}`} fill={getSubjectColor(entry.name)} strokeWidth={0} />;
                      })}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => formatDuration(value)}
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        borderRadius: '8px', 
                        border: 'none', 
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                        color: '#1e293b' 
                      }}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400 dark:text-slate-500">
                  No data yet. Start a timer!
                </div>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Recent Tasks</h3>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-bold hidden sm:inline-block">Local Time</span>
                <button
                  onClick={() => setIsManualModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-bold transition-colors"
                >
                  <PlusIcon className="w-4 h-4" />
                  Add Entry
                </button>
              </div>
            </div>
            <div className="space-y-3">
              {tasks.length === 0 ? (
                <p className="text-slate-400 dark:text-slate-500 text-center py-4">No tasks recorded today.</p>
              ) : (
                tasks.slice().reverse().map((task) => {
                  const subjectColor = getSubjectColor(task.subject);
                  return (
                    <div key={task.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div 
                          className="w-2 h-10 rounded-full shrink-0" 
                          style={{ backgroundColor: subjectColor }} 
                        />
                        <div className="min-w-0">
                          <h4 className="font-bold text-slate-900 dark:text-slate-100 truncate pr-4">{task.title}</h4>
                          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                            <span className="bg-white dark:bg-slate-700 dark:text-slate-200 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-600 font-bold">{task.subject}</span>
                            <span className="font-mono text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-medium">
                              {formatTime(task.startTime)} - {task.endTime ? formatTime(task.endTime) : 'Running'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{formatDuration(task.durationSeconds)}</span>
                        <button 
                          onClick={() => onDeleteTask(task.id)}
                          className="p-2 text-slate-400 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                          title="Delete task"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-indigo-600 dark:bg-indigo-900 text-white p-6 rounded-2xl shadow-lg bg-gradient-to-br from-indigo-600 to-indigo-800 dark:from-indigo-800 dark:to-indigo-950">
            <h3 className="text-indigo-100 font-bold mb-1">Total Focus Time</h3>
            <div className="text-5xl font-black tracking-tighter mb-4">
              {formatDuration(totalSeconds).split(' ').map((part, i) => (
                <span key={i} className={part.includes('h') || part.includes('m') ? '' : 'text-indigo-200 text-3xl'}>{part} </span>
              ))}
            </div>
            <p className="text-sm text-indigo-100 font-medium">
              Great job! Keep that momentum going.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors duration-300">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Breakdown</h3>
            <div className="space-y-4">
              {subjectData.sort((a,b) => b.value - a.value).map((data) => {
                const subjectColor = getSubjectColor(data.name);
                const percent = totalSeconds > 0 ? Math.round((data.value / totalSeconds) * 100) : 0;
                return (
                  <div key={data.name}>
                    <div className="flex justify-between text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">
                      <span>{data.name}</span>
                      <span>{percent}%</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full transition-all duration-500" 
                        style={{ width: `${percent}%`, backgroundColor: subjectColor }} 
                      />
                    </div>
                  </div>
                )
              })}
              {subjectData.length === 0 && <span className="text-slate-400 dark:text-slate-500 text-sm font-medium">No data available</span>}
            </div>
          </div>
        </div>
      </div>
      
      <ManualEntryModal 
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        subjects={subjects}
        onSave={onAddTask}
        defaultDate={selectedDate}
      />
    </>
  );
};