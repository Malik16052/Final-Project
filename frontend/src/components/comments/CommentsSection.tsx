import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MessageSquare, Send, Trash2, Edit2, Reply, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { commentsService, type Comment, ContentType, type ContentTypeValue } from "@/services/commentsService";

interface CommentsSectionProps {
  contentId: string;
  contentType: ContentTypeValue;
}

const CommentsSection = ({ contentId, contentType }: CommentsSectionProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  const { data: commentsData, isLoading } = useQuery({
    queryKey: ['comments', contentId, contentType],
    queryFn: () => commentsService.getForContent(contentId, contentType, 1, 100),
  });

  const comments = commentsData?.items || [];

  const createMutation = useMutation({
    mutationFn: (text: string) =>
      commentsService.create({
        contentType,
        contentId,
        text,
        parentId: replyingTo || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', contentId, contentType] });
      setNewComment("");
      setReplyingTo(null);
      setReplyText("");
      toast({
        title: "Uğurlu",
        description: "Şərh əlavə edildi",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Xəta",
        description: error.message || "Şərh əlavə edilə bilmədi",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, text }: { id: string; text: string }) =>
      commentsService.update(id, { text }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', contentId, contentType] });
      setEditingId(null);
      setEditText("");
      toast({
        title: "Uğurlu",
        description: "Şərh yeniləndi",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Xəta",
        description: error.message || "Şərh yenilənə bilmədi",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => commentsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', contentId, contentType] });
      toast({
        title: "Uğurlu",
        description: "Şərh silindi",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Xəta",
        description: error.message || "Şərh silinə bilmədi",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    if (!user) {
      toast({
        title: "Xəta",
        description: "Şərh yazmaq üçün giriş etməlisiniz",
        variant: "destructive",
      });
      return;
    }
    createMutation.mutate(newComment);
  };

  const handleReply = (parentId: string) => {
    if (!replyText.trim()) return;
    if (!user) {
      toast({
        title: "Xəta",
        description: "Cavab yazmaq üçün giriş etməlisiniz",
        variant: "destructive",
      });
      return;
    }
    createMutation.mutate(replyText);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('az-AZ', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const CommentItem = ({ comment }: { comment: Comment }) => {
    const isOwner = user?.id === comment.userId;
    const isEditing = editingId === comment.id;

    return (
      <div className="space-y-3">
        <div className="flex gap-3">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <User className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium text-sm">{comment.userName}</p>
                <p className="text-xs text-muted-foreground">{formatDate(comment.createdAt)}</p>
              </div>
              {isOwner && !isEditing && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => {
                      setEditingId(comment.id);
                      setEditText(comment.text);
                    }}
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    onClick={() => {
                      if (confirm("Şərhi silmək istədiyinizə əminsiniz?")) {
                        deleteMutation.mutate(comment.id);
                      }
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
            </div>
            {isEditing ? (
              <div className="mt-2 space-y-2">
                <Textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  rows={3}
                  className="resize-none"
                />
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      if (editText.trim()) {
                        updateMutation.mutate({ id: comment.id, text: editText });
                      }
                    }}
                  >
                    Yadda saxla
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingId(null);
                      setEditText("");
                    }}
                  >
                    Ləğv et
                  </Button>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm text-foreground whitespace-pre-wrap">{comment.text}</p>
            )}
            {!isEditing && user && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 h-8 text-xs"
                onClick={() => {
                  if (replyingTo === comment.id) {
                    setReplyingTo(null);
                    setReplyText("");
                  } else {
                    setReplyingTo(comment.id);
                  }
                }}
              >
                <Reply className="h-3.5 w-3.5 mr-1" />
                Cavab ver
              </Button>
            )}
            {replyingTo === comment.id && (
              <div className="mt-3 space-y-2">
                <Textarea
                  placeholder="Cavabınızı yazın..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows={2}
                  className="resize-none"
                />
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleReply(comment.id)}
                    disabled={!replyText.trim()}
                  >
                    <Send className="h-3.5 w-3.5 mr-1" />
                    Göndər
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setReplyingTo(null);
                      setReplyText("");
                    }}
                  >
                    Ləğv et
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
        {comment.replies && comment.replies.length > 0 && (
          <div className="ml-12 space-y-3 border-l-2 border-border pl-4">
            {comment.replies.map((reply) => (
              <CommentItem key={reply.id} comment={reply} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="mt-12 pt-8 border-t border-border">
      <div className="flex items-center gap-2 mb-6">
        <MessageSquare className="h-5 w-5 text-primary" />
        <h3 className="font-heading font-semibold text-xl">
          Şərhlər ({comments.length})
        </h3>
      </div>

      {/* Comment Form */}
      {user ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <div className="space-y-3">
            <Textarea
              placeholder="Şərhinizi yazın..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows={4}
              className="resize-none"
            />
            <div className="flex justify-end">
              <Button type="submit" disabled={!newComment.trim() || createMutation.isPending}>
                <Send className="h-4 w-4 mr-2" />
                {createMutation.isPending ? "Göndərilir..." : "Şərh göndər"}
              </Button>
            </div>
          </div>
        </form>
      ) : (
        <div className="mb-8 p-4 bg-secondary/50 rounded-lg text-center">
          <p className="text-sm text-muted-foreground">
            Şərh yazmaq üçün{" "}
            <a href="/auth" className="text-primary hover:underline">
              giriş edin
            </a>
          </p>
        </div>
      )}

      {/* Comments List */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>Hələ heç bir şərh yoxdur. İlk şərh siz yazın!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} />
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentsSection;

