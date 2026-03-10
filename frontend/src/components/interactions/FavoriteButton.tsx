import { useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { interactionsService, type ContentTypeValue } from "@/services/interactionsService";

interface FavoriteButtonProps {
  contentId: string;
  contentType: ContentTypeValue;
  showCount?: boolean;
}

export const FavoriteButton = ({ contentId, contentType, showCount = true }: FavoriteButtonProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: status, isLoading } = useQuery({
    queryKey: ['favorite-status', contentId, contentType],
    queryFn: () => interactionsService.getFavoriteStatus(contentId, contentType),
    enabled: !!user,
  });

  const { data: countData } = useQuery({
    queryKey: ['favorite-count', contentId, contentType],
    queryFn: () => interactionsService.getFavoriteCount(contentId, contentType),
    enabled: !user, // If not logged in, only get count
  });

  const isFavorite = user ? (status?.isFavorite ?? false) : false;
  const count = user ? (status?.count ?? 0) : (countData?.count ?? 0);

  const toggleMutation = useMutation({
    mutationFn: () => interactionsService.toggleFavorite(contentId, contentType),
    onSuccess: (data) => {
      queryClient.setQueryData(['favorite-status', contentId, contentType], data);
      queryClient.setQueryData(['favorite-count', contentId, contentType], { count: data.count });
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
        description: "Favoritə əlavə etmək üçün giriş etməlisiniz",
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
      <Star
        className={`h-4 w-4 ${isFavorite ? 'fill-yellow-500 text-yellow-500' : ''}`}
      />
      {showCount && <span className="text-sm">{count}</span>}
    </Button>
  );
};


