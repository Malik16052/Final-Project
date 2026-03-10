import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService, type User } from "@/services/authService";

export const useAuthorAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthor, setIsAuthor] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuthorStatus = async () => {
      try {
        if (authService.isAuthenticated()) {
          const currentUser = await authService.getCurrentUser();
          setUser(currentUser);
          const authorStatus = currentUser.role === 'author' || currentUser.roles?.includes('author') || false;
          const adminStatus = currentUser.role === 'admin' || currentUser.roles?.includes('admin') || false;
          setIsAuthor(authorStatus || adminStatus);
          setIsAdmin(adminStatus);
        } else {
          setUser(null);
          setIsAuthor(false);
          setIsAdmin(false);
        }
      } catch (error) {
        console.error('Failed to check author status:', error);
        setUser(null);
        setIsAuthor(false);
        setIsAdmin(false);
      } finally {
      setIsLoading(false);
      }
    };

    checkAuthorStatus();
  }, []);

  const signOut = async () => {
    authService.logout();
    setUser(null);
    setIsAuthor(false);
    setIsAdmin(false);
    navigate("/");
  };

  return { user, isAuthor, isAdmin, isLoading, signOut };
};
