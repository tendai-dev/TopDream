import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Badge } from "@/components/ui/badge";
import { TrafficChip } from "@/components/shared/TrafficChip";
import { 
  ClipboardCheck, 
  Calendar, 
  Users, 
  Plus,
  Eye,
  FileText,
  AlertCircle
} from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export default function Screenings() {
  const { user, authenticatedFetch } = useAuth();

  const { data: visits, isLoading } = useQuery({
    queryKey: ["/api/visits/recent"],
    queryFn: async () => {
      const response = await authenticatedFetch("/api/visits/recent?limit=20");
      if (!response.ok) throw new Error("Failed to fetch visits");
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in" data-testid="screenings-page">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Health Screenings
            </h1>
            <p className="text-muted-foreground">
              Manage and review patient health screenings
            </p>
          </div>
          <div className="flex space-x-3">
            <Link href="/patients/search">
              <Button variant="outline" data-testid="button-find-patient">
                <Users className="h-4 w-4 mr-2" />
                Find Patient
              </Button>
            </Link>
            <Link href="/patients/create">
              <Button data-testid="button-new-screening">
                <Plus className="h-4 w-4 mr-2" />
                New Screening
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <ClipboardCheck className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Screenings</p>
                <p className="text-2xl font-semibold">{visits?.length || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-semibold">
                  {visits?.filter((v: any) => v.status === 'completed').length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <Calendar className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-semibold">
                  {visits?.filter((v: any) => v.status === 'in_progress').length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Requires Follow-up</p>
                <p className="text-2xl font-semibold">
                  {visits?.filter((v: any) => v.referralFlag).length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Screenings List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <ClipboardCheck className="h-5 w-5" />
            <span>Recent Screenings</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {visits && visits.length > 0 ? (
            <div className="space-y-4">
              {visits.map((visit: any) => (
                <div 
                  key={visit.id} 
                  className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                  data-testid={`screening-${visit.id}`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <ClipboardCheck className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">
                        Visit {visit.id.slice(0, 8)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(visit.visitedAt).toLocaleDateString()} • 
                        {new Date(visit.visitedAt).toLocaleTimeString()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Status: {visit.status?.replace('_', ' ') || 'In Progress'}
                      </p>
                      {visit.notes && (
                        <p className="text-sm text-muted-foreground mt-1">{visit.notes}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    {visit.overallBand && (
                      <TrafficChip value={visit.overallBand} band={visit.overallBand} />
                    )}
                    {visit.referralFlag && (
                      <Badge variant="destructive" className="text-xs">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Follow-up Required
                      </Badge>
                    )}
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="sm" data-testid={`button-view-${visit.id}`}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      {visit.pdfUrl && (
                        <Button variant="ghost" size="sm" data-testid={`button-pdf-${visit.id}`}>
                          <FileText className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <ClipboardCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No screenings found</h3>
              <p className="text-muted-foreground mb-4">
                Start your first patient screening to see results here.
              </p>
              <Link href="/patients/create">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Screening
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}