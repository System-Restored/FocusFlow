
import React, { useState } from 'react';
import { Task } from '../types';
import { analyzeProductivity } from '../services/analysisServices';
import { SparklesIcon, ShieldCheckIcon } from './Icons';

interface AIInsightsProps {
  tasks: Task[];
}

export const AIInsights: React.FC<AIInsightsProps> = ({ tasks }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (tasks.length === 0) return;
    setLoading(true);
    // This calls the local analysis engine in services/analysisServices.ts
    const result = await analyzeProductivity(tasks);
    setAnalysis(result);
    setLoading(false);
  };

  if (tasks.length === 0) {
     return (
        <div className="mt-8 rounded-3xl p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center transition-all duration-300 hover:border-indigo-300 dark:hover:border-indigo-900">
            <div className="p-4 rounded-2xl mb-4 transition-colors bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500">
                <ShieldCheckIcon className="w-8 h-8" />
            </div>
            <h3 className="text-slate-900 dark:text-slate-100 font-bold text-xl tracking-tight">Privacy First Insights</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mt-2 leading-relaxed">
                Log focus sessions to unlock your local analysis. Your data never leaves this device.
            </p>
        </div>
     );
  }

  return (
    <div className="mt-8 rounded-[2.5rem] p-8 border transition-all duration-500 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 dark:from-indigo-950/20 dark:to-purple-950/20 border-indigo-100/50 dark:border-indigo-900/30">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-6">
        <div className="flex items-center gap-4">
            <div className="p-4 rounded-2xl transition-all shadow-lg bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400">
                <SparklesIcon className="w-6 h-6" />
            </div>
            <div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                    Local Intelligence
                </h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                      Zero-Internet Heuristic Engine
                  </p>
                </div>
            </div>
        </div>
        <button
          onClick={handleAnalyze}
          disabled={loading}
          className={`px-6 py-3 rounded-2xl font-bold text-sm transition-all shadow-md active:scale-95 ${
            loading 
              ? 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-wait' 
              : 'bg-indigo-600 text-white hover:bg-indigo-500 hover:shadow-indigo-500/20'
          }`}
        >
          {loading ? 'Processing...' : analysis ? 'Update Analysis' : 'Compute Daily Insights'}
        </button>
      </div>

      {analysis && (
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-[2rem] p-8 shadow-sm border border-white dark:border-slate-800 prose prose-sm max-w-none text-slate-700 dark:text-slate-300 dark:prose-invert animate-in fade-in slide-in-from-bottom-4 duration-700">
            {analysis.split('\n').map((line, i) => {
                if (line.startsWith('###')) return <h4 key={i} className="text-lg font-black mt-6 mb-3 text-indigo-600 dark:text-indigo-400 tracking-tight">{line.replace(/#/g, '').trim()}</h4>;
                if (line.startsWith('##')) return <h3 key={i} className="text-xl font-black text-slate-900 dark:text-slate-100 mt-6 mb-3 tracking-tight">{line.replace(/#/g, '').trim()}</h3>;
                if (line.trim().startsWith('-') || line.trim().startsWith('*')) return <li key={i} className="ml-4 mb-2 text-slate-700 dark:text-slate-400 list-disc">{line.replace(/^[-*]\s/, '').trim()}</li>;
                if (line.trim().match(/^\d\./)) return <div key={i} className="ml-2 mb-3 font-semibold text-slate-800 dark:text-slate-200 bg-slate-100/50 dark:bg-slate-800/50 p-3 rounded-xl">{line.trim()}</div>;
                if (!line.trim()) return <div key={i} className="h-2" />;
                return <p key={i} className="mb-3 leading-relaxed opacity-90">{line.trim()}</p>;
            })}
        </div>
      )}
    </div>
  );
};
