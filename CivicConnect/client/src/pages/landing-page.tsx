import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/contexts/theme-context";
import { useLanguage } from "@/contexts/language-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  MapPin, 
  Camera, 
  Brain, 
  Vote, 
  Smartphone, 
  Bell, 
  BarChart3,
  Users,
  Clock,
  TrendingUp,
  User,
  HardHat,
  Shield,
  Moon,
  Sun,
  Building2,
  CheckCircle,
  MessageCircle,
  ThumbsUp
} from "lucide-react";
import { Redirect } from "wouter";

export default function LandingPage() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  // Redirect authenticated users to their respective dashboards
  if (user) {
    switch (user.role) {
      case "citizen":
        return <Redirect to="/citizen" />;
      case "staff":
        return <Redirect to="/staff" />;
      case "admin":
        return <Redirect to="/admin" />;
    }
  }

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Building2 className="text-primary-foreground text-sm" />
            </div>
            <span className="text-xl font-bold text-foreground" data-testid="app-title">{t("app.name")}</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <Select value={language} onValueChange={(value) => setLanguage(value as any)}>
              <SelectTrigger className="w-16" data-testid="language-selector">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">EN</SelectItem>
                <SelectItem value="hi">हिं</SelectItem>
                <SelectItem value="te">తె</SelectItem>
              </SelectContent>
            </Select>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              data-testid="theme-toggle"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            
            <Button asChild data-testid="login-button">
              <a href="/auth">{t("nav.login")}</a>
            </Button>
          </div>
        </div>
      </header>

      <main className="pt-16">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary to-secondary text-white py-20 px-4">
          <div className="container mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="hero-title">
              {t("hero.title")}
            </h1>
            <p className="text-xl md:text-2xl mb-8 opacity-90 max-w-3xl mx-auto" data-testid="hero-subtitle">
              {t("hero.subtitle")}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button size="lg" variant="secondary" asChild data-testid="hero-start-button">
                <a href="/auth">{t("hero.start")}</a>
              </Button>
              <Button size="lg" variant="outline" onClick={() => scrollToSection("features")} data-testid="hero-learn-button">
                {t("hero.learn")}
              </Button>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-muted">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div data-testid="stat-issues-reported">
                <div className="text-3xl md:text-4xl font-bold text-primary mb-2">12,847</div>
                <div className="text-muted-foreground">Issues Reported</div>
              </div>
              <div data-testid="stat-issues-resolved">
                <div className="text-3xl md:text-4xl font-bold text-secondary mb-2">9,234</div>
                <div className="text-muted-foreground">Issues Resolved</div>
              </div>
              <div data-testid="stat-success-rate">
                <div className="text-3xl md:text-4xl font-bold text-accent mb-2">85%</div>
                <div className="text-muted-foreground">Success Rate</div>
              </div>
              <div data-testid="stat-active-staff">
                <div className="text-3xl md:text-4xl font-bold text-primary mb-2">156</div>
                <div className="text-muted-foreground">Active Staff</div>
              </div>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="py-20 px-4">
          <div className="container mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-6" data-testid="about-title">About Civic Sphere</h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Empowering citizens to actively participate in improving their communities through technology-driven civic engagement.
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="bg-muted rounded-lg h-64 flex items-center justify-center">
                <Building2 className="h-32 w-32 text-muted-foreground" />
              </div>
              <div className="space-y-6">
                <div className="flex items-start space-x-4" data-testid="feature-community">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Users className="text-primary text-xl" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Community-Driven</h3>
                    <p className="text-muted-foreground">Citizens report issues directly from their mobile devices with photos, location data, and detailed descriptions.</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4" data-testid="feature-tracking">
                  <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                    <Clock className="text-secondary text-xl" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Real-Time Tracking</h3>
                    <p className="text-muted-foreground">Track the progress of reported issues from submission to resolution with automated status updates.</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4" data-testid="feature-analytics">
                  <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                    <TrendingUp className="text-accent text-xl" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Data-Driven Insights</h3>
                    <p className="text-muted-foreground">Advanced analytics help city staff prioritize issues and improve response times across departments.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 bg-muted px-4">
          <div className="container mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-6" data-testid="features-title">Powerful Features</h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Everything you need to report, track, and resolve civic issues efficiently.
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              <Card data-testid="feature-visual-reporting">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <Camera className="text-primary text-xl" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Visual Reporting</h3>
                  <p className="text-muted-foreground">Upload photos and videos to provide clear evidence of civic issues with automatic location tagging.</p>
                </CardContent>
              </Card>
              
              <Card data-testid="feature-ai-classification">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                    <Brain className="text-secondary text-xl" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">AI Classification</h3>
                  <p className="text-muted-foreground">Smart categorization of issues using AI to route reports to the appropriate departments automatically.</p>
                </CardContent>
              </Card>
              
              <Card data-testid="feature-community-voting">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                    <Vote className="text-accent text-xl" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Community Voting</h3>
                  <p className="text-muted-foreground">Citizens can upvote important issues to help prioritize which problems need immediate attention.</p>
                </CardContent>
              </Card>
              
              <Card data-testid="feature-mobile-first">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <Smartphone className="text-primary text-xl" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Mobile-First Design</h3>
                  <p className="text-muted-foreground">Optimized for mobile devices with offline reporting capabilities and automatic sync when connected.</p>
                </CardContent>
              </Card>
              
              <Card data-testid="feature-notifications">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                    <Bell className="text-secondary text-xl" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Real-time Notifications</h3>
                  <p className="text-muted-foreground">Get instant updates when your reported issues are assigned, in progress, or resolved by city staff.</p>
                </CardContent>
              </Card>
              
              <Card data-testid="feature-analytics-dashboard">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                    <BarChart3 className="text-accent text-xl" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Analytics Dashboard</h3>
                  <p className="text-muted-foreground">Comprehensive analytics for staff and admins to track performance and identify trends in civic issues.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* User Roles Section */}
        <section className="py-20 px-4">
          <div className="container mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-6" data-testid="roles-title">Three Ways to Participate</h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Whether you're a citizen, city staff member, or administrator, we have the right tools for your role.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <Card data-testid="role-citizen">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <User className="text-primary text-2xl" />
                  </div>
                  <h3 className="text-2xl font-semibold mb-4">Citizen</h3>
                  <ul className="text-muted-foreground space-y-3 text-left mb-6">
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="text-secondary text-sm" />
                      <span>Report civic issues with photos</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="text-secondary text-sm" />
                      <span>Track issue resolution progress</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="text-secondary text-sm" />
                      <span>Vote on community priorities</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="text-secondary text-sm" />
                      <span>View leaderboards and stats</span>
                    </li>
                  </ul>
                  <Button className="w-full" asChild data-testid="join-citizen-button">
                    <a href="/auth">Join as Citizen</a>
                  </Button>
                </CardContent>
              </Card>
              
              <Card data-testid="role-staff">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <HardHat className="text-secondary text-2xl" />
                  </div>
                  <h3 className="text-2xl font-semibold mb-4">City Staff</h3>
                  <ul className="text-muted-foreground space-y-3 text-left mb-6">
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="text-secondary text-sm" />
                      <span>Manage assigned civic issues</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="text-secondary text-sm" />
                      <span>Update issue status and progress</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="text-secondary text-sm" />
                      <span>Filter by location and category</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="text-secondary text-sm" />
                      <span>View performance analytics</span>
                    </li>
                  </ul>
                  <Button variant="secondary" className="w-full" asChild data-testid="staff-login-button">
                    <a href="/auth">Staff Login</a>
                  </Button>
                </CardContent>
              </Card>
              
              <Card data-testid="role-admin">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Shield className="text-accent text-2xl" />
                  </div>
                  <h3 className="text-2xl font-semibold mb-4">Administrator</h3>
                  <ul className="text-muted-foreground space-y-3 text-left mb-6">
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="text-secondary text-sm" />
                      <span>Manage staff accounts and roles</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="text-secondary text-sm" />
                      <span>Assign issues to staff members</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="text-secondary text-sm" />
                      <span>Monitor system-wide analytics</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="text-secondary text-sm" />
                      <span>Configure system settings</span>
                    </li>
                  </ul>
                  <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90" asChild data-testid="admin-access-button">
                    <a href="/auth">Admin Access</a>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Demo Section */}
        <section className="py-20 bg-muted px-4">
          <div className="container mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-6" data-testid="demo-title">See It In Action</h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Experience how citizens interact with civic issues through our Instagram-inspired feed interface.
              </p>
            </div>
            
            <div className="max-w-md mx-auto bg-card rounded-2xl shadow-lg overflow-hidden border border-border" data-testid="demo-mobile">
              {/* Mock Mobile Header */}
              <div className="bg-primary text-primary-foreground p-4 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Building2 className="text-lg" />
                  <span className="font-semibold">Civic Sphere</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Moon className="text-sm" />
                  <span className="text-sm">EN</span>
                </div>
              </div>
              
              {/* Mock Issue Feed */}
              <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
                {/* Sample Issue Posts */}
                {[
                  {
                    user: "JS",
                    name: "John Smith",
                    location: "Downtown",
                    time: "2 hours ago",
                    status: "pending",
                    description: "Large pothole on Main Street causing traffic delays. Urgent repair needed for safety.",
                    category: "Road Maintenance",
                    votes: 23,
                    comments: 5,
                  },
                  {
                    user: "MR",
                    name: "Maria Rodriguez",
                    location: "Park Avenue",
                    time: "4 hours ago",
                    status: "progress",
                    description: "Streetlight has been out for over a week. Safety concern for evening pedestrians.",
                    category: "Street Lighting",
                    votes: 18,
                    comments: 3,
                  },
                  {
                    user: "DK",
                    name: "David Kim",
                    location: "River District",
                    time: "1 day ago",
                    status: "resolved",
                    description: "Garbage collection missed this week. Bins are overflowing and attracting pests. ✓ Resolved",
                    category: "Waste Management",
                    votes: 31,
                    comments: 8,
                  },
                ].map((issue, index) => (
                  <Card key={index} className="overflow-hidden" data-testid={`demo-issue-${index}`}>
                    <CardContent className="p-0">
                      <div className="p-3 flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                          <span className="text-primary-foreground text-sm font-medium">{issue.user}</span>
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-sm">{issue.name}</div>
                          <div className="text-xs text-muted-foreground">{issue.location} • {issue.time}</div>
                        </div>
                        <Badge variant={issue.status === "pending" ? "default" : issue.status === "progress" ? "secondary" : "outline"}>
                          {issue.status === "pending" ? "Pending" : issue.status === "progress" ? "In Progress" : "Resolved"}
                        </Badge>
                      </div>
                      <div className="w-full h-32 bg-muted flex items-center justify-center">
                        <Camera className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <div className="p-3">
                        <p className="text-sm mb-2">{issue.description}</p>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <div className="flex items-center space-x-4">
                            <span className="flex items-center space-x-1">
                              <ThumbsUp className="h-3 w-3 text-primary" />
                              <span>{issue.votes}</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <MessageCircle className="h-3 w-3" />
                              <span>{issue.comments}</span>
                            </span>
                          </div>
                          <Badge variant="outline" className="text-xs">{issue.category}</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              
              {/* Mock Mobile Footer */}
              <div className="bg-card border-t border-border p-4 flex justify-around">
                <button className="flex flex-col items-center space-y-1 text-primary">
                  <MapPin className="h-4 w-4" />
                  <span className="text-xs">Home</span>
                </button>
                <button className="flex flex-col items-center space-y-1 text-muted-foreground">
                  <Camera className="h-4 w-4" />
                  <span className="text-xs">Report</span>
                </button>
                <button className="flex flex-col items-center space-y-1 text-muted-foreground">
                  <BarChart3 className="h-4 w-4" />
                  <span className="text-xs">Leaderboard</span>
                </button>
                <button className="flex flex-col items-center space-y-1 text-muted-foreground">
                  <User className="h-4 w-4" />
                  <span className="text-xs">Profile</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-4">
          <div className="container mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6" data-testid="cta-title">Ready to Make a Difference?</h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join thousands of engaged citizens and help build stronger, more responsive communities.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button size="lg" asChild data-testid="cta-register-button">
                <a href="/auth">
                  <User className="mr-2 h-4 w-4" />
                  Register as Citizen
                </a>
              </Button>
              <Button size="lg" variant="secondary" asChild data-testid="cta-staff-button">
                <a href="/auth">
                  <HardHat className="mr-2 h-4 w-4" />
                  Staff Portal
                </a>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12 px-4">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Building2 className="text-primary-foreground text-sm" />
                </div>
                <span className="text-xl font-bold">{t("app.name")}</span>
              </div>
              <p className="text-muted-foreground text-sm">
                Empowering communities through technology-driven civic engagement and transparent issue resolution.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#features" className="hover:text-foreground transition-colors">Features</a></li>
                <li><a href="#about" className="hover:text-foreground transition-colors">How it Works</a></li>
                <li><a href="/auth" className="hover:text-foreground transition-colors">Citizen Guide</a></li>
                <li><a href="/auth" className="hover:text-foreground transition-colors">Staff Portal</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Terms of Service</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Connect</h4>
              <div className="flex space-x-3">
                <a href="#" className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center hover:bg-accent transition-colors">
                  <span className="text-sm">T</span>
                </a>
                <a href="#" className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center hover:bg-accent transition-colors">
                  <span className="text-sm">F</span>
                </a>
                <a href="#" className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center hover:bg-accent transition-colors">
                  <span className="text-sm">I</span>
                </a>
              </div>
            </div>
          </div>
          
          <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 Civic Sphere. All rights reserved. Built for stronger communities.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
