import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, X, User, ExternalLink } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { adminService } from "@/services/adminService";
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
import { useState } from "react";

const AdminAuthorRequests = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedRequest, setSelectedRequest] = useState<any>(null);

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['admin-author-requests'],
    queryFn: async () => {
      const result = await adminService.getAuthorRequests(1, 1000);
      return result.items;
    }
  });

  const updateRequestMutation = useMutation({
    mutationFn: async ({ requestId, status }: { requestId: string; status: string }) => {
      if (status === 'approved') {
        await adminService.approveAuthorRequest(requestId);
      } else if (status === 'rejected') {
        await adminService.rejectAuthorRequest(requestId);
      }
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ['admin-author-requests'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast({
        title: status === 'approved' ? "Müraciət təsdiqləndi" : "Müraciət rədd edildi",
        description: status === 'approved' 
          ? "İstifadəçi müəllif rolunu aldı" 
          : "Müraciət rədd edildi",
      });
      setSelectedRequest(null);
    },
    onError: () => {
      toast({
        title: "Xəta",
        description: "Əməliyyat uğursuz oldu",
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="text-orange-500 border-orange-500">Gözləyir</Badge>;
      case 'approved':
        return <Badge className="bg-green-500">Təsdiqlənib</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rədd edilib</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Müəllim Müraciətləri</CardTitle>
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
                      <TableHead>İstifadəçi</TableHead>
                      <TableHead>Səbəb</TableHead>
                      <TableHead>Tarix</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Əməliyyatlar</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requests.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          Müraciət tapılmadı
                        </TableCell>
                      </TableRow>
                    ) : (
                      requests.map((request: any) => (
                        <TableRow key={request.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                <User className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <p className="font-medium">{request.userName || 'Adsız'}</p>
                                <p className="text-sm text-muted-foreground">{request.userEmail}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <p className="line-clamp-2 max-w-xs">{request.reason}</p>
                          </TableCell>
                          <TableCell>{formatDate(request.created_at)}</TableCell>
                          <TableCell>{getStatusBadge(request.status)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedRequest(request)}
                              >
                                <ExternalLink className="h-4 w-4" />
                              </Button>
                              {request.status === 'pending' && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-green-500 border-green-500 hover:bg-green-500 hover:text-white"
                                    onClick={() => updateRequestMutation.mutate({ 
                                      requestId: request.id, 
                                      status: 'approved'
                                    })}
                                    disabled={updateRequestMutation.isPending}
                                  >
                                    <Check className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-red-500 border-red-500 hover:bg-red-500 hover:text-white"
                                    onClick={() => updateRequestMutation.mutate({ 
                                      requestId: request.id, 
                                      status: 'rejected'
                                    })}
                                    disabled={updateRequestMutation.isPending}
                                  >
                                    <X className="h-4 w-4" />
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

      {/* Detail Dialog */}
      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Müraciət Detalları</DialogTitle>
            <DialogDescription>
              {selectedRequest?.profiles?.full_name || selectedRequest?.profiles?.email}
            </DialogDescription>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-1">Səbəb:</h4>
                <p className="text-muted-foreground">{selectedRequest.reason}</p>
              </div>
              {selectedRequest.experience && (
                <div>
                  <h4 className="font-medium mb-1">Təcrübə:</h4>
                  <p className="text-muted-foreground">{selectedRequest.experience}</p>
                </div>
              )}
              {selectedRequest.portfolio_url && (
                <div>
                  <h4 className="font-medium mb-1">Portfolio:</h4>
                  <a 
                    href={selectedRequest.portfolio_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    {selectedRequest.portfolio_url}
                  </a>
                </div>
              )}
              <div>
                <h4 className="font-medium mb-1">Status:</h4>
                {getStatusBadge(selectedRequest.status)}
              </div>
              
              {selectedRequest.status === 'pending' && (
                <div className="flex gap-2 pt-4">
                  <Button
                    className="flex-1 bg-green-500 hover:bg-green-600"
                    onClick={() => updateRequestMutation.mutate({ 
                      requestId: selectedRequest.id, 
                      status: 'approved'
                    })}
                    disabled={updateRequestMutation.isPending}
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Təsdiqlə
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={() => updateRequestMutation.mutate({ 
                      requestId: selectedRequest.id, 
                      status: 'rejected'
                    })}
                    disabled={updateRequestMutation.isPending}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Rədd et
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminAuthorRequests;
