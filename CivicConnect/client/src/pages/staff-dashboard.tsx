import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Header } from "@/components/navigation/header";
import { 
  Search, 
  Filter,
  MapPin,
  Clock,
  CheckCircle2,
  Users,
  TrendingUp,
  BarChart3,
  MessageCircle,
  AlertCircle,
  Eye,
  Edit3
} from "lucide-react";
import type { Issue, Comment } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function StaffDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [comment, setComment] = useState("");

  const { data: issues = [], isLoading } = useQuery<Issue[]>({
    queryKey: ["/api/issues"],
  });

  const { data: comments = [] } = useQuery<Comment[]>({
    queryKey: ["/api/issues", selectedIssue?.id, "comments"],
    enabled: !!selectedIssue,
  });

  const updateIssueMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Issue> }) => {
      const res = await apiRequest("PATCH", `/api/issues/${id}`, updates);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/issues"] });
      toast({
        title: "Issue updated",
        description: "The issue status has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "Failed to update issue status.",
        variant: "destructive",
      });
    },
  });

  const addCommentMutation = useMutation({
    mutationFn: async ({ issueId, content }: { issueId: string; content: string }) => {
      const res = await apiRequest("POST", `/api/issues/${issueId}/comments`, { content });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/issues", selectedIssue?.id, "comments"] });
      setComment("");
      toast({
        title: "Comment added",
        description: "Your comment has been added successfully.",
      });
    },
  });

  const filteredIssues = issues.filter((issue) => {
    const matchesSearch = issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         issue.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || issue.status === statusFilter;
    const matchesCategory = categoryFilter === "all" || issue.category === categoryFilter;
    
    // Show unassigned issues or issues assigned to current staff member
    const isRelevant = !issue.assignedTo || issue.assignedTo === user?.id;
    
    return matchesSearch && matchesStatus && matchesCategory && isRelevant;
  });

  const assignedIssues = issues.filter(issue => issue.assignedTo === user?.id);
  const pendingIssues = filteredIssues.filter(issue => issue.status === "pending");
  const inProgressIssues = filteredIssues.filter(issue => issue.status === "in_progress");
  const resolvedIssues = filteredIssues.filter(issue => issue.status === "resolved");

  const handleStatusUpdate = (issueId: string, status: string) => {
    updateIssueMutation.mutate({
      id: issueId,
      updates: { 
        status: status as any,
        assignedTo: status === "in_progress" && !issues.find(i => i.id === issueId)?.assignedTo ? user?.id : undefined
      }
    });
  };

  const handleAssignToSelf = (issueId: string) => {
    updateIssueMutation.mutate({
      id: issueId,
      updates: { assignedTo: user?.id, status: "assigned" }
    });
  };

  const handleAddComment = () => {
    if (selectedIssue && comment.trim()) {
      addCommentMutation.mutate({
        issueId: selectedIssue.id,
        content: comment.trim()
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header 
        title="Staff Portal"
        user={user!}
        showNotifications
      />
      
      <main className="pt-16 p-4">
        {/* Dashboard Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card data-testid="stat-assigned">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary mb-1">{assignedIssues.length}</div>
              <div className="text-sm text-muted-foreground">Assigned to Me</div>
            </CardContent>
          </Card>
          <Card data-testid="stat-pending">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-accent mb-1">{pendingIssues.length}</div>
              <div className="text-sm text-muted-foreground">Pending</div>
            </CardContent>
          </Card>
          <Card data-testid="stat-progress">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-secondary mb-1">{inProgressIssues.length}</div>
              <div className="text-sm text-muted-foreground">In Progress</div>
            </CardContent>
          </Card>
          <Card data-testid="stat-resolved">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary mb-1">{resolvedIssues.length}</div>
              <div className="text-sm text-muted-foreground">Resolved</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search issues..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="search-input"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40" data-testid="status-filter">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="assigned">Assigned</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-40" data-testid="category-filter">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="road_maintenance">Road Maintenance</SelectItem>
                  <SelectItem value="street_lighting">Street Lighting</SelectItem>
                  <SelectItem value="waste_management">Waste Management</SelectItem>
                  <SelectItem value="water_supply">Water Supply</SelectItem>
                  <SelectItem value="parks">Parks</SelectItem>
                  <SelectItem value="traffic">Traffic</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Issues List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                  <div className="h-20 bg-muted rounded mb-2"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredIssues.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No issues found</h3>
              <p className="text-muted-foreground">
                {searchQuery || statusFilter !== "all" || categoryFilter !== "all" 
                  ? "Try adjusting your search or filter criteria."
                  : "No issues are currently available for your review."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredIssues.map((issue) => (
              <Card key={issue.id} className="hover:shadow-md transition-shadow" data-testid={`issue-${issue.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg">{issue.title}</h3>
                        <Badge variant={
                          issue.status === "resolved" ? "default" :
                          issue.status === "in_progress" ? "secondary" :
                          issue.status === "assigned" ? "outline" :
                          "destructive"
                        }>
                          {issue.status?.replace('_', ' ')}
                        </Badge>
                      </div>
                      
                      <p className="text-muted-foreground mb-3 line-clamp-2">{issue.description}</p>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {issue.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(issue.createdAt).toLocaleDateString()}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {issue.category?.replace('_', ' ')}
                        </Badge>
                      </div>
                      
                      {issue.imageUrl && (
                        <div className="mb-3">
                          <img 
                            src={issue.imageUrl} 
                            alt="Issue evidence" 
                            className="w-full h-40 object-cover rounded-md"
                          />
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2 flex-wrap">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedIssue(issue)}
                          data-testid={`view-issue-${issue.id}`}
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          View Details
                        </Button>
                        
                        {!issue.assignedTo && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleAssignToSelf(issue.id)}
                            data-testid={`assign-issue-${issue.id}`}
                          >
                            Assign to Me
                          </Button>
                        )}
                        
                        {(issue.assignedTo === user?.id || !issue.assignedTo) && issue.status !== "resolved" && (
                          <>
                            {issue.status === "pending" && (
                              <Button
                                size="sm"
                                onClick={() => handleStatusUpdate(issue.id, "in_progress")}
                                data-testid={`start-progress-${issue.id}`}
                              >
                                Start Progress
                              </Button>
                            )}
                            {issue.status === "in_progress" && (
                              <Button
                                size="sm"
                                onClick={() => handleStatusUpdate(issue.id, "resolved")}
                                className="bg-secondary hover:bg-secondary/90"
                                data-testid={`mark-resolved-${issue.id}`}
                              >
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Mark Resolved
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Issue Detail Modal */}
        <Dialog open={!!selectedIssue} onOpenChange={() => setSelectedIssue(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <span>{selectedIssue?.title}</span>
                <Badge variant={
                  selectedIssue?.status === "resolved" ? "default" :
                  selectedIssue?.status === "in_progress" ? "secondary" :
                  selectedIssue?.status === "assigned" ? "outline" :
                  "destructive"
                }>
                  {selectedIssue?.status?.replace('_', ' ')}
                </Badge>
              </DialogTitle>
            </DialogHeader>
            
            {selectedIssue && (
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Description</h4>
                  <p className="text-muted-foreground">{selectedIssue.description}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-1">Location</h4>
                    <p className="text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {selectedIssue.location}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Category</h4>
                    <Badge variant="outline">{selectedIssue.category?.replace('_', ' ')}</Badge>
                  </div>
                </div>
                
                {selectedIssue.imageUrl && (
                  <div>
                    <h4 className="font-semibold mb-2">Evidence</h4>
                    <img 
                      src={selectedIssue.imageUrl} 
                      alt="Issue evidence" 
                      className="w-full h-60 object-cover rounded-md"
                    />
                  </div>
                )}
                
                <div>
                  <h4 className="font-semibold mb-2">Comments ({comments.length})</h4>
                  <div className="space-y-3 max-h-40 overflow-y-auto mb-3">
                    {comments.map((comment) => (
                      <div key={comment.id} className="bg-muted p-3 rounded-md">
                        <div className="flex items-center gap-2 mb-1">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="text-xs">U</AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-sm">Staff Member</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm">{comment.content}</p>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Add a comment..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="flex-1"
                      rows={2}
                      data-testid="comment-input"
                    />
                    <Button 
                      onClick={handleAddComment}
                      disabled={!comment.trim() || addCommentMutation.isPending}
                      data-testid="add-comment-button"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                <div className="flex gap-2 pt-4 border-t">
                  {selectedIssue.status !== "resolved" && (
                    <>
                      {selectedIssue.status === "pending" && (
                        <Button
                          onClick={() => {
                            handleStatusUpdate(selectedIssue.id, "in_progress");
                            setSelectedIssue(null);
                          }}
                          data-testid="modal-start-progress"
                        >
                          Start Progress
                        </Button>
                      )}
                      {selectedIssue.status === "in_progress" && (
                        <Button
                          onClick={() => {
                            handleStatusUpdate(selectedIssue.id, "resolved");
                            setSelectedIssue(null);
                          }}
                          className="bg-secondary hover:bg-secondary/90"
                          data-testid="modal-mark-resolved"
                        >
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          Mark Resolved
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
