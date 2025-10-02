import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { IssueCard } from "@/components/ui/issue-card";
import { IssueUpload } from "@/components/ui/issue-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Home, 
  Camera, 
  Trophy, 
  User, 
  Search, 
  Filter,
  MapPin,
  TrendingUp,
  Award,
  Star
} from "lucide-react";
import type { Issue } from "@shared/schema";

export default function CitizenDashboard() {
  const { user, isGuest, logoutMutation } = useAuth();
  const [activeTab, setActiveTab] = useState("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const { data: issues = [], isLoading } = useQuery<Issue[]>({
    queryKey: ["/api/issues"],
  });

  const { data: myIssues = [] } = useQuery<Issue[]>({
    queryKey: ["/api/issues", "mine"],
    queryFn: async () => {
      const response = await fetch(`/api/issues?reportedBy=${user?.id}`)
      if (!response.ok) throw new Error("Failed to fetch my issues");
      return response.json();
    },
    enabled: !isGuest, // Disable this query for guest users
  });

  const filteredIssues = issues.filter((issue) => {
    const matchesSearch = issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         issue.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "all" || issue.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const renderHomeTab = () => (
    <div className="space-y-4">
      {/* Search and Filter */}
      <div className="flex gap-2">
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
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-32" data-testid="category-filter">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="road_maintenance">Roads</SelectItem>
            <SelectItem value="street_lighting">Lighting</SelectItem>
            <SelectItem value="waste_management">Waste</SelectItem>
            <SelectItem value="water_supply">Water</SelectItem>
            <SelectItem value="parks">Parks</SelectItem>
            <SelectItem value="traffic">Traffic</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Issues Feed */}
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
            <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No issues found</h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery || categoryFilter !== "all" 
                ? "Try adjusting your search or filter criteria."
                : "Be the first to report an issue in your community!"}
            </p>
            <Button onClick={() => setActiveTab("upload")} data-testid="report-first-issue">
              Report an Issue
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredIssues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      )}
    </div>
  );

  const renderLeaderboardTab = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary mb-1" data-testid="stat-total-issues">12,847</div>
            <div className="text-sm text-muted-foreground">Total Issues</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-secondary mb-1" data-testid="stat-resolved-issues">9,234</div>
            <div className="text-sm text-muted-foreground">Resolved</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-accent mb-1" data-testid="stat-success-rate">85%</div>
            <div className="text-sm text-muted-foreground">Success Rate</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary mb-1" data-testid="stat-active-citizens">3,421</div>
            <div className="text-sm text-muted-foreground">Active Citizens</div>
          </CardContent>
        </Card>
      </div>

      {/* Top Contributors */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-accent" />
            Top Contributors
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { name: "Sarah Johnson", reports: 45, badge: "Gold", avatar: "SJ" },
              { name: "Mike Chen", reports: 38, badge: "Silver", avatar: "MC" },
              { name: "Emma Davis", reports: 32, badge: "Bronze", avatar: "ED" },
              { name: "Alex Rodriguez", reports: 28, badge: "Active", avatar: "AR" },
              { name: "Lisa Wang", reports: 24, badge: "Active", avatar: "LW" },
            ].map((contributor, index) => (
              <div key={index} className="flex items-center gap-3" data-testid={`contributor-${index}`}>
                <div className="text-lg font-bold text-muted-foreground w-6">
                  {index + 1}
                </div>
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs">{contributor.avatar}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="font-medium text-sm">{contributor.name}</div>
                  <div className="text-xs text-muted-foreground">{contributor.reports} reports</div>
                </div>
                <Badge variant={index === 0 ? "default" : index === 1 ? "secondary" : "outline"} className="text-xs">
                  {contributor.badge}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Department Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Department Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { dept: "Road Maintenance", resolved: 95, total: 120, rate: 79 },
              { dept: "Street Lighting", resolved: 87, total: 98, rate: 89 },
              { dept: "Waste Management", resolved: 156, total: 165, rate: 95 },
              { dept: "Water Supply", resolved: 34, total: 42, rate: 81 },
            ].map((dept, index) => (
              <div key={index} className="space-y-2" data-testid={`department-${index}`}>
                <div className="flex justify-between items-center">
                  <span className="font-medium text-sm">{dept.dept}</span>
                  <span className="text-sm text-muted-foreground">{dept.rate}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${dept.rate}%` }}
                  ></div>
                </div>
                <div className="text-xs text-muted-foreground">
                  {dept.resolved}/{dept.total} issues resolved
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderProfileTab = () => (
    <div className="space-y-6">
      {/* User Profile */}
      <Card>
        <CardContent className="p-6 text-center">
          <Avatar className="h-20 w-20 mx-auto mb-4">
            <AvatarFallback className="text-2xl">
              {user?.fullName?.split(' ').map(n => n[0]).join('') || 'U'}
            </AvatarFallback>
          </Avatar>
          <h2 className="text-xl font-bold mb-1" data-testid="profile-name">{user?.fullName}</h2>
          <p className="text-muted-foreground mb-4">@{user?.username}</p>
          
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center">
              <div className="text-lg font-bold text-primary" data-testid="profile-posts">{myIssues.length}</div>
              <div className="text-xs text-muted-foreground">Posts</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-secondary" data-testid="profile-resolved">
                {myIssues.filter(i => i.status === "resolved").length}
              </div>
              <div className="text-xs text-muted-foreground">Resolved</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-accent" data-testid="profile-votes">
                {myIssues.reduce((sum, issue) => sum + issue.votes, 0)}
              </div>
              <div className="text-xs text-muted-foreground">Total Votes</div>
            </div>
          </div>

          <div className="flex justify-center gap-2 mb-6">
            <Badge variant="outline" className="gap-1">
              <Star className="h-3 w-3" />
              Active Reporter
            </Badge>
            <Badge variant="outline" className="gap-1">
              <Award className="h-3 w-3" />
              Community Helper
            </Badge>
          </div>

          <Button variant="outline" className="w-full" data-testid="edit-profile-button">
            Edit Profile
          </Button>
        </CardContent>
      </Card>

      {/* My Issues */}
      <Card>
        <CardHeader>
          <CardTitle>My Recent Issues</CardTitle>
        </CardHeader>
        <CardContent>
          {myIssues.length === 0 ? (
            <div className="text-center py-8">
              <Camera className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">You haven't reported any issues yet.</p>
              <Button onClick={() => setActiveTab("upload")} data-testid="report-first-issue-profile">
                Report Your First Issue
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {myIssues.slice(0, 3).map((issue) => (
                <div key={issue.id} className="flex items-center gap-3 p-3 border rounded-lg" data-testid={`my-issue-${issue.id}`}>
                  <div className="flex-1">
                    <div className="font-medium text-sm">{issue.title}</div>
                    <div className="text-xs text-muted-foreground">{issue.location}</div>
                  </div>
                  <Badge variant={
                    issue.status === "resolved" ? "default" :
                    issue.status === "in_progress" ? "secondary" :
                    "outline"
                  }>
                    {issue.status}
                  </Badge>
                </div>
              ))}
              {myIssues.length > 3 && (
                <Button variant="ghost" className="w-full" onClick={() => setActiveTab("home")}>
                  View All My Issues
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const footerItems = [
    {
      icon: Home,
      label: "Home",
      active: activeTab === "home",
      onClick: () => setActiveTab("home"),
      testId: "footer-home",
    },
    {
      icon: Camera,
      label: "Report",
      active: activeTab === "upload",
      onClick: () => setActiveTab("upload"),
      testId: "footer-upload",
    },
  ];

  if (!isGuest) {
    footerItems.push(
      {
        icon: Trophy,
        label: "Leaderboard",
        active: activeTab === "leaderboard",
        onClick: () => setActiveTab("leaderboard"),
        testId: "footer-leaderboard",
      },
      {
        icon: User,
        label: "Profile",
        active: activeTab === "profile",
        onClick: () => setActiveTab("profile"),
        testId: "footer-profile",
      }
    );
  }

  return (
    <MobileLayout
      header={{
        title: "Civic Sphere",
        showProfile: !isGuest,
        user: user!,
      }}
      footer={{
        items: footerItems,
      }}
    >
      <div className="p-4 pb-20">
        {activeTab === "home" && renderHomeTab()}
        {activeTab === "upload" && <IssueUpload onSuccess={() => setActiveTab("home")} />}
        {!isGuest && activeTab === "leaderboard" && renderLeaderboardTab()}
        {!isGuest && activeTab === "profile" && renderProfileTab()}
      </div>
    </MobileLayout>
  );
}
