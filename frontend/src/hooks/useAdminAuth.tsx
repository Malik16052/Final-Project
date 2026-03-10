import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService, type User } from "@/services/authService";

export const useAdminAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAdminStatus = async () => {
      try {
        if (authService.isAuthenticated()) {
          const currentUser = await authService.getCurrentUser();
          setUser(currentUser);
          const adminStatus = currentUser.role === 'admin' || currentUser.roles?.includes('admin') || false;
          setIsAdmin(adminStatus);
        } else {
          setUser(null);
          setIsAdmin(false);
        }
      } catch (error) {
        console.error('Failed to check admin status:', error);
        setUser(null);
        setIsAdmin(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAdminStatus();
  }, []);

  const signOut = async () => {
    authService.logout();
    setUser(null);
    setIsAdmin(false);
    navigate("/admin/login");
  };

  return { user, isAdmin, isLoading, signOut };
};
