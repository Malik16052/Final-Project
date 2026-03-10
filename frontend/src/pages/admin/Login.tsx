import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { useToast } from "@/hooks/use-toast";
import { authService } from "@/services/authService";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Shield } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Düzgün email daxil edin"),
  password: z.string().min(6, "Şifrə minimum 6 simvol olmalıdır"),
});

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.get("error") === "forbidden") {
      toast({
        title: "Giriş qadağandır",
        description: "Bu bölməyə giriş yalnız adminlər üçündür.",
        variant: "destructive",
      });
    }
  }, [searchParams, toast]);

  useEffect(() => {
    const checkAuth = async () => {
      if (authService.isAuthenticated()) {
        try {
          const user = await authService.getCurrentUser();
          if (user.role === 'admin' || user.roles?.includes('admin')) {
            navigate("/admin");
          }
        } catch (error) {
          console.error('Failed to check auth:', error);
        }
      }
    };
    checkAuth();
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      loginSchema.parse({ email, password });
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: { email?: string; password?: string } = {};
        (error.issues ?? []).forEach((err) => {
          if (err.path?.[0] === "email") fieldErrors.email = err.message;
          if (err.path?.[0] === "password") fieldErrors.password = err.message;
        });
        setErrors(fieldErrors);
      }
      return;
    }

    setIsLoading(true);

    try {
      const response = await authService.login({ email, password });
      
      if (response.user.role !== 'admin' && !response.user.roles?.includes('admin')) {
        authService.logout();
        toast({
          title: "Giriş qadağandır",
          description: "Bu bölməyə giriş yalnız adminlər üçündür.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }

      toast({
        title: "Uğurlu giriş",
        description: "Admin panelinə xoş gəldiniz!",
      });
      navigate("/admin");
    } catch (error: any) {
      let errorMessage = "Email və ya şifrə yanlışdır";
      
      if (error.message?.includes('qoşula bilmədi') || error.message?.includes('Failed to fetch')) {
        errorMessage = "Backend API-ə qoşula bilmədi. Zəhmət olmasa backend-in işlədiyini yoxlayın.";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: "Giriş xətası",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-card rounded-2xl shadow-card p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary mb-4">
              <Shield className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="font-heading text-2xl font-bold text-foreground">Admin Girişi</h1>
            <p className="text-muted-foreground mt-2">RTXP İdarəetmə Paneli</p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className={errors.email ? "border-destructive" : ""}
                autoComplete="username"
              />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Şifrə</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={errors.password ? "border-destructive pr-10" : "pr-10"}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                  aria-label={showPassword ? "Şifrəni gizlət" : "Şifrəni göstər"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password}</p>
              )}
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
              {isLoading ? "Giriş edilir..." : "Daxil ol"}
            </Button>
          </form>

          {/* Back link */}
          <div className="mt-6 text-center">
            <a href="/" className="text-sm text-muted-foreground hover:text-primary">
              ← Ana səhifəyə qayıt
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
