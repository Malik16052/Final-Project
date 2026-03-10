import { createContext, useContext, useEffect, useState, type ReactNode,  } from 'react';
import { authService, type User,  } from '@/services/authService';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  hasRole: (role: string) => boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function ApiAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      if (authService.isAuthenticated()) {
        const storedUser = authService.getStoredUser();
        if (storedUser) {
          setUser(storedUser);
        }
        // Try to refresh from server
        try {
          const currentUser = await authService.getCurrentUser();
          setUser(currentUser);
        } catch (error) {
          // If refresh fails, use stored user
          console.error('Failed to refresh user:', error);
        }
      }
    } catch (error) {
      console.error('Failed to load user:', error);
      authService.logout();
    } finally {
      setLoading(false);
    }
  }

  async function login(email: string, password: string) {
    try {
      const response = await authService.login({ email, password });
      setUser(response.user);
      toast.success('Uğurla daxil oldunuz!');
    } catch (error: any) {
      toast.error(error.message || 'Giriş uğursuz oldu');
      throw error;
    }
  }

  async function register(email: string, password: string, fullName?: string) {
    try {
      const response = await authService.register({ email, password, fullName: fullName || '' });
      setUser(response.user);
      toast.success('Qeydiyyat uğurla tamamlandı!');
    } catch (error: any) {
      toast.error(error.message || 'Qeydiyyat uğursuz oldu');
      throw error;
    }
  }

  function logout() {
    authService.logout();
    setUser(null);
    toast.info('Çıxış etdiniz');
  }

  async function refreshUser() {
    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  }

  function hasRole(role: string): boolean {
    return user?.roles?.includes(role) || false;
  }

  const value: AuthContextType = {
    user,
    loading,
    login,
    register,
    logout,
    refreshUser,
    hasRole,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useApiAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useApiAuth must be used within ApiAuthProvider');
  }
  return context;
}



