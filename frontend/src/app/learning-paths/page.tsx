'use client';

import React from 'react';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { LearningPathInterface } from '@/components/learning-paths/LearningPathInterface';

export default function LearningPathsPage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <LearningPathInterface />
      </div>
    </ProtectedRoute>
  );
}
