"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, ChevronRight, Layers } from "lucide-react";
import { getCourses } from "@/lib/api";
import type { Course } from "@/lib/types";
import toast from "react-hot-toast";

/**
 * Course catalog grid showing all available courses.
 */
export default function CourseCatalog() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      try {
        const data = await getCourses();
        setCourses(data);
      } catch {
        toast.error("Failed to load courses");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white border border-border rounded-card p-6">
            <div className="skeleton h-6 w-3/4 mb-3" />
            <div className="skeleton h-4 w-full mb-2" />
            <div className="skeleton h-4 w-5/6 mb-4" />
            <div className="skeleton h-10 w-full" />
          </div>
        ))}
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="text-center py-16">
        <BookOpen size={48} className="mx-auto text-text-muted mb-4" />
        <h3 className="text-lg font-semibold text-text-primary">No courses available</h3>
        <p className="text-sm text-text-muted mt-1">Check back later for new content.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {courses.map((course) => (
        <div
          key={course.id}
          id={`course-card-${course.id}`}
          className="bg-white border border-border rounded-card p-6 
                     hover:shadow-md hover:border-gray-300 transition-all duration-200
                     flex flex-col"
        >
          {/* Icon */}
          <div className="w-10 h-10 bg-blue-50 rounded-standard flex items-center justify-center mb-4">
            <Layers size={20} className="text-accent-blue" />
          </div>

          {/* Content */}
          <h3 className="text-lg font-bold text-text-primary mb-2">{course.title}</h3>
          <p className="text-sm text-text-secondary leading-relaxed mb-4 flex-1">
            {course.description}
          </p>

          {/* Meta */}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <span className="text-xs text-text-muted flex items-center gap-1">
              <BookOpen size={14} />
              {course.chapter_count} chapters
            </span>
            <button
              onClick={() => router.push(`/course/${course.id}`)}
              className="flex items-center gap-1 px-4 py-2 text-sm font-semibold
                         text-accent-blue hover:bg-blue-50 rounded-standard
                         transition-colors duration-200"
            >
              Start Learning
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
