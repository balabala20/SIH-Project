import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/contexts/theme-context";
import { useLanguage } from "@/contexts/language-context";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  Building2, 
  Moon, 
  Sun, 
  Bell, 
  LogOut,
  User,
  Settings,
  ChevronDown
} from "lucide-react";
import type { User as UserType } from "@shared/schema";

interface HeaderProps {
  title: string;
  user: UserType;
  showProfile?: boolean;
  showNotifications?: boolean;
}

export function Header({ title, user, showProfile = true, showNotifications = false }: HeaderProps) {
  const { logoutMutation } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage } = useLanguage();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-accent text-accent-foreground";
      case "staff":
        return "bg-secondary text-secondary-foreground";
      default:
        return "bg-primary text-primary-foreground";
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-b border-border">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Left side - Logo and title */}
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Building2 className="text-primary-foreground text-sm" />
          </div>
          <h1 className="text-lg font-bold text-foreground" data-testid="header-title">
            {title}
          </h1>
        </div>

        {/* Right side - Controls */}
        <div className="flex items-center space-x-3">
          {/* Language Selector */}
          <Select value={language} onValueChange={(value) => setLanguage(value as any)}>
            <SelectTrigger className="w-16 h-8" data-testid="language-selector">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">EN</SelectItem>
              <SelectItem value="hi">हिं</SelectItem>
              <SelectItem value="te">తె</SelectItem>
            </SelectContent>
          </Select>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            className="w-8 h-8 p-0"
            data-testid="theme-toggle"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          {/* Notifications */}
          {showNotifications && (
            <Button
              variant="ghost"
              size="sm"
              className="w-8 h-8 p-0 relative"
              data-testid="notifications-button"
            >
              <Bell className="h-4 w-4" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full text-xs text-destructive-foreground flex items-center justify-center">
                3
              </div>
            </Button>
          )}

          {/* Profile Menu */}
          {showProfile && (
            <Popover open={showProfileMenu} onOpenChange={setShowProfileMenu}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 gap-2"
                  data-testid="profile-menu-trigger"
                >
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-xs">
                      {user.fullName.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-64">
                <div className="space-y-3">
                  {/* User Info */}
                  <div className="flex items-center gap-3 pb-3 border-b border-border">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback>
                        {user.fullName.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate" data-testid="profile-name">
                        {user.fullName}
                      </div>
                      <div className="text-sm text-muted-foreground truncate">
                        {user.email}
                      </div>
                      <Badge className={`text-xs mt-1 ${getRoleColor(user.role)}`} data-testid="profile-role">
                        {user.role.toUpperCase()}
                      </Badge>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="space-y-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start gap-2"
                      data-testid="profile-settings"
                    >
                      <User className="h-4 w-4" />
                      Profile Settings
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start gap-2"
                      data-testid="app-settings"
                    >
                      <Settings className="h-4 w-4" />
                      App Settings
                    </Button>
                    
                    <div className="border-t border-border pt-1 mt-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start gap-2 text-destructive hover:text-destructive"
                        onClick={handleLogout}
                        disabled={logoutMutation.isPending}
                        data-testid="logout-button"
                      >
                        <LogOut className="h-4 w-4" />
                        {logoutMutation.isPending ? "Logging out..." : "Logout"}
                      </Button>
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          )}
        </div>
      </div>
    </header>
  );
}
