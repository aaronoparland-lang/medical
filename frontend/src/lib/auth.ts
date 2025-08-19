// Simple client-safe token accessor. In a real app, use next-auth session.
export async function getAuthToken(): Promise<string | null> {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const token = window.localStorage.getItem('auth_token');
    return token;
  } catch {
    return null;
  }
}

