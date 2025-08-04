// app/dashboard/page.tsx
import { MedicalEducationDashboard } from '@/components/dashboard/MedicalEducationDashboard';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <MedicalEducationDashboard />
    </ProtectedRoute>
  );
}
