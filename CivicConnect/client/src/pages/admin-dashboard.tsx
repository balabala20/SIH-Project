import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Header } from "@/components/navigation/header";
import { 
  Users,
  Settings,
  BarChart3,
  UserPlus,
  Shield,
  HardHat,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Edit,
  Trash2
} from "lucide-react";
import type { Issue, User } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const createStaffSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().min(10, "Valid phone number required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type CreateStaffData = z.infer<typeof createStaffSchema>;

export default function AdminDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<User | null>(null);
  const [showCreateStaff, setShowCreateStaff] = useState(false);

  const { data: issues = [], isLoading: issuesLoading } = useQuery<Issue[]>({
    queryKey: ["/api/issues"],
  });

  const { data: staff = [], isLoading: staffLoading } = useQuery<User[]>({
    queryKey: ["/api/staff"],
  });

  const createStaffForm = useForm<CreateStaffData>({
    resolver: zodResolver(createStaffSchema),
    defaultValues: {
      username: "",
      email: "",
      fullName: "",
      phone: "",
      password: "",
    },
  });

  const createStaffMutation = useMutation({
    mutationFn: async (data: CreateStaffData) => {
      const res = await apiRequest("POST", "/api/staff", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staff"] });
      setShowCreateStaff(false);
      createStaffForm.reset();
      toast({
        title: "Staff member created",
        description: "New staff member has been added successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Creation failed",
        description: "Failed to create staff member.",
        variant: "destructive",
      });
    },
  });

  const assignIssueMutation = useMutation({
    mutationFn: async ({ issueId, staffId }: { issueId: string; staffId: string }) => {
      const res = await apiRequest("PATCH", `/api/issues/${issueId}`, { 
        assignedTo: staffId,
        status: "assigned"
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/issues"] });
      toast({
        title: "Issue assigned",
        description: "Issue has been assigned to staff member.",
      });
    },
  });

  const onCreateStaff = (data: CreateStaffData) => {
    createStaffMutation.mutate(data);
  };

  // Analytics calculations
  const totalIssues = issues.length;
  const resolvedIssues = issues.filter(i => i.status === "resolved").length;
  const pendingIssues = issues.filter(i => i.status === "pending").length;
  const inProgressIssues = issues.filter(i => i.status === "in_progress").length;
  const resolutionRate = totalIssues > 0 ? Math.round((resolvedIssues / totalIssues) * 100) : 0;

  // Category breakdown
  const categoryStats = issues.reduce((acc, issue) => {
    acc[issue.category] = (acc[issue.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Staff performance
  const staffPerformance = staff.map(member => {
    const assignedIssues = issues.filter(i => i.assignedTo === member.id);
    const resolvedByStaff = assignedIssues.filter(i => i.status === "resolved").length;
    const performanceRate = assignedIssues.length > 0 ? Math.round((resolvedByStaff / assignedIssues.length) * 100) : 0;
    
    return {
      ...member,
      assignedCount: assignedIssues.length,
      resolvedCount: resolvedByStaff,
      performanceRate,
    };
  });

  const renderAnalytics = () => (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card data-testid="admin-stat-total">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary mb-1">{totalIssues}</div>
            <div className="text-sm text-muted-foreground">Total Issues</div>
          </CardContent>
        </Card>
        <Card data-testid="admin-stat-pending">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-accent mb-1">{pendingIssues}</div>
            <div className="text-sm text-muted-foreground">Pending</div>
          </CardContent>
        </Card>
        <Card data-testid="admin-stat-progress">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-secondary mb-1">{inProgressIssues}</div>
            <div className="text-sm text-muted-foreground">In Progress</div>
          </CardContent>
        </Card>
        <Card data-testid="admin-stat-resolved">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary mb-1">{resolvedIssues}</div>
            <div className="text-sm text-muted-foreground">Resolved</div>
          </CardContent>
        </Card>
      </div>

      {/* Category Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Issues by Category
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(categoryStats).map(([category, count]) => (
              <div key={category} className="space-y-2" data-testid={`category-${category}`}>
                <div className="flex justify-between items-center">
                  <span className="font-medium capitalize">{category.replace('_', ' ')}</span>
                  <span className="text-sm text-muted-foreground">{count} issues</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(count / totalIssues) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Staff Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Staff Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {staffPerformance.map((member) => (
              <div key={member.id} className="flex items-center gap-4 p-4 border rounded-lg" data-testid={`staff-performance-${member.id}`}>
                <Avatar>
                  <AvatarFallback>
                    {member.fullName.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="font-medium">{member.fullName}</div>
                  <div className="text-sm text-muted-foreground">{member.email}</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-primary">{member.assignedCount}</div>
                  <div className="text-xs text-muted-foreground">Assigned</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-secondary">{member.resolvedCount}</div>
                  <div className="text-xs text-muted-foreground">Resolved</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-accent">{member.performanceRate}%</div>
                  <div className="text-xs text-muted-foreground">Success Rate</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderStaffManagement = () => (
    <div className="space-y-6">
      {/* Staff Actions */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Staff Management</h2>
        <Dialog open={showCreateStaff} onOpenChange={setShowCreateStaff}>
          <DialogTrigger asChild>
            <Button data-testid="add-staff-button">
              <UserPlus className="h-4 w-4 mr-2" />
              Add Staff Member
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Staff Member</DialogTitle>
            </DialogHeader>
            <form onSubmit={createStaffForm.handleSubmit(onCreateStaff)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  {...createStaffForm.register("username")}
                  data-testid="staff-username-input"
                />
                {createStaffForm.formState.errors.username && (
                  <p className="text-sm text-destructive">{createStaffForm.formState.errors.username.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  {...createStaffForm.register("email")}
                  data-testid="staff-email-input"
                />
                {createStaffForm.formState.errors.email && (
                  <p className="text-sm text-destructive">{createStaffForm.formState.errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  {...createStaffForm.register("fullName")}
                  data-testid="staff-fullname-input"
                />
                {createStaffForm.formState.errors.fullName && (
                  <p className="text-sm text-destructive">{createStaffForm.formState.errors.fullName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  {...createStaffForm.register("phone")}
                  data-testid="staff-phone-input"
                />
                {createStaffForm.formState.errors.phone && (
                  <p className="text-sm text-destructive">{createStaffForm.formState.errors.phone.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  {...createStaffForm.register("password")}
                  data-testid="staff-password-input"
                />
                {createStaffForm.formState.errors.password && (
                  <p className="text-sm text-destructive">{createStaffForm.formState.errors.password.message}</p>
                )}
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit" disabled={createStaffMutation.isPending} data-testid="create-staff-button">
                  {createStaffMutation.isPending ? "Creating..." : "Create Staff Member"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowCreateStaff(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Staff List */}
      {staffLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {staff.map((member) => (
            <Card key={member.id} data-testid={`staff-card-${member.id}`}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback>
                      {member.fullName.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="font-semibold flex items-center gap-2">
                      {member.fullName}
                      <HardHat className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="text-muted-foreground">{member.email}</div>
                    <div className="text-sm text-muted-foreground">{member.phone}</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-lg">
                      {issues.filter(i => i.assignedTo === member.id).length}
                    </div>
                    <div className="text-xs text-muted-foreground">Assigned Issues</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-lg text-secondary">
                      {issues.filter(i => i.assignedTo === member.id && i.status === "resolved").length}
                    </div>
                    <div className="text-xs text-muted-foreground">Resolved</div>
                  </div>
                  <Badge variant={member.isActive ? "default" : "secondary"}>
                    {member.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

  const renderIssueManagement = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Issue Management</h2>
      </div>

      {/* Unassigned Issues */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-accent" />
            Unassigned Issues ({issues.filter(i => !i.assignedTo).length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {issues
              .filter(issue => !issue.assignedTo)
              .slice(0, 10)
              .map((issue) => (
                <div key={issue.id} className="flex items-center gap-4 p-4 border rounded-lg" data-testid={`unassigned-issue-${issue.id}`}>
                  <div className="flex-1">
                    <div className="font-medium">{issue.title}</div>
                    <div className="text-sm text-muted-foreground line-clamp-1">{issue.description}</div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                      <MapPin className="h-3 w-3" />
                      {issue.location}
                      <Clock className="h-3 w-3 ml-2" />
                      {new Date(issue.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <Badge variant="outline">{issue.category?.replace('_', ' ')}</Badge>
                  <Select
                    onValueChange={(staffId) => assignIssueMutation.mutate({ issueId: issue.id, staffId })}
                    data-testid={`assign-select-${issue.id}`}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Assign to..." />
                    </SelectTrigger>
                    <SelectContent>
                      {staff.filter(s => s.isActive).map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          {member.fullName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            {issues.filter(i => !i.assignedTo).length === 0 && (
              <div className="text-center py-8">
                <CheckCircle2 className="h-12 w-12 text-secondary mx-auto mb-4" />
                <p className="text-muted-foreground">All issues have been assigned!</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Issues */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Issues</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {issues.slice(0, 5).map((issue) => (
              <div key={issue.id} className="flex items-center gap-3 p-3 border rounded-lg" data-testid={`recent-issue-${issue.id}`}>
                <div className="flex-1">
                  <div className="font-medium text-sm">{issue.title}</div>
                  <div className="text-xs text-muted-foreground">{issue.location}</div>
                </div>
                <Badge variant={
                  issue.status === "resolved" ? "default" :
                  issue.status === "in_progress" ? "secondary" :
                  issue.status === "assigned" ? "outline" :
                  "destructive"
                }>
                  {issue.status?.replace('_', ' ')}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header 
        title="Admin Dashboard"
        user={user!}
        showNotifications
      />
      
      <main className="pt-16 p-4">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          </div>
          <p className="text-muted-foreground">Manage staff, issues, and monitor system performance</p>
        </div>

        <Tabs defaultValue="analytics" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="analytics" data-testid="analytics-tab">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="staff" data-testid="staff-tab">
              <Users className="h-4 w-4 mr-2" />
              Staff Management
            </TabsTrigger>
            <TabsTrigger value="issues" data-testid="issues-tab">
              <Settings className="h-4 w-4 mr-2" />
              Issue Management
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analytics">
            {renderAnalytics()}
          </TabsContent>

          <TabsContent value="staff">
            {renderStaffManagement()}
          </TabsContent>

          <TabsContent value="issues">
            {renderIssueManagement()}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
