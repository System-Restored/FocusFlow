export interface Task {
  id: string;
  title: string;
  subject: string;
  startTime: string; // ISO string
  endTime: string | null; // ISO string, null if currently running
  durationSeconds: number;
}

export interface SubjectSummary {
  subject: string;
  totalSeconds: number;
  count: number;
  color: string;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
}

export enum AppView {
  TRACKER = 'TRACKER',
  HISTORY = 'HISTORY',
  INSIGHTS = 'INSIGHTS'
}

export const DEFAULT_SUBJECTS: Subject[] = [
  { id: 's1', name: 'Work', color: '#3b82f6' }, // Blue
  { id: 's2', name: 'Study', color: '#8b5cf6' }, // Violet
  { id: 's3', name: 'Exercise', color: '#10b981' }, // Emerald
  { id: 's4', name: 'Creative', color: '#f59e0b' }, // Amber
  { id: 's5', name: 'Chore', color: '#64748b' }, // Slate
  { id: 's6', name: 'Other', color: '#ec4899' }, // Pink
];
