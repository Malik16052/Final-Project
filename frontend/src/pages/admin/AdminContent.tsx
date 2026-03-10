import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, X, Eye, FileText, Newspaper, BookOpen, Trash2 } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { articlesService } from "@/services/articlesService";
import { newsService } from "@/services/newsService";
import { lessonsService } from "@/services/lessonsService";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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

type ContentType = 'all' | 'article' | 'news' | 'course';
type ContentStatus = 'all' | 'pending' | 'published';

const AdminContent = () => {
  const [typeFilter, setTypeFilter] = useState<ContentType>('all');
  const [statusFilter, setStatusFilter] = useState<ContentStatus>('pending');
  const [selectedContent, setSelectedContent] = useState<any>(null);
  const [deleteContent, setDeleteContent] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: content = [], isLoading } = useQuery({
    queryKey: ['admin-content', typeFilter, statusFilter],
    queryFn: async () => {
      const items: any[] = [];

      const fetchArticles = async () => {
        const result = await articlesService.getAll(1, 1000);
        let filtered = result.items;
        if (statusFilter === 'pending') filtered = filtered.filter(item => !item.isPublished);
        else if (statusFilter === 'published') filtered = filtered.filter(item => item.isPublished);
        return filtered.map(item => ({ ...item, type: 'article', created_at: item.createdAt, is_published: item.isPublished }));
      };

      const fetchNews = async () => {
        const result = await newsService.getAll(1, 1000);
        let filtered = result.items;
        if (statusFilter === 'pending') filtered = filtered.filter(item => !item.isPublished);
        else if (statusFilter === 'published') filtered = filtered.filter(item => item.isPublished);
        return filtered.map(item => ({ ...item, type: 'news', created_at: item.createdAt, is_published: item.isPublished }));
      };

      const fetchCourses = async () => {
        const result = await lessonsService.getAll(1, 1000);
        let filtered = result.items;
        if (statusFilter === 'pending') filtered = filtered.filter(item => !item.isPublished);
        else if (statusFilter === 'published') filtered = filtered.filter(item => item.isPublished);
        return filtered.map(item => ({ ...item, type: 'course', created_at: item.createdAt, is_published: item.isPublished }));
      };

      if (typeFilter === 'all' || typeFilter === 'article') {
        items.push(...await fetchArticles());
      }
      if (typeFilter === 'all' || typeFilter === 'news') {
        items.push(...await fetchNews());
      }
      if (typeFilter === 'all' || typeFilter === 'course') {
        items.push(...await fetchCourses());
      }

      return items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
  });

  const updatePublishMutation = useMutation({
    mutationFn: async ({ id, type, publish }: { id: string; type: string; publish: boolean }) => {
      if (type === 'article') {
        await articlesService.publish(id, publish);
      } else if (type === 'news') {
        await newsService.publish(id, publish);
      } else if (type === 'course') {
        await lessonsService.publish(id, publish);
      }
    },
    onSuccess: (_, { publish }) => {
      queryClient.invalidateQueries({ queryKey: ['admin-content'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast({
        title: publish ? "Kontent dərc edildi" : "Kontent dərcdan çıxarıldı",
      });
      setSelectedContent(null);
    },
    onError: () => {
      toast({
        title: "Xəta",
        description: "Əməliyyat uğursuz oldu",
        variant: "destructive",
      });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async ({ id, type }: { id: string; type: string }) => {
      if (type === 'article') {
        await articlesService.delete(id);
      } else if (type === 'news') {
        await newsService.delete(id);
      } else if (type === 'course') {
        await lessonsService.delete(id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-content'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast({
        title: "Uğurlu",
        description: "Kontent silindi",
      });
      setDeleteContent(null);
    },
    onError: (error: any) => {
      toast({
        title: "Xəta",
        description: error.message || "Kontent silinə bilmədi",
        variant: "destructive",
      });
    }
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('az-AZ', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'article': return <FileText className="h-4 w-4" />;
      case 'news': return <Newspaper className="h-4 w-4" />;
      case 'course': return <BookOpen className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'article': return 'Məqalə';
      case 'news': return 'Xəbər';
      case 'course': return 'Dərs';
      default: return type;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <CardTitle>Kontent İdarəetməsi</CardTitle>
              <div className="flex gap-2">
                <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as ContentType)}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Tip" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Hamısı</SelectItem>
                    <SelectItem value="article">Məqalələr</SelectItem>
                    <SelectItem value="news">Xəbərlər</SelectItem>
                    <SelectItem value="course">Dərslər</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as ContentStatus)}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Hamısı</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="published">Dərc edilmiş</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : (
              <div className="rounded-lg border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Başlıq</TableHead>
                      <TableHead>Tip</TableHead>
                      <TableHead>Kateqoriya</TableHead>
                      <TableHead>Tarix</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Əməliyyatlar</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {content.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          Kontent tapılmadı
                        </TableCell>
                      </TableRow>
                    ) : (
                      content.map((item: any) => (
                        <TableRow key={`${item.type}-${item.id}`}>
                          <TableCell>
                            <p className="font-medium line-clamp-1 max-w-xs">{item.title}</p>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="gap-1">
                              {getTypeIcon(item.type)}
                              {getTypeLabel(item.type)}
                            </Badge>
                          </TableCell>
                          <TableCell>{item.category || '-'}</TableCell>
                          <TableCell>{formatDate(item.created_at)}</TableCell>
                          <TableCell>
                            {item.is_published ? (
                              <Badge className="bg-green-500">Dərc edilib</Badge>
                            ) : (
                              <Badge variant="outline" className="text-orange-500 border-orange-500">Pending</Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedContent(item)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              {!item.is_published ? (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-green-500 border-green-500 hover:bg-green-500 hover:text-white"
                                  onClick={() => updatePublishMutation.mutate({ 
                                    id: item.id, 
                                    type: item.type,
                                    publish: true
                                  })}
                                  disabled={updatePublishMutation.isPending}
                                >
                                  <Check className="h-4 w-4" />
                                </Button>
                              ) : (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-red-500 border-red-500 hover:bg-red-500 hover:text-white"
                                  onClick={() => updatePublishMutation.mutate({ 
                                    id: item.id, 
                                    type: item.type,
                                    publish: false
                                  })}
                                  disabled={updatePublishMutation.isPending}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:text-destructive"
                                onClick={() => setDeleteContent(item)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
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

      {/* Detail Dialog */}
      <Dialog open={!!selectedContent} onOpenChange={() => setSelectedContent(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedContent?.title}</DialogTitle>
            <DialogDescription>
              {getTypeLabel(selectedContent?.type)} • {selectedContent?.category}
            </DialogDescription>
          </DialogHeader>
          {selectedContent && (
            <div className="space-y-4">
              {selectedContent.coverImageUrl && (
                <img 
                  src={selectedContent.coverImageUrl} 
                  alt={selectedContent.title}
                  className="w-full h-48 object-cover rounded-lg"
                />
              )}
              
              {(selectedContent.excerpt || selectedContent.description) && (
                <div>
                  <h4 className="font-medium mb-1">Açıqlama:</h4>
                  <p className="text-muted-foreground">{selectedContent.excerpt || selectedContent.description}</p>
                </div>
              )}
              
              {selectedContent.content && (
                <div>
                  <h4 className="font-medium mb-1">Məzmun:</h4>
                  <div 
                    className="prose prose-sm max-w-none text-muted-foreground"
                    dangerouslySetInnerHTML={{ __html: selectedContent.content.slice(0, 500) + '...' }}
                  />
                </div>
              )}

              <div className="flex gap-2 pt-4">
                {!selectedContent.is_published ? (
                  <Button
                    className="flex-1 bg-green-500 hover:bg-green-600"
                    onClick={() => updatePublishMutation.mutate({ 
                      id: selectedContent.id, 
                      type: selectedContent.type,
                      publish: true
                    })}
                    disabled={updatePublishMutation.isPending}
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Dərc et
                  </Button>
                ) : (
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={() => updatePublishMutation.mutate({ 
                      id: selectedContent.id, 
                      type: selectedContent.type,
                      publish: false
                    })}
                    disabled={updatePublishMutation.isPending}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Dərcdan çıxar
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteContent} onOpenChange={() => setDeleteContent(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Kontenti silmək istəyirsiniz?</AlertDialogTitle>
            <AlertDialogDescription>
              Bu əməliyyat geri qaytarıla bilməz. Kontent həmişəlik silinəcək.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Ləğv et</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                if (deleteContent) {
                  deleteMutation.mutate({ id: deleteContent.id, type: deleteContent.type });
                }
              }}
              className="bg-destructive hover:bg-destructive/90"
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Silinir..." : "Sil"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
};

export default AdminContent;
