import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { TrafficChip } from "@/components/shared/TrafficChip";
import { 
  User, 
  Calendar, 
  FileText, 
  Heart,
  Clock,
  Download,
  Phone,
  Mail,
  AlertCircle
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function PatientDashboard() {
  const { user, authenticatedFetch } = useAuth();

  // Patient can only see their own data
  const { data: patientInfo, isLoading: patientLoading } = useQuery({
    queryKey: ["/api/patients/me"],
    queryFn: async () => {
      const response = await authenticatedFetch("/api/patients/me");
      if (!response.ok) throw new Error("Failed to fetch patient info");
      return response.json();
    },
  });

  const { data: visits, isLoading: visitsLoading } = useQuery({
    queryKey: ["/api/patients/me/visits"],
    queryFn: async () => {
      const response = await authenticatedFetch("/api/patients/me/visits");
      if (!response.ok) throw new Error("Failed to fetch visits");
      return response.json();
    },
  });

  if (patientLoading || visitsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in" data-testid="patient-dashboard">
      {/* Welcome Section */}
      <div className="mb-8">
        <div className="gradient-bg rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2" data-testid="patient-welcome">
                Welcome, {user?.firstName}
              </h2>
              <p className="text-blue-100">
                Access your health screening results and manage your appointments
              </p>
            </div>
            <div className="hidden md:block">
              <div className="rounded-lg w-32 h-20 bg-white/10 flex items-center justify-center">
                <Heart className="h-12 w-12 text-white/80" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Patient Information Card */}
      <div className="mb-8">
        <Card data-testid="patient-info-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>My Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {patientInfo ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Full Name</p>
                  <p className="text-foreground" data-testid="patient-name">
                    {patientInfo.firstName} {patientInfo.lastName}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Date of Birth</p>
                  <p className="text-foreground" data-testid="patient-dob">
                    {new Date(patientInfo.dateOfBirth).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Email</p>
                  <p className="text-foreground flex items-center" data-testid="patient-email">
                    <Mail className="h-4 w-4 mr-2" />
                    {patientInfo.email || "Not provided"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Phone</p>
                  <p className="text-foreground flex items-center" data-testid="patient-phone">
                    <Phone className="h-4 w-4 mr-2" />
                    {patientInfo.phone || "Not provided"}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  No patient information found. Please contact your healthcare provider.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Health Screening History */}
      <div className="mb-8">
        <Card data-testid="patient-visits">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>My Health Screenings ({visits?.length || 0})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {visits && visits.length > 0 ? (
              <div className="space-y-4">
                {visits.map((visit: any) => (
                  <div 
                    key={visit.id} 
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                    data-testid={`visit-${visit.id}`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <Calendar className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          {new Date(visit.visitedAt).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(visit.visitedAt).toLocaleTimeString()} • 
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
                      {visit.pdfUrl && (
                        <Button variant="outline" size="sm" data-testid={`download-report-${visit.id}`}>
                          <Download className="h-4 w-4 mr-2" />
                          Download Report
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  No health screenings found
                </p>
                <p className="text-sm text-muted-foreground">
                  Your health screening results will appear here once completed by a healthcare professional.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Health Tips */}
      <div className="mb-8">
        <Card data-testid="health-tips">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Heart className="h-5 w-5" />
              <span>Health Tips</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                <h4 className="font-semibold text-green-800 dark:text-green-200 mb-2">Stay Active</h4>
                <p className="text-sm text-green-700 dark:text-green-300">
                  Regular physical activity helps maintain healthy blood pressure and cholesterol levels.
                </p>
              </div>
              <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Healthy Eating</h4>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  A balanced diet rich in fruits and vegetables supports overall health and wellbeing.
                </p>
              </div>
              <div className="p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
                <h4 className="font-semibold text-purple-800 dark:text-purple-200 mb-2">Regular Check-ups</h4>
                <p className="text-sm text-purple-700 dark:text-purple-300">
                  Schedule regular health screenings to monitor your health and catch issues early.
                </p>
              </div>
              <div className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg">
                <h4 className="font-semibold text-amber-800 dark:text-amber-200 mb-2">Stress Management</h4>
                <p className="text-sm text-amber-700 dark:text-amber-300">
                  Practice stress reduction techniques like meditation or deep breathing exercises.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contact Information */}
      <div className="mb-8">
        <Card data-testid="contact-info">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Phone className="h-5 w-5" />
              <span>Need Help?</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Phone className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Healthcare Provider</p>
                  <p className="text-sm text-muted-foreground">Contact your assigned healthcare professional</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Mail className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Support Team</p>
                  <p className="text-sm text-muted-foreground">Get technical support and assistance</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}