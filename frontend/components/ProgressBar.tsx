"use client";

interface ProgressBarProps {
  completed: number;
  total: number;
}

/**
 * Top progress indicator bar showing course completion percentage.
 */
export default function ProgressBar({ completed, total }: ProgressBarProps) {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-medium text-text-secondary">
          Course Progress
        </span>
        <span className="text-xs font-semibold text-text-primary">
          {completed}/{total} chapters · {percentage}%
        </span>
      </div>
      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-accent-blue rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
