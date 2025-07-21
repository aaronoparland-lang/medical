'use client';

import { EducationalCourseLayout } from '@/components/course/EducationalCourseLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

export default function CoursePage() {
  return (
    <ProtectedRoute>
      <EducationalCourseLayout />
    </ProtectedRoute>
  );
} 