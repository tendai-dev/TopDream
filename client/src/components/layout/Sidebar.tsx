import { Link, useLocation } from "wouter";
import { Heart, LayoutDashboard, Users, ClipboardCheck, BarChart3, Settings, BriefcaseMedical, UserCog, Sliders } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Patients", href: "/patients/search", icon: Users },
  { name: "Screenings", href: "/screenings", icon: ClipboardCheck },
  { name: "Reports", href: "/reports", icon: BarChart3 },
];

const adminNavigation = [
  { name: "Thresholds", href: "/admin/thresholds", icon: Sliders },
  { name: "Resources", href: "/admin/resources", icon: BriefcaseMedical },
  { name: "Users", href: "/admin/users", icon: UserCog },
  { name: "Exports", href: "/admin/exports", icon: BarChart3 },
  { name: "Branding", href: "/admin/branding", icon: Settings },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user, signOut } = useAuth();

  const isActive = (href: string) => {
    if (href === "/") return location === "/";
    return location.startsWith(href);
  };

  return (
    <div className="hidden lg:flex lg:flex-shrink-0" data-testid="sidebar">
      <div className="flex flex-col w-64 bg-card border-r border-border">
        {/* Logo */}
        <div className="flex items-center h-16 flex-shrink-0 px-4 bg-card border-b border-border">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Heart className="text-primary-foreground h-4 w-4" />
              </div>
            </div>
            <div className="ml-3">
              <h1 className="text-lg font-semibold text-foreground">TopDream Health Scan</h1>
            </div>
          </div>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.name} href={item.href}>
                <div 
                  className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                    isActive(item.href)
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                  data-testid={`nav-${item.name.toLowerCase()}`}
                >
                  <Icon className="mr-3 h-4 w-4" />
                  {item.name}
                </div>
              </Link>
            );
          })}
          
          {/* Admin Section */}
          {user?.role === "admin" && (
            <div className="pt-4">
              <div className="px-2 py-1">
                <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Admin
                </h3>
              </div>
              {adminNavigation.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.name} href={item.href}>
                    <div 
                      className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                        isActive(item.href)
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                      data-testid={`admin-nav-${item.name.toLowerCase()}`}
                    >
                      <Icon className="mr-3 h-4 w-4" />
                      {item.name}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </nav>
        
        {/* User Profile */}
        <div className="flex-shrink-0 border-t border-border p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Avatar className="h-8 w-8">
                <AvatarImage src="" alt={user?.firstName} />
                <AvatarFallback>
                  {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="ml-3">
                <p className="text-sm font-medium text-foreground" data-testid="user-name">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-muted-foreground" data-testid="user-role">
                  {user?.role === "nurse" ? "Nurse Practitioner" : user?.role}
                </p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => signOut()}
              data-testid="button-signout"
            >
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
