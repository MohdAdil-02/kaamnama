import { useAuthStore } from '../store/authStore';
import { authApi } from '../services/authApi';

async function signOut() {
  const { refreshToken, logout } = useAuthStore.getState();
  try {
    if (refreshToken) await authApi.logout(refreshToken);
  } catch {
    // The device must still sign out when the API is unreachable.
  } finally {
    logout();
  }
}

export default function useAuth() {
  const { token, user, setSession, setUser, logout } = useAuthStore();
  return { token, user, role: user?.role, isAuthenticated: !!token, setSession, setUser, logout, signOut };
}
