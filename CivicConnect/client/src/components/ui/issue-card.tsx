import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  MapPin, 
  Clock, 
  ThumbsUp, 
  MessageCircle, 
  Eye,
  Heart
} from "lucide-react";
import type { Issue } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface IssueCardProps {
  issue: Issue;
}

export function IssueCard({ issue }: IssueCardProps) {
  const { toast } = useToast();
  const [hasVoted, setHasVoted] = useState(false);
  const [localVotes, setLocalVotes] = useState(issue.votes);

  const voteMutation = useMutation({
    mutationFn: async () => {
      if (hasVoted) {
        const res = await apiRequest("DELETE", `/api/issues/${issue.id}/vote`);
        return res;
      } else {
        const res = await apiRequest("POST", `/api/issues/${issue.id}/vote`);
        return res.json();
      }
    },
    onSuccess: () => {
      if (hasVoted) {
        setLocalVotes(prev => prev - 1);
        setHasVoted(false);
      } else {
        setLocalVotes(prev => prev + 1);
        setHasVoted(true);
      }
      queryClient.invalidateQueries({ queryKey: ["/api/issues"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Vote failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "resolved":
        return "default";
      case "in_progress":
        return "secondary";
      case "assigned":
        return "outline";
      default:
        return "destructive";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "in_progress":
        return "In Progress";
      case "resolved":
        return "Resolved";
      case "assigned":
        return "Assigned";
      default:
        return "Pending";
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow" data-testid={`issue-card-${issue.id}`}>
      <CardContent className="p-0">
        {/* Header */}
        <div className="p-4 flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="text-sm">
              {issue.reportedBy?.slice(0, 2).toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="font-medium text-sm">Citizen Report</div>
            <div className="text-xs text-muted-foreground flex items-center gap-4">
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {issue.location}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {new Date(issue.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
          <Badge variant={getStatusColor(issue.status)} data-testid={`issue-status-${issue.id}`}>
            {getStatusLabel(issue.status)}
          </Badge>
        </div>

        {/* Image */}
        {issue.imageUrl && (
          <div className="aspect-square bg-muted">
            <img
              src={issue.imageUrl}
              alt="Issue evidence"
              className="w-full h-full object-cover"
              data-testid={`issue-image-${issue.id}`}
            />
          </div>
        )}

        {/* Content */}
        <div className="p-4">
          <h3 className="font-semibold text-lg mb-2" data-testid={`issue-title-${issue.id}`}>
            {issue.title}
          </h3>
          <p className="text-muted-foreground text-sm mb-3 line-clamp-3" data-testid={`issue-description-${issue.id}`}>
            {issue.description}
          </p>

          {/* Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center gap-2 px-2"
                onClick={() => voteMutation.mutate()}
                disabled={voteMutation.isPending}
                data-testid={`vote-button-${issue.id}`}
              >
                <ThumbsUp className={`h-4 w-4 ${hasVoted ? 'fill-current text-primary' : ''}`} />
                <span className="text-sm">{localVotes}</span>
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center gap-2 px-2"
                data-testid={`comments-button-${issue.id}`}
              >
                <MessageCircle className="h-4 w-4" />
                <span className="text-sm">0</span>
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Badge 
                variant="outline" 
                className="text-xs"
                data-testid={`issue-category-${issue.id}`}
              >
                {issue.category?.replace('_', ' ')}
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
