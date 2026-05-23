"use client";

import { Lock } from "lucide-react";

/**
 * Lock overlay component displayed on locked chapters.
 */
export default function ChapterLock() {
  return (
    <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10 rounded-card">
      <div className="text-center">
        <Lock size={32} className="mx-auto text-text-muted mb-2" />
        <p className="text-sm font-medium text-text-muted">
          Complete previous chapter to unlock
        </p>
      </div>
    </div>
  );
}
