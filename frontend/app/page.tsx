import CourseCatalog from "@/components/CourseCatalog";
import { GraduationCap } from "lucide-react";

/**
 * Home page — Course Catalog.
 */
export default function HomePage() {
  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <header className="bg-white border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent-blue rounded-standard flex items-center justify-center">
              <GraduationCap size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-text-primary tracking-tight">
                AdaptiLearn
              </h1>
              <p className="text-xs text-text-muted">
                AI-Powered Adaptive Learning
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-text-primary">
            Course Catalog
          </h2>
          <p className="text-sm text-text-muted mt-1">
            Choose a course to start your adaptive learning journey.
          </p>
        </div>
        <CourseCatalog />
      </main>
    </div>
  );
}
