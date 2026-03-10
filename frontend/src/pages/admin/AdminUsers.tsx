import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Shield, ShieldOff, User, Plus, Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { useToast } from "@/hooks/use-toast";
import { adminService } from "@/services/adminService";
import { authService } from "@/services/authService";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const AdminUsers = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [newUserData, setNewUserData] = useState({ email: "", password: "", full_name: "", role: "user" });
  const [editUserData, setEditUserData] = useState({ full_name: "", email: "" });
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: usersData, isLoading } = useQuery({
    queryKey: ['admin-users', searchQuery],
    queryFn: async () => {
      return await adminService.getAllUsers(1, 100, searchQuery || undefined);
    }
  });

  const users = usersData?.items || [];

  const blockMutation = useMutation({
    mutationFn: async ({ userId, block }: { userId: string; block: boolean }) => {
      if (block) {
        await adminService.blockUser(userId);
      } else {
        await adminService.unblockUser(userId);
      }
    },
    onSuccess: (_, { block }) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast({
        title: block ? "İstifadəçi bloklandı" : "İstifadəçi blokdan çıxarıldı",
      });
    },
    onError: () => {
      toast({ title: "Xəta", description: "Əməliyyat uğursuz oldu", variant: "destructive" });
    }
  });

  const roleMutation = useMutation({
    mutationFn: async ({ userId, newRole }: { userId: string; newRole: 'admin' | 'author' | 'user' }) => {
      await adminService.updateUserRole(userId, newRole);
    },
    onSuccess: (_, { newRole }) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      const roleLabel = newRole === 'author' ? 'Müəllif' : newRole === 'admin' ? 'Admin' : 'İstifadəçi';
      toast({ title: "Rol dəyişdirildi", description: `İstifadəçiyə ${roleLabel} rolu verildi` });
    },
    onError: (error: any) => {
      console.error('Role update error:', error);
      toast({ 
        title: "Xəta", 
        description: error.message || "Rol dəyişdirilə bilmədi", 
        variant: "destructive" 
      });
    }
  });

  const createUserMutation = useMutation({
    mutationFn: async (data: typeof newUserData) => {
      // Backend'de user create endpoint'i yok
      // TODO: Backend'de /api/admin/users endpoint'i eklenmeli
      await authService.register({
        email: data.email,
        password: data.password,
        fullName: data.full_name,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setShowAddDialog(false);
      setNewUserData({ email: "", password: "", full_name: "", role: "user" });
      setShowPassword(false);
      toast({ title: "Uğurlu", description: "Yeni istifadəçi yaradıldı" });
    },
    onError: (error: any) => {
      toast({ title: "Xəta", description: error.message || "İstifadəçi yaradıla bilmədi", variant: "destructive" });
    }
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ userId, data }: { userId: string; data: typeof editUserData }) => {
      await adminService.updateUser(userId, { fullName: data.full_name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setShowEditDialog(false);
      setSelectedUser(null);
      toast({ title: "Uğurlu", description: "İstifadəçi yeniləndi" });
    },
    onError: () => {
      toast({ title: "Xəta", description: "İstifadəçi yenilənə bilmədi", variant: "destructive" });
    }
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      await adminService.deleteUser(userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setShowDeleteDialog(false);
      setSelectedUser(null);
      toast({ title: "Uğurlu", description: "İstifadəçi silindi" });
    },
    onError: () => {
      toast({ title: "Xəta", description: "İstifadəçi silinə bilmədi", variant: "destructive" });
    }
  });

  const openEditDialog = (user: any) => {
    setSelectedUser(user);
    setEditUserData({ full_name: user.fullName || "", email: user.email });
    setShowEditDialog(true);
  };

  const openDeleteDialog = (user: any) => {
    setSelectedUser(user);
    setShowDeleteDialog(true);
  };

  const filteredUsers = users.filter((user: any) => 
    user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.fullName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('az-AZ', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const getRoleBadge = (role: string) => {
    if (role === 'admin') return <Badge className="bg-red-500">Admin</Badge>;
    if (role === 'author') return <Badge className="bg-blue-500">Müəllif</Badge>;
    return <Badge variant="secondary">İstifadəçi</Badge>;
  };

  const getCurrentRole = (role: string) => {
    return role || 'user';
  };

  const handleRoleChange = (userId: string, newRole: string, currentRole: string) => {
    if (currentRole === 'admin') {
      toast({ title: "İcazə yoxdur", description: "Admin rolunu dəyişmək olmaz", variant: "destructive" });
      return;
    }
    roleMutation.mutate({ userId, newRole: newRole as 'admin' | 'author' | 'user' });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <CardTitle>İstifadəçilər</CardTitle>
              <div className="flex items-center gap-3">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Email və ya ad axtar..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button onClick={() => {
                  setShowAddDialog(true);
                  setShowPassword(false);
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Əlavə et
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : (
              <div className="rounded-lg border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>İstifadəçi</TableHead>
                      <TableHead>Rol</TableHead>
                      <TableHead>Rol Dəyiş</TableHead>
                      <TableHead>Qeydiyyat</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Əməliyyatlar</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          İstifadəçi tapılmadı
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                <User className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <p className="font-medium">{user.fullName || 'Adsız'}</p>
                                <p className="text-sm text-muted-foreground">{user.email}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{getRoleBadge(user.role || 'user')}</TableCell>
                          <TableCell>
                            {user.role !== 'admin' ? (
                              <Select
                                value={getCurrentRole(user.role || 'user')}
                                onValueChange={(value) => handleRoleChange(user.id, value, user.role || 'user')}
                                disabled={roleMutation.isPending}
                              >
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="user">İstifadəçi</SelectItem>
                                  <SelectItem value="author">Müəllif</SelectItem>
                                  <SelectItem value="admin">Admin</SelectItem>
                                </SelectContent>
                              </Select>
                            ) : (
                              <span className="text-muted-foreground text-sm">—</span>
                            )}
                          </TableCell>
                          <TableCell>{formatDate(user.createdAt)}</TableCell>
                          <TableCell>
                            {user.isBlocked ? (
                              <Badge variant="destructive">Bloklanıb</Badge>
                            ) : (
                              <Badge variant="outline" className="text-green-500 border-green-500">Aktiv</Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => openEditDialog(user)}>
                                <Pencil className="h-4 w-4" />
                              </Button>
                              {user.role !== 'admin' && (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive hover:text-destructive"
                                    onClick={() => openDeleteDialog(user)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant={user.isBlocked ? "outline" : "destructive"}
                                    size="sm"
                                    onClick={() => blockMutation.mutate({ userId: user.id, block: !user.isBlocked })}
                                    disabled={blockMutation.isPending}
                                  >
                                    {user.isBlocked ? (
                                      <><Shield className="h-4 w-4 mr-1" />Blokdan çıxar</>
                                    ) : (
                                      <><ShieldOff className="h-4 w-4 mr-1" />Blokla</>
                                    )}
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add User Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yeni İstifadəçi Əlavə Et</DialogTitle>
            <DialogDescription>Yeni istifadəçi yaratmaq üçün məlumatları doldurun</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Ad Soyad</Label>
              <Input
                value={newUserData.full_name}
                onChange={(e) => setNewUserData({ ...newUserData, full_name: e.target.value })}
                placeholder="Ad Soyad"
              />
            </div>
            <div className="space-y-2">
              <Label>Email *</Label>
              <Input
                type="email"
                value={newUserData.email}
                onChange={(e) => setNewUserData({ ...newUserData, email: e.target.value })}
                placeholder="email@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label>Şifrə *</Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={newUserData.password}
                  onChange={(e) => setNewUserData({ ...newUserData, password: e.target.value })}
                  placeholder="Minimum 6 simvol"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Rol</Label>
              <Select value={newUserData.role} onValueChange={(v) => setNewUserData({ ...newUserData, role: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">İstifadəçi</SelectItem>
                  <SelectItem value="author">Müəllif</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Ləğv et</Button>
            <Button 
              onClick={() => createUserMutation.mutate(newUserData)}
              disabled={createUserMutation.isPending || !newUserData.email || !newUserData.password}
            >
              {createUserMutation.isPending ? "Yaradılır..." : "Yarat"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>İstifadəçini Düzəlt</DialogTitle>
            <DialogDescription>İstifadəçi məlumatlarını yeniləyin</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Ad Soyad</Label>
              <Input
                value={editUserData.full_name}
                onChange={(e) => setEditUserData({ ...editUserData, full_name: e.target.value })}
                placeholder="Ad Soyad"
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={editUserData.email}
                onChange={(e) => setEditUserData({ ...editUserData, email: e.target.value })}
                placeholder="email@example.com"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>Ləğv et</Button>
            <Button 
              onClick={() => selectedUser && updateUserMutation.mutate({ userId: selectedUser.id, data: editUserData })}
              disabled={updateUserMutation.isPending}
            >
              {updateUserMutation.isPending ? "Saxlanılır..." : "Saxla"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete User Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>İstifadəçini silmək istəyirsiniz?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{selectedUser?.email}</strong> istifadəçisi həmişəlik silinəcək. Bu əməliyyat geri qaytarıla bilməz.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Ləğv et</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => selectedUser && deleteUserMutation.mutate(selectedUser.id)}
              className="bg-destructive hover:bg-destructive/90"
            >
              {deleteUserMutation.isPending ? "Silinir..." : "Sil"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
};

export default AdminUsers;
