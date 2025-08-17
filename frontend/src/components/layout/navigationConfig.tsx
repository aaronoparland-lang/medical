import { Home, BookOpen, Calendar, Target, Award, Users, BarChart3, Zap, Route } from 'lucide-react';

const navigationConfig = [
  { label: 'Dashboard', href: '/dashboard', icon: BarChart3, description: 'Your learning overview' },
  { label: 'Courses', href: '/courses', icon: BookOpen, description: 'Browse available courses' },
  { label: 'Learning Paths', href: '/learning-paths', icon: Route, description: 'Structured learning journeys' },
  { 
    label: 'AI Tutor', 
    href: '/ai-tutor', 
    icon: Zap, 
    highlight: true, 
    description: 'Get personalized AI assistance',
    beta: true 
  },
  { label: 'Study Planner', href: '/planner', icon: Calendar, description: 'Organize your study schedule' },
  { label: 'Progress Tracking', href: '/progress', icon: Target, description: 'Monitor your achievements' },
  { label: 'Certifications', href: '/certifications', icon: Award, description: 'Earn medical certifications' },
  { 
    label: 'Community', 
    href: '/community', 
    icon: Users, 
    description: 'Connect with peers',
    features: ['Study Groups', 'Discussion Forums', 'Expert Q&A']
  },
];

export default navigationConfig;
