import { useState } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { interactionsService, type ContentTypeValue } from "@/services/interactionsService";

interface LikeButtonProps {
  contentId: string;
  contentType: ContentTypeValue;
  showCount?: boolean;
}

export const LikeButton = ({ contentId, contentType, showCount = true }: LikeButtonProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: status, isLoading } = useQuery({
    queryKey: ['like-status', contentId, contentType],
    queryFn: () => interactionsService.getLikeStatus(contentId, contentType),
    enabled: !!user,
  });

  const { data: countData } = useQuery({
    queryKey: ['like-count', contentId, contentType],
    queryFn: () => interactionsService.getLikeCount(contentId, contentType),
    enabled: !user, // If not logged in, only get count
  });

  const isLiked = user ? (status?.isLiked ?? false) : false;
  const count = user ? (status?.count ?? 0) : (countData?.count ?? 0);

  const toggleMutation = useMutation({
    mutationFn: () => interactionsService.toggleLike(contentId, contentType),
    onSuccess: (data) => {
      queryClient.setQueryData(['like-status', contentId, contentType], data);
      queryClient.setQueryData(['like-count', contentId, contentType], { count: data.count });
    },
    onError: (error: any) => {
      toast({
        title: "Xəta",
        description: error.message || "Əməliyyat uğursuz oldu",
        variant: "destructive",
      });
    },
  });

  const handleClick = () => {
    if (!user) {
      toast({
        title: "Xəta",
        description: "Bəyənmək üçün giriş etməlisiniz",
        variant: "destructive",
      });
      return;
    }
    toggleMutation.mutate();
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleClick}
      disabled={isLoading || toggleMutation.isPending}
      className="gap-2"
    >
      <Heart
        className={`h-4 w-4 ${isLiked ? 'fill-red-500 text-red-500' : ''}`}
      />
      {showCount && <span className="text-sm">{count}</span>}
    </Button>
  );
};


