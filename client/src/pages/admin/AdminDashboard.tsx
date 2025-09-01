import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/shared/StatCard";
import { 
  Settings, 
  Sliders, 
  BriefcaseMedical, 
  UserCog, 
  BarChart3, 
  Palette,
  Users,
  ClipboardCheck,
  TrendingUp,
  Database
} from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { useAuth } from "@/hooks/useAuth";

const adminTiles = [
  {
    title: "Threshold Management",
    description: "Configure health screening thresholds and risk bands",
    icon: Sliders,
    href: "/admin/thresholds",
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Resource Templates",
    description: "Manage pamphlets and educational resources",
    icon: BriefcaseMedical,
    href: "/admin/resources",
    color: "bg-green-100 text-green-600",
  },
  {
    title: "User Management",
    description: "Invite users and manage access permissions",
    icon: UserCog,
    href: "/admin/users",
    color: "bg-purple-100 text-purple-600",
  },
  {
    title: "Data Exports",
    description: "Export screening data and generate reports",
    icon: BarChart3,
    href: "/admin/exports",
    color: "bg-amber-100 text-amber-600",
  },
  {
    title: "Organization Branding",
    description: "Customize organization details and branding",
    icon: Palette,
    href: "/admin/branding",
    color: "bg-pink-100 text-pink-600",
  },
];

export default function AdminDashboard() {
  const { authenticatedFetch } = useAuth();
  
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/admin/stats"],
    queryFn: async () => {
      // Mock stats for now - in real app would fetch from backend
      return {
        totalUsers: 12,
        activeThresholds: 1,
        totalResources: 8,
        recentExports: 3,
      };
    },
  });

  const { data: branding } = useQuery({
    queryKey: ["/api/branding"],
    queryFn: async () => {
      const response = await authenticatedFetch("/api/branding");
      if (!response.ok) return null;
      return response.json();
    },
  });

  if (statsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in" data-testid="admin-dashboard">
      {/* Header */}
      <div className="mb-8">
        <div className="gradient-bg rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold mb-2">
                System Administration
              </h1>
              <p className="text-blue-100">
                Manage system settings, users, and configuration for {branding?.orgName || "HealthScreen Pro"}
              </p>
            </div>
            <div className="hidden md:block">
              <div className="rounded-lg w-32 h-20 bg-white/10 flex items-center justify-center">
                <Settings className="h-12 w-12 text-white/80" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-foreground mb-4">System Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Users"
            value={stats?.totalUsers || 0}
            icon={Users}
            iconColor="text-blue-600"
            iconBgColor="bg-blue-100"
          />
          <StatCard
            title="Active Thresholds"
            value={stats?.activeThresholds || 0}
            icon={Sliders}
            iconColor="text-green-600"
            iconBgColor="bg-green-100"
          />
          <StatCard
            title="Resources"
            value={stats?.totalResources || 0}
            icon={BriefcaseMedical}
            iconColor="text-purple-600"
            iconBgColor="bg-purple-100"
          />
          <StatCard
            title="Recent Exports"
            value={stats?.recentExports || 0}
            icon={Database}
            iconColor="text-amber-600"
            iconBgColor="bg-amber-100"
          />
        </div>
      </div>

      {/* Admin Functions */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-foreground mb-4">Administration</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {adminTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <Link key={tile.href} href={tile.href}>
                <a>
                  <Card className="hover-lift cursor-pointer" data-testid={`admin-tile-${tile.title.toLowerCase().replace(/\s+/g, '-')}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4">
                        <div className={`w-12 h-12 ${tile.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                          <Icon className="h-6 w-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base font-semibold text-foreground mb-2">
                            {tile.title}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {tile.description}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </a>
              </Link>
            );
          })}
        </div>
      </div>

      {/* System Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card data-testid="system-status">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>System Status</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Database Connection</span>
                <Badge variant="default" className="bg-green-100 text-green-800">
                  Healthy
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">API Services</span>
                <Badge variant="default" className="bg-green-100 text-green-800">
                  Operational
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Email Service</span>
                <Badge variant="default" className="bg-green-100 text-green-800">
                  Available
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">PDF Generation</span>
                <Badge variant="default" className="bg-green-100 text-green-800">
                  Ready
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="recent-activity">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <ClipboardCheck className="h-5 w-5" />
              <span>Recent Admin Activity</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-border last:border-b-0">
                <span>Threshold configuration updated</span>
                <span className="text-muted-foreground">2 hours ago</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border last:border-b-0">
                <span>New user invited</span>
                <span className="text-muted-foreground">1 day ago</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border last:border-b-0">
                <span>Resource template added</span>
                <span className="text-muted-foreground">2 days ago</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border last:border-b-0">
                <span>Data export completed</span>
                <span className="text-muted-foreground">3 days ago</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
