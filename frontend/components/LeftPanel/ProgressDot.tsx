"use client";

interface ProgressDotProps {
  status: "locked" | "in-progress" | "completed";
}

/**
 * Visual completion indicator dot for chapter progress.
 * Gray = locked, Yellow = in-progress, Green = completed.
 */
export default function ProgressDot({ status }: ProgressDotProps) {
  const colorMap = {
    locked: "bg-gray-300",
    "in-progress": "bg-warning-orange",
    completed: "bg-success-green",
  };

  const labelMap = {
    locked: "Locked",
    "in-progress": "In Progress",
    completed: "Completed",
  };

  return (
    <span
      className={`inline-block w-2.5 h-2.5 rounded-full ${colorMap[status]} shrink-0`}
      title={labelMap[status]}
      aria-label={labelMap[status]}
    />
  );
}
