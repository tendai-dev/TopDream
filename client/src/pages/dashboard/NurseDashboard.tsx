import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  Stethoscope,
  Activity,
  Calendar,
  Plus,
  TrendingUp,
  Download,
  Trash2
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useClerkAuth";
import { UserButton } from "@clerk/clerk-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function NurseDashboard() {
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
    queryKey: ["/api/stats/nurse"],
    queryFn: async () => {
      const response = await authenticatedFetch("/api/stats/nurse");
      if (!response.ok) throw new Error("Failed to fetch stats");
      return response.json();
    },
  });

  const deleteVisitMutation = useMutation({
    mutationFn: async (visitId: string) => {
      const response = await authenticatedFetch(`/api/visits/${visitId}`, {
        method: "DELETE"
      });
      if (!response.ok) throw new Error("Failed to delete visit");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visits/recent-with-patients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/nurse"] });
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
      const response = await authenticatedFetch(`/api/visits/${visitId}/pdf/download`);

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
    <div className="animate-fade-in" data-testid="nurse-dashboard">
      {/* Welcome Section */}
      <div className="mb-8">
        <div className="gradient-bg rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2" data-testid="nurse-welcome">
                Welcome back, {user?.firstName}
              </h2>
              <p className="text-blue-100">
                Ready to provide excellent patient care today. You have {stats?.pendingScreenings || 0} screenings pending.
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:block">
                <div className="rounded-lg w-32 h-20 bg-white/10 flex items-center justify-center">
                  <Stethoscope className="h-12 w-12 text-white/80" />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <UserButton 
                  appearance={{
                    elements: {
                      avatarBox: "w-10 h-10",
                      userButtonPopoverCard: "bg-white shadow-lg border",
                      userButtonPopoverActionButton: "hover:bg-gray-50"
                    }
                  }}
                  showName={false}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Health Scans Section - Primary feature for nurses */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold text-foreground flex items-center">
              <Activity className="h-6 w-6 mr-2 text-blue-600" />
              Health Scans
            </h3>
            <p className="text-muted-foreground">Manage patient health screenings and assessments</p>
          </div>
          <Link href="/patients/create">
            <Button className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700" data-testid="button-new-screening">
              <Plus className="h-4 w-4 mr-2" />
              New Screening
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Link href="/patients/create">
            <Card className="hover-lift cursor-pointer border-2 hover:border-blue-200" data-testid="card-register-patient">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <UserPlus className="text-blue-600 h-6 w-6" />
                    </div>
                  </div>
                  <div className="ml-4">
                    <h4 className="text-sm font-medium text-foreground">Register Patient</h4>
                    <p className="text-xs text-muted-foreground">New patient registration</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/patients/search">
            <Card className="hover-lift cursor-pointer border-2 hover:border-green-200" data-testid="card-find-patient">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <Search className="text-green-600 h-6 w-6" />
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
            <Card className="hover-lift cursor-pointer border-2 hover:border-purple-200" data-testid="card-continue-screening">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <ClipboardCheck className="text-purple-600 h-6 w-6" />
                    </div>
                  </div>
                  <div className="ml-4">
                    <h4 className="text-sm font-medium text-foreground">Continue Screening</h4>
                    <p className="text-xs text-muted-foreground">Resume in-progress screening</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/reports">
            <Card className="hover-lift cursor-pointer border-2 hover:border-amber-200" data-testid="card-view-reports">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                      <FileText className="text-amber-600 h-6 w-6" />
                    </div>
                  </div>
                  <div className="ml-4">
                    <h4 className="text-sm font-medium text-foreground">View Reports</h4>
                    <p className="text-xs text-muted-foreground">Generated health reports</p>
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
            value={stats?.totalPatients || "0"}
            icon={Users}
            iconColor="text-blue-600"
            iconBgColor="bg-blue-100"
          />
          <StatCard
            title="Completed Today"
            value={stats?.completedToday || "0"}
            icon={ClipboardCheck}
            iconColor="text-green-600"
            iconBgColor="bg-green-100"
          />
          <StatCard
            title="Pending Screenings"
            value={stats?.pendingScreenings || "0"}
            icon={Clock}
            iconColor="text-amber-600"
            iconBgColor="bg-amber-100"
          />
          <StatCard
            title="High Risk Cases"
            value={stats?.highRiskCases || "0"}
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
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Recent Screenings</span>
            </CardTitle>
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
                        data-testid={`view-visit-${visit.id}`}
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

        {/* Performance Metrics */}
        <Card data-testid="performance-metrics">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Performance This Week</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Screenings Completed</p>
                  <p className="text-xs text-muted-foreground">This week</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-600">{stats?.weeklyCompleted || 0}</p>
                  <Badge variant="secondary" className="text-xs">+12% vs last week</Badge>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Average Time per Screening</p>
                  <p className="text-xs text-muted-foreground">This week</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-blue-600">{stats?.avgTimePerScreening || "25"}m</p>
                  <Badge variant="outline" className="text-xs">-2min vs target</Badge>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Patient Satisfaction</p>
                  <p className="text-xs text-muted-foreground">Average rating</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-purple-600">{stats?.patientSatisfaction || "4.8"}/5</p>
                  <Badge variant="secondary" className="text-xs">Excellent</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions for Health Screening */}
      <div className="mb-8">
        <Card data-testid="health-screening-workflow">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <ClipboardCheck className="h-5 w-5" />
              <span>Health Screening Workflow</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-white font-bold">1</span>
                </div>
                <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Patient Registration</h4>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Register new patients or search for existing ones to begin screening process
                </p>
              </div>
              <div className="text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-white font-bold">2</span>
                </div>
                <h4 className="font-semibold text-green-800 dark:text-green-200 mb-2">Health Assessment</h4>
                <p className="text-sm text-green-700 dark:text-green-300">
                  Complete comprehensive health screening including vitals, lifestyle, and blood work
                </p>
              </div>
              <div className="text-center p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
                <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-white font-bold">3</span>
                </div>
                <h4 className="font-semibold text-purple-800 dark:text-purple-200 mb-2">Results & Reports</h4>
                <p className="text-sm text-purple-700 dark:text-purple-300">
                  Review results, generate PDF reports, and manage follow-up care recommendations
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}