import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, User, Mail, Calendar, Edit2, Save, Eye, EyeOff, FileText, BookOpen, Trash2, Lock, Settings, LogOut, Upload, X } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { usersService } from "@/services/usersService";
import { mediaService } from "@/services/mediaService";
import { getMediaUrl } from "@/lib/utils/mediaUrl";

const Profile = () => {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [profile, setProfile] = useState({
    full_name: '',
    bio: '',
    avatar_url: '',
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    
    try {
      const userData = await usersService.getMe();
      setProfile({
        full_name: userData.fullName || '',
        bio: userData.bio || '',
        avatar_url: userData.avatarUrl || '',
      });
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);

    try {
      // Only send fields that have values
      const updateData: { fullName?: string; bio?: string; avatarUrl?: string } = {};
      
      if (profile.full_name && profile.full_name.trim()) {
        updateData.fullName = profile.full_name.trim();
      }
      
      if (profile.bio !== undefined) {
        updateData.bio = profile.bio.trim() || undefined;
      }
      
      if (profile.avatar_url !== undefined) {
        updateData.avatarUrl = profile.avatar_url.trim() || undefined;
      }

      await usersService.updateMe(updateData);
      toast({
        title: "Profil yeniləndi",
        description: "Dəyişikliklər uğurla saxlanıldı.",
      });
      setIsEditing(false);
      fetchProfile();
    } catch (error: any) {
      console.error('Profile update error:', error);
      const errorMessage = error.message || error.response?.data?.message || "Profil yenilənmədi. Yenidən cəhd edin.";
      toast({
        title: "Xəta",
        description: errorMessage,
        variant: "destructive",
      });
    }

    setIsSaving(false);
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        title: "Xəta",
        description: "Yeni şifrələr uyğun gəlmir",
        variant: "destructive",
      });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast({
        title: "Xəta",
        description: "Şifrə minimum 6 simvol olmalıdır",
        variant: "destructive",
      });
      return;
    }

    setIsChangingPassword(true);

    try {
      await usersService.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      toast({
        title: "Uğurlu",
        description: "Şifrəniz dəyişdirildi",
      });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      toast({
        title: "Xəta",
        description: error.message || "Şifrə dəyişdirilə bilmədi",
        variant: "destructive",
      });
    }

    setIsChangingPassword(false);
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== "SİL") {
      toast({
        title: "Xəta",
        description: "Təsdiq üçün 'SİL' yazın",
        variant: "destructive",
      });
      return;
    }

    setIsDeleting(true);

    try {
      await usersService.deleteMe();
      await signOut();
      toast({
        title: "Hesab silindi",
        description: "Hesabınız uğurla silindi",
      });
      navigate('/');
    } catch (error: any) {
      console.error('Account deletion error:', error);
      toast({
        title: "Xəta",
        description: error.message || "Hesab silinə bilmədi. Yenidən cəhd edin.",
        variant: "destructive",
      });
      setIsDeleting(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  if (loading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12 text-center">
          <p>Yüklənir...</p>
        </div>
      </Layout>
    );
  }

  if (!user) {
    return null;
  }

  const stats = [
    { icon: Eye, label: "Baxış", value: "1,234" },
    { icon: FileText, label: "Oxunan məqalə", value: "56" },
    { icon: BookOpen, label: "Bitirən kurs", value: "8" },
  ];

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero py-12 lg:py-16">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm text-primary-foreground/70 mb-6">
            <Link to="/" className="hover:text-primary-foreground">Ana Səhifə</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-primary-foreground">Profil</span>
          </nav>
          <div className="flex items-center gap-6">
            <Avatar className="h-24 w-24 border-4 border-primary-foreground/20">
              <AvatarImage src={getMediaUrl(profile.avatar_url)} />
              <AvatarFallback className="bg-primary-foreground text-primary text-2xl">
                {profile.full_name?.charAt(0) || user.email?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="font-heading text-2xl md:text-3xl font-bold text-primary-foreground">
                {profile.full_name || 'İstifadəçi'}
              </h1>
              <p className="text-primary-foreground/70">{user.email}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-8 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary mb-2">
                  <stat.icon className="h-5 w-5" />
                </div>
                <div className="font-heading text-2xl font-bold text-foreground">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Profile Tabs */}
      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <Tabs defaultValue="profile" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="profile" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Profil
                </TabsTrigger>
                <TabsTrigger value="security" className="flex items-center gap-2">
                  <Lock className="h-4 w-4" />
                  Təhlükəsizlik
                </TabsTrigger>
                <TabsTrigger value="settings" className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Tənzimləmələr
                </TabsTrigger>
              </TabsList>

              {/* Profile Tab */}
              <TabsContent value="profile">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Profil Məlumatları</CardTitle>
                        <CardDescription>Şəxsi məlumatlarınızı yeniləyin</CardDescription>
                      </div>
                      {isEditing ? (
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => setIsEditing(false)}>
                            Ləğv et
                          </Button>
                          <Button size="sm" onClick={handleSave} disabled={isSaving}>
                            <Save className="h-4 w-4 mr-2" />
                            {isSaving ? 'Saxlanılır...' : 'Saxla'}
                          </Button>
                        </div>
                      ) : (
                        <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                          <Edit2 className="h-4 w-4 mr-2" />
                          Redaktə et
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="email">E-poçt</Label>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        <span>{user.email}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="created">Qeydiyyat tarixi</Label>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>
                          {user.createdAt 
                            ? new Date(user.createdAt).toLocaleDateString('az-AZ', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })
                            : '—'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="full_name">Ad Soyad</Label>
                      {isEditing ? (
                        <Input
                          id="full_name"
                          value={profile.full_name}
                          onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                          placeholder="Adınızı daxil edin"
                        />
                      ) : (
                        <p className="text-foreground">{profile.full_name || '—'}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="avatar_url">Avatar</Label>
                      {isEditing ? (
                        <div className="space-y-4">
                          {/* Avatar Preview */}
                          <div className="flex items-start gap-4">
                            <div className="relative">
                              <Avatar className="h-24 w-24 border-2 border-border">
                                <AvatarImage src={getMediaUrl(profile.avatar_url)} />
                                <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                                  {profile.full_name?.charAt(0) || user.email?.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              {profile.avatar_url && (
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="icon"
                                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                                  onClick={() => {
                                    setProfile({ ...profile, avatar_url: '' });
                                    toast({
                                      title: "Silindi",
                                      description: "Avatar silindi",
                                    });
                                  }}
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                            
                            {/* Upload Button */}
                            <div className="flex-1 space-y-2">
                              <div className="flex items-center gap-2">
                                <Input
                                  type="file"
                                  accept="image/*"
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      // Validate file size (max 5MB)
                                      if (file.size > 5 * 1024 * 1024) {
                                        toast({
                                          title: "Xəta",
                                          description: "Şəkil ölçüsü 5MB-dan böyük ola bilməz",
                                          variant: "destructive",
                                        });
                                        return;
                                      }
                                      
                                      // Validate file type
                                      if (!file.type.startsWith('image/')) {
                                        toast({
                                          title: "Xəta",
                                          description: "Yalnız şəkil faylları yüklənə bilər",
                                          variant: "destructive",
                                        });
                                        return;
                                      }

                                      try {
                                        const result = await mediaService.upload(file);
                                        setProfile({ ...profile, avatar_url: result.url || '' });
                                        toast({
                                          title: "Uğurlu",
                                          description: "Avatar yükləndi",
                                        });
                                      } catch (error: any) {
                                        toast({
                                          title: "Xəta",
                                          description: error.message || "Avatar yüklənə bilmədi",
                                          variant: "destructive",
                                        });
                                      }
                                    }
                                  }}
                                  className="hidden"
                                  id="avatar-upload"
                                />
                                <Label
                                  htmlFor="avatar-upload"
                                  className="cursor-pointer flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                                >
                                  <Upload className="h-4 w-4" />
                                  Şəkil Yüklə
                                </Label>
                              </div>
                              
                              {/* URL Input (Optional) */}
                              <div>
                                <p className="text-xs text-muted-foreground mb-1">
                                  Və ya URL daxil edin:
                                </p>
                                <Input
                                  id="avatar_url"
                                  value={profile.avatar_url}
                                  onChange={(e) => setProfile({ ...profile, avatar_url: e.target.value })}
                                  placeholder="https://example.com/avatar.jpg"
                                  className="text-sm"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3">
                          {profile.avatar_url ? (
                            <Avatar className="h-12 w-12">
                              <AvatarImage src={getMediaUrl(profile.avatar_url)} />
                              <AvatarFallback className="bg-primary/10 text-primary">
                                {profile.full_name?.charAt(0) || user.email?.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                          ) : (
                            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
              <User className="h-6 w-6 text-muted-foreground" />
            </div>
                          )}
                          <p className="text-foreground text-sm">
                            {profile.avatar_url 
                              ? (profile.avatar_url.length > 50 
                                  ? `${profile.avatar_url.substring(0, 50)}...` 
                                  : profile.avatar_url)
                              : 'Avatar yoxdur'}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bio">Haqqımda</Label>
                      {isEditing ? (
                        <Textarea
                          id="bio"
                          value={profile.bio}
                          onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                          placeholder="Özünüz haqqında qısa məlumat..."
                          rows={4}
                        />
                      ) : (
                        <p className="text-foreground">{profile.bio || '—'}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Security Tab */}
              <TabsContent value="security">
                <Card>
                  <CardHeader>
                    <CardTitle>Şifrəni Dəyiş</CardTitle>
                    <CardDescription>Hesabınızın təhlükəsizliyi üçün güclü şifrə istifadə edin</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Cari Şifrə</Label>
                      <div className="relative">
                        <Input
                          id="currentPassword"
                          type={showCurrentPassword ? "text" : "password"}
                          value={passwordData.currentPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                          placeholder="Cari şifrənizi daxil edin"
                          className="pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {showCurrentPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="newPassword">Yeni Şifrə</Label>
                      <div className="relative">
                        <Input
                          id="newPassword"
                          type={showNewPassword ? "text" : "password"}
                          value={passwordData.newPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                          placeholder="Yeni şifrənizi daxil edin"
                          className="pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {showNewPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Yeni Şifrəni Təsdiqlə</Label>
                      <div className="relative">
                        <Input
                          id="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          value={passwordData.confirmPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                          placeholder="Yeni şifrənizi təkrar daxil edin"
                          className="pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <Button 
                      onClick={handleChangePassword} 
                      disabled={isChangingPassword || !passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword}
                    >
                      <Lock className="h-4 w-4 mr-2" />
                      {isChangingPassword ? 'Dəyişdirilir...' : 'Şifrəni Dəyiş'}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Settings Tab */}
              <TabsContent value="settings" className="space-y-6">
                {/* Sign Out Card */}
                <Card>
                  <CardHeader>
                    <CardTitle>Hesabdan Çıxış</CardTitle>
                    <CardDescription>Bu cihazda hesabınızdan çıxış edin</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" onClick={handleSignOut}>
                      <LogOut className="h-4 w-4 mr-2" />
                      Çıxış Et
                    </Button>
                  </CardContent>
                </Card>

                {/* Delete Account Card */}
                <Card className="border-destructive/50">
                  <CardHeader>
                    <CardTitle className="text-destructive">Hesabı Sil</CardTitle>
                    <CardDescription>
                      Hesabınızı silsəniz, bütün məlumatlarınız həmişəlik silinəcək. Bu əməliyyat geri qaytarıla bilməz.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      variant="destructive" 
                      onClick={() => setShowDeleteDialog(true)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Hesabımı Sil
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-destructive">Hesabı Silmək İstəyirsiniz?</AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p>Bu əməliyyat geri qaytarıla bilməz. Hesabınız və bütün məlumatlarınız həmişəlik silinəcək.</p>
              <p className="font-medium">Təsdiq üçün aşağıya <span className="text-destructive font-bold">SİL</span> yazın:</p>
              <Input
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="SİL"
                className="mt-2"
              />
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => { setDeleteConfirmText(""); setShowDeleteDialog(false); }}>
              Ləğv et
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteAccount}
              disabled={deleteConfirmText !== "SİL" || isDeleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeleting ? 'Silinir...' : 'Hesabı Sil'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
};

export default Profile;
