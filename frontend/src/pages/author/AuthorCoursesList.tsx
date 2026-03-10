import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { lessonsService } from "@/services/lessonsService";
import { useAuthorAuth } from "@/hooks/useAuthorAuth";

const AuthorCoursesList = () => {
  const { user } = useAuthorAuth();
  const { toast } = useToast();
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => { if (user) fetchCourses(); }, [user]);

  const fetchCourses = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const result = await lessonsService.getPublished(1, 1000);
      const filtered = result.items.filter((item: any) => item.authorId === user.id || item.authorName === user.fullName);
      setCourses(filtered);
    } catch (error: any) {
      toast({ title: "Xəta", description: error.message || "Dərslər yüklənə bilmədi", variant: "destructive" });
    }
    setIsLoading(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await lessonsService.delete(deleteId);
      toast({ title: "Uğurlu", description: "Dərs silindi" });
      fetchCourses();
    } catch (error: any) {
      toast({ title: "Xəta", description: error.message || "Dərs silinə bilmədi", variant: "destructive" });
    }
    setDeleteId(null);
  };

  const formatDate = (date: string) => new Date(date).toLocaleDateString('az-AZ', { year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-heading text-2xl font-bold">Dərslər</h1><p className="text-muted-foreground">Dərslərinizi idarə edin</p></div>
        <Button asChild><Link to="/author/courses/new"><Plus className="h-4 w-4 mr-2" />Yeni Dərs</Link></Button>
      </div>
      <Card>
        <CardHeader><CardTitle>Dərslərim ({courses.length})</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? <div className="text-center py-8 text-muted-foreground">Yüklənir...</div> : courses.length === 0 ? <div className="text-center py-8 text-muted-foreground">Hələ heç bir dərs yazmamısınız</div> : (
            <Table>
              <TableHeader><TableRow><TableHead>Başlıq</TableHead><TableHead>Tip</TableHead><TableHead>Status</TableHead><TableHead>Baxış</TableHead><TableHead>Tarix</TableHead><TableHead className="text-right">Əməliyyatlar</TableHead></TableRow></TableHeader>
              <TableBody>
                {courses.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium max-w-[200px] truncate">{item.title}</TableCell>
                    <TableCell>{item.type || '-'}</TableCell>
                    <TableCell><span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${item.isPublished ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>{item.isPublished ? <><Eye className="h-3 w-3" />Dərc edilib</> : <><EyeOff className="h-3 w-3" />Gözləyir</>}</span></TableCell>
                    <TableCell>{item.views || 0}</TableCell>
                    <TableCell>{formatDate(item.createdAt)}</TableCell>
                    <TableCell className="text-right"><div className="flex items-center justify-end gap-2"><Button variant="ghost" size="icon" asChild><Link to={`/author/courses/${item.slug || item.id}/edit`}><Pencil className="h-4 w-4" /></Link></Button><Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => setDeleteId(item.id)}><Trash2 className="h-4 w-4" /></Button></div></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Dərsi silmək istəyirsiniz?</AlertDialogTitle><AlertDialogDescription>Bu əməliyyat geri qaytarıla bilməz.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Ləğv et</AlertDialogCancel><AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Sil</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    </div>
  );
};

export default AuthorCoursesList;
