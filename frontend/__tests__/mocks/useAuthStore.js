export const useAuthStore = jest.fn(() => ({
  user: {
    id: '1',
    name: 'Test User',
    email: 'test@example.com',
    role: 'student',
  },
  isAuthenticated: true,
  login: jest.fn(),
  logout: jest.fn(),
}));
