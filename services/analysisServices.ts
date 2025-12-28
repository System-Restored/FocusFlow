
import { Task } from "../types";
import { formatDuration } from "../utils";

// ------------------------------------------------------------------
// Local Analysis Engine
// ------------------------------------------------------------------
export const analyzeProductivity = async (tasks: Task[]): Promise<string> => {
  // Add a small artificial delay to simulate processing for better UX
  await new Promise(resolve => setTimeout(resolve, 600));

  const totalSeconds = tasks.reduce((acc, t) => acc + t.durationSeconds, 0);
  
  if (totalSeconds === 0) {
    return "No activity recorded yet. Log some tasks to generate insights!";
  }

  // 1. Calculate Subject Breakdown
  const subjects: Record<string, number> = {};
  tasks.forEach(t => {
    subjects[t.subject] = (subjects[t.subject] || 0) + t.durationSeconds;
  });
  
  const sortedSubjects = Object.entries(subjects).sort((a, b) => b[1] - a[1]);
  const topSubject = sortedSubjects[0];
  const distinctSubjects = Object.keys(subjects).length;

  // 2. Calculate Heuristic "Focus Score"
  const hoursLogged = totalSeconds / 3600;
  let score = 5; // Base score

  if (hoursLogged > 1) score += 1;
  if (hoursLogged > 3) score += 1;
  if (hoursLogged > 5) score += 1;
  
  // Bonus for sticking to a subject (avg task length)
  const avgTaskDuration = totalSeconds / tasks.length;
  if (avgTaskDuration > 1200) score += 1; // > 20 mins avg
  if (avgTaskDuration > 2400) score += 1; // > 40 mins avg

  score = Math.min(10, score);

  // 3. Generate Recommendations based on stats
  const recommendations: string[] = [];
  
  if (hoursLogged > 6) {
    recommendations.push("You've logged a lot of time today. Ensure you are taking adequate breaks to prevent burnout.");
  } else if (hoursLogged < 1) {
    recommendations.push("Good start. Try to block out 45 minutes for deep work to build momentum.");
  } else {
    recommendations.push("Solid effort today. Maintain this consistency.");
  }

  if (distinctSubjects > 3) {
    recommendations.push("You are juggling many subjects. Consider batching similar tasks to reduce context switching.");
  } else {
    recommendations.push(`Great focus on **${topSubject[0]}**. Deep diving into a single topic helps retention.`);
  }

  recommendations.push("Review your to-do list for tomorrow while today's context is still fresh.");

  // Return Markdown formatted string
  return `### ⚡ Daily Analysis

1. **Time Breakdown**: You logged a total of **${formatDuration(totalSeconds)}**. Your primary focus was **${topSubject[0]}** (${formatDuration(topSubject[1])}).
2. **Focus Score**: **${score}/10**. ${score >= 8 ? 'Excellent productivity flow!' : 'Good steady progress.'}
3. **Recommendations**:
   - ${recommendations[0]}
   - ${recommendations[1]}
   - ${recommendations[2]}
`;
};
