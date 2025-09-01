import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
  Eye,
  Download,
  Trash2
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Dashboard() {
  const { user, authenticatedFetch } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const { data: recentVisits, isLoading: visitsLoading } = useQuery({
    queryKey: ["/api/visits/recent-with-patients"],
    queryFn: async () => {
      const response = await authenticatedFetch("/api/visits/recent-with-patients?limit=5");
      if (!response.ok) throw new Error("Failed to fetch recent visits");
      return response.json();
    },
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats/overview"],
    queryFn: async () => {
      const response = await authenticatedFetch("/api/stats/overview");
      if (!response.ok) throw new Error("Failed to fetch stats");
      return response.json();
    },
  });

  const deleteVisitMutation = useMutation({
    mutationFn: async (visitId: string) => {
      const response = await apiRequest("DELETE", `/api/visits/${visitId}`);
      if (!response.ok) throw new Error("Failed to delete visit");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visits/recent-with-patients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/overview"] });
      toast({
        title: "Success",
        description: "Visit deleted successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete visit. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDeleteVisit = (visitId: string) => {
    if (confirm("Are you sure you want to delete this visit? This action cannot be undone.")) {
      deleteVisitMutation.mutate(visitId);
    }
  };

  const handleDownloadPDF = async (visitId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast({
          title: "Error",
          description: "Authentication required. Please log in again.",
          variant: "destructive",
        });
        return;
      }

      const response = await fetch(`/api/visits/${visitId}/pdf/download`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to download PDF');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `health-screening-${visitId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast({
        title: "Success",
        description: "PDF downloaded successfully!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to download PDF. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (visitsLoading || statsLoading) {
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
                Ready to help keep our community healthy today!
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
          <Link href="/patients/create">
              <Card className="hover-lift cursor-pointer" data-testid="card-new-patient">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                        <UserPlus className="text-blue-600 h-6 w-6" />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-sm font-medium text-foreground">New Patient</h4>
                      <p className="text-xs text-muted-foreground">Register new patient</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
          </Link>

          <Link href="/patients/create">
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
          </Link>

          <Link href="/patients/search">
              <Card className="hover-lift cursor-pointer" data-testid="card-find-patient">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                        <Search className="text-purple-600 h-6 w-6" />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-sm font-medium text-foreground">Find Patient</h4>
                      <p className="text-xs text-muted-foreground">Search patient records</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
          </Link>

          <Link href="/screenings">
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
          </Link>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-foreground mb-4">Today's Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Patients"
            value={stats?.totalPatients?.toString() || "0"}
            icon={Users}
            iconColor="text-blue-600"
            iconBgColor="bg-blue-100"
          />
          <StatCard
            title="Completed Today"
            value={stats?.completedToday?.toString() || "0"}
            icon={ClipboardCheck}
            iconColor="text-green-600"
            iconBgColor="bg-green-100"
          />
          <StatCard
            title="Pending"
            value={stats?.pending?.toString() || "0"}
            icon={Clock}
            iconColor="text-amber-600"
            iconBgColor="bg-amber-100"
          />
          <StatCard
            title="High Risk"
            value={stats?.highRisk?.toString() || "0"}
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
                recentVisits.map((visit: any) => (
                  <div key={visit.id} className="flex items-center justify-between py-3 border-b border-border last:border-b-0">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                          <Users className="h-5 w-5 text-gray-600" />
                        </div>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-foreground">
                          {visit.patient?.firstName} {visit.patient?.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(visit.visitedAt).toLocaleDateString()} • {new Date(visit.visitedAt).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <TrafficChip value={visit.overallBand || "Pending"} band={visit.overallBand || "Grey"} />
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setLocation(`/visit/${visit.id}/results`)}
                        title="View Results"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDownloadPDF(visit.id)}
                        title="Download PDF"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDeleteVisit(visit.id)}
                        disabled={deleteVisitMutation.isPending}
                        title="Delete Visit"
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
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
              <Link href="/screenings">
                <Button variant="ghost" className="w-full text-primary hover:text-primary/80">
                  View All Screenings
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Scheduled Today */}
        <Card data-testid="scheduled-today">
          <CardHeader>
            <CardTitle>Scheduled Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              No appointments scheduled for today
            </div>
            <div className="mt-4">
              <Link href="/screenings">
                <Button variant="ghost" className="w-full text-primary hover:text-primary/80">
                  View Full Schedule
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
