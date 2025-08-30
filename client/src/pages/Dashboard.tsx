import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/shared/StatCard";
import { TrafficChip } from "@/components/shared/TrafficChip";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { 
  Users, 
  ClipboardCheck, 
  Clock, 
  AlertTriangle,
  UserPlus,
  Search,
  FileText,
  Eye
} from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: recentVisits, isLoading: visitsLoading } = useQuery({
    queryKey: ["/api/visits/recent"],
    queryFn: async () => {
      const response = await fetch("/api/visits/recent?limit=5");
      if (!response.ok) throw new Error("Failed to fetch recent visits");
      return response.json();
    },
  });

  if (visitsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in" data-testid="dashboard">
      {/* Welcome Section */}
      <div className="mb-8">
        <div className="gradient-bg rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2" data-testid="welcome-message">
                Welcome back, {user?.firstName}
              </h2>
              <p className="text-blue-100">
                You have 3 screenings scheduled today. Let's keep our community healthy!
              </p>
            </div>
            <div className="hidden md:block">
              <div className="rounded-lg w-32 h-20 bg-white/10 flex items-center justify-center">
                <ClipboardCheck className="h-12 w-12 text-white/80" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/clients/create">
            <a>
              <Card className="hover-lift cursor-pointer" data-testid="card-new-client">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                        <UserPlus className="text-blue-600 h-6 w-6" />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-sm font-medium text-foreground">New Client</h4>
                      <p className="text-xs text-muted-foreground">Register new client</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </a>
          </Link>

          <Card className="hover-lift cursor-pointer" data-testid="card-start-screening">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-200 transition-colors">
                    <ClipboardCheck className="text-green-600 h-6 w-6" />
                  </div>
                </div>
                <div className="ml-4">
                  <h4 className="text-sm font-medium text-foreground">Start Screening</h4>
                  <p className="text-xs text-muted-foreground">Begin health assessment</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Link href="/clients/search">
            <a>
              <Card className="hover-lift cursor-pointer" data-testid="card-find-client">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                        <Search className="text-purple-600 h-6 w-6" />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-sm font-medium text-foreground">Find Client</h4>
                      <p className="text-xs text-muted-foreground">Search client records</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </a>
          </Link>

          <Card className="hover-lift cursor-pointer" data-testid="card-generate-report">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center group-hover:bg-amber-200 transition-colors">
                    <FileText className="text-amber-600 h-6 w-6" />
                  </div>
                </div>
                <div className="ml-4">
                  <h4 className="text-sm font-medium text-foreground">Generate Report</h4>
                  <p className="text-xs text-muted-foreground">Create health report</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-foreground mb-4">Today's Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Clients"
            value="1,247"
            icon={Users}
            iconColor="text-blue-600"
            iconBgColor="bg-blue-100"
          />
          <StatCard
            title="Completed Today"
            value="8"
            icon={ClipboardCheck}
            iconColor="text-green-600"
            iconBgColor="bg-green-100"
          />
          <StatCard
            title="Pending"
            value="3"
            icon={Clock}
            iconColor="text-amber-600"
            iconBgColor="bg-amber-100"
          />
          <StatCard
            title="High Risk"
            value="2"
            icon={AlertTriangle}
            iconColor="text-red-600"
            iconBgColor="bg-red-100"
          />
        </div>
      </div>

      {/* Recent Activity & Upcoming */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Recent Screenings */}
        <Card data-testid="recent-screenings">
          <CardHeader>
            <CardTitle>Recent Screenings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentVisits?.length > 0 ? (
                recentVisits.map((visit: any, index: number) => (
                  <div key={visit.id} className="flex items-center justify-between py-3 border-b border-border last:border-b-0">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                          <Users className="h-5 w-5 text-gray-600" />
                        </div>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-foreground">Visit {visit.id.slice(0, 8)}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(visit.visitedAt).toLocaleDateString()} • {new Date(visit.visitedAt).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <TrafficChip value={visit.overallBand || "Pending"} band={visit.overallBand || "Grey"} />
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No recent screenings found
                </div>
              )}
            </div>
            <div className="mt-4">
              <Button variant="ghost" className="w-full text-primary hover:text-primary/80">
                View All Screenings
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Scheduled Today */}
        <Card data-testid="scheduled-today">
          <CardHeader>
            <CardTitle>Scheduled Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-border last:border-b-0">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Clock className="text-blue-600 h-4 w-4" />
                    </div>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-foreground">Robert Johnson</p>
                    <p className="text-xs text-muted-foreground">2:00 PM • Annual Screening</p>
                  </div>
                </div>
                <Button size="sm" data-testid="button-start-visit">
                  Start
                </Button>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-border last:border-b-0">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <Clock className="text-green-600 h-4 w-4" />
                    </div>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-foreground">Lisa Chen</p>
                    <p className="text-xs text-muted-foreground">3:30 PM • Follow-up</p>
                  </div>
                </div>
                <Button size="sm">
                  Start
                </Button>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-border last:border-b-0">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                      <Clock className="text-amber-600 h-4 w-4" />
                    </div>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-foreground">David Park</p>
                    <p className="text-xs text-muted-foreground">4:15 PM • Health Check</p>
                  </div>
                </div>
                <Button size="sm">
                  Start
                </Button>
              </div>
            </div>
            <div className="mt-4">
              <Button variant="ghost" className="w-full text-primary hover:text-primary/80">
                View Full Schedule
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
