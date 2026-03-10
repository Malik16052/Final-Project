import { createContext, useContext, useEffect, useState, type ReactNode,  } from 'react';
import { authService, type User } from '@/services/authService';

type AppRole = 'admin' | 'author' | 'user';

interface AuthContextType {
  user: User | null;
  session: { user: User } | null;
  loading: boolean;
  roles: AppRole[];
  isAdmin: boolean;
  isAuthor: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [roles, setRoles] = useState<AppRole[]>([]);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      if (authService.isAuthenticated()) {
        const storedUser = authService.getStoredUser();
        if (storedUser) {
          setUser(storedUser);
          updateRoles(storedUser);
        }
        // Try to refresh from server
        try {
          const currentUser = await authService.getCurrentUser();
          setUser(currentUser);
          updateRoles(currentUser);
        } catch (error) {
          console.error('Failed to refresh user:', error);
          // If refresh fails, use stored user or clear if token is invalid
          if (error instanceof Error && error.message.includes('401')) {
            authService.logout();
            setUser(null);
            setRoles([]);
          }
        }
      }
    } catch (error) {
      console.error('Failed to load user:', error);
      // Only logout if it's a critical error, not a network error
      if (error instanceof Error && !error.message.includes('Failed to fetch')) {
        authService.logout();
      }
    } finally {
      setLoading(false);
    }
  };

  const updateRoles = (user: User) => {
    const userRoles: AppRole[] = [];
    if (user.role === 'admin' || user.roles?.includes('admin')) {
      userRoles.push('admin');
    }
    if (user.role === 'author' || user.roles?.includes('author')) {
      userRoles.push('author');
    }
    if (userRoles.length === 0) {
      userRoles.push('user');
    }
    setRoles(userRoles);
  };

  const signIn = async (email: string, password: string) => {
    try {
      const response = await authService.login({ email, password });
      setUser(response.user);
      updateRoles(response.user);
      return { error: null };
    } catch (error: any) {
      return { error: error as Error };
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const response = await authService.register({ email, password, fullName });
      setUser(response.user);
      updateRoles(response.user);
      return { error: null };
    } catch (error: any) {
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    authService.logout();
    setUser(null);
    setRoles([]);
  };

  const isAdmin = roles.includes('admin');
  const isAuthor = roles.includes('author') || isAdmin;
  const session = user ? { user } : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        roles,
        isAdmin,
        isAuthor,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
