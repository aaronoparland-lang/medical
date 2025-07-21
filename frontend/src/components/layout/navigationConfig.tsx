import { Home, BookOpen, Calendar, Target, Award, Users, BarChart3 } from 'lucide-react';

const navigationConfig = [
  { label: 'Dashboard', href: '/dashboard', icon: BarChart3 },
  { label: 'Courses', href: '/courses', icon: BookOpen },
  { label: 'Schedule', href: '/schedule', icon: Calendar },
  { label: 'Goals', href: '/goals', icon: Target },
  { label: 'Achievements', href: '/achievements', icon: Award },
  { label: 'Study Groups', href: '/study-groups', icon: Users },
];

export default navigationConfig; 