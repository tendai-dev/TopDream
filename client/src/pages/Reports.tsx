import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart3, 
  FileText, 
  Download, 
  TrendingUp,
  Users,
  Calendar,
  AlertTriangle,
  CheckCircle
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function Reports() {
  const { user, authenticatedFetch } = useAuth();

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats/overview"],
    queryFn: async () => {
      const response = await authenticatedFetch("/api/stats/overview");
      if (!response.ok) throw new Error("Failed to fetch stats");
      return response.json();
    },
  });

  const { data: visits, isLoading: visitsLoading } = useQuery({
    queryKey: ["/api/visits/recent"],
    queryFn: async () => {
      const response = await authenticatedFetch("/api/visits/recent?limit=50");
      if (!response.ok) throw new Error("Failed to fetch visits");
      return response.json();
    },
  });

  if (statsLoading || visitsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Calculate some basic metrics from the data
  const completedVisits = visits?.filter((v: any) => v.status === 'completed') || [];
  const greenBandCount = visits?.filter((v: any) => v.overallBand === 'Green') || [];
  const amberBandCount = visits?.filter((v: any) => v.overallBand === 'Amber') || [];
  const redBandCount = visits?.filter((v: any) => v.overallBand === 'Red') || [];

  return (
    <div className="animate-fade-in" data-testid="reports-page">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Health Reports & Analytics
            </h1>
            <p className="text-muted-foreground">
              View comprehensive health screening reports and performance metrics
            </p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" data-testid="button-export-data">
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </Button>
            <Button data-testid="button-generate-report">
              <FileText className="h-4 w-4 mr-2" />
              Generate Report
            </Button>
          </div>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Patients</p>
                <p className="text-2xl font-semibold">{stats?.totalPatients || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed Screenings</p>
                <p className="text-2xl font-semibold">{completedVisits.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Health Score Average</p>
                <p className="text-2xl font-semibold">
                  {greenBandCount.length > 0 ? 
                    Math.round((greenBandCount.length / (greenBandCount.length + amberBandCount.length + redBandCount.length)) * 100) : 0}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">High Risk Cases</p>
                <p className="text-2xl font-semibold">{redBandCount.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Health Band Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Health Band Distribution</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-green-500 rounded"></div>
                  <span className="text-sm font-medium">Green (Healthy)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-muted-foreground">{greenBandCount.length}</span>
                  <Badge variant="outline" className="text-green-600 border-green-200">
                    {visits?.length > 0 ? Math.round((greenBandCount.length / visits.length) * 100) : 0}%
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-amber-500 rounded"></div>
                  <span className="text-sm font-medium">Amber (Monitor)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-muted-foreground">{amberBandCount.length}</span>
                  <Badge variant="outline" className="text-amber-600 border-amber-200">
                    {visits?.length > 0 ? Math.round((amberBandCount.length / visits.length) * 100) : 0}%
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-red-500 rounded"></div>
                  <span className="text-sm font-medium">Red (High Risk)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-muted-foreground">{redBandCount.length}</span>
                  <Badge variant="outline" className="text-red-600 border-red-200">
                    {visits?.length > 0 ? Math.round((redBandCount.length / visits.length) * 100) : 0}%
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Recent Activity</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {visits && visits.length > 0 ? (
                visits.slice(0, 5).map((visit: any) => (
                  <div key={visit.id} className="flex items-center justify-between py-2 border-b border-border last:border-b-0">
                    <div>
                      <p className="text-sm font-medium">
                        Visit {visit.id.slice(0, 8)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(visit.visitedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {visit.overallBand && (
                        <Badge 
                          variant="outline"
                          className={
                            visit.overallBand === 'Green' ? 'text-green-600 border-green-200' :
                            visit.overallBand === 'Amber' ? 'text-amber-600 border-amber-200' :
                            'text-red-600 border-red-200'
                          }
                        >
                          {visit.overallBand}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No recent activity to display
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Available Reports */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>Available Reports</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors cursor-pointer">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-medium">Monthly Summary</h4>
                  <p className="text-sm text-muted-foreground">Comprehensive monthly report</p>
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Generate
              </Button>
            </div>

            <div className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors cursor-pointer">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Users className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h4 className="font-medium">Patient Demographics</h4>
                  <p className="text-sm text-muted-foreground">Age, gender, risk distribution</p>
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Generate
              </Button>
            </div>

            <div className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors cursor-pointer">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <h4 className="font-medium">High Risk Report</h4>
                  <p className="text-sm text-muted-foreground">Patients requiring follow-up</p>
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Generate
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}