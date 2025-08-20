import { vi } from 'vitest';
export const useAuthStore = vi.fn(() => ({
  user: {
    id: '1',
    name: 'Test User',
    email: 'test@example.com',
    role: 'student',
  },
  isAuthenticated: true,
  login: vi.fn(),
  logout: vi.fn(),
}));
