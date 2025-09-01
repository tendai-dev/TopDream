import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrafficChip } from "@/components/shared/TrafficChip";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { ArrowLeft, Calendar, FileText, Plus, User } from "lucide-react";
import { Link } from "wouter";
import { Patient, Visit } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";

interface PatientHistoryProps {
  patientId: string;
}

export default function PatientHistory({ patientId }: PatientHistoryProps) {
  const { authenticatedFetch } = useAuth();
  
  const { data: patient, isLoading: patientLoading } = useQuery({
    queryKey: ["/api/patients", patientId],
    queryFn: async () => {
      const response = await authenticatedFetch(`/api/patients/${patientId}`);
      if (!response.ok) throw new Error("Failed to fetch patient");
      return response.json();
    },
  });

  const { data: visits, isLoading: visitsLoading } = useQuery({
    queryKey: ["/api/patients", patientId, "visits"],
    queryFn: async () => {
      const response = await authenticatedFetch(`/api/patients/${patientId}/visits`);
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

  if (!patient) {
    return (
      <div className="text-center py-8">
        <p className="text-destructive">Patient not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto" data-testid="patient-history">
      <div className="mb-8">
        <div className="flex items-center space-x-4">
          <Link href="/patients/search">
            <Button variant="outline" size="sm" data-testid="button-back">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Search
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Patient History</h1>
            <p className="text-muted-foreground">View all visits and health screenings</p>
          </div>
        </div>
      </div>

      {/* Client Information */}
      <Card className="mb-8" data-testid="patient-info">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <User className="h-5 w-5" />
            <span>Patient Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Name</p>
              <p className="text-foreground" data-testid="patient-name">
                {patient.firstName} {patient.lastName}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Date of Birth</p>
              <p className="text-foreground" data-testid="patient-dob">
                {new Date(patient.dateOfBirth).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Email</p>
              <p className="text-foreground" data-testid="patient-email">
                {patient.email || "Not provided"}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Phone</p>
              <p className="text-foreground" data-testid="patient-phone">
                {patient.phone || "Not provided"}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 mt-4">
            {patient.consentEmail && (
              <Badge variant="outline" className="text-xs">Email Consent</Badge>
            )}
            {patient.consentReferral && (
              <Badge variant="outline" className="text-xs">Referral Consent</Badge>
            )}
          </div>

          <div className="flex justify-end mt-4">
            <Button data-testid="button-new-visit">
              <Plus className="h-4 w-4 mr-2" />
              Start New Visit
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Visit History */}
      <Card data-testid="visit-history">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>Visit History ({visits?.length || 0})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {visits && visits.length > 0 ? (
            <div className="space-y-4">
              {visits.map((visit: Visit) => (
                <div 
                  key={visit.id} 
                  className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                  data-testid={`visit-item-${visit.id}`}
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
                      <Badge variant="destructive" className="text-xs">Referral Required</Badge>
                    )}
                    <div className="flex space-x-2">
                      {visit.pdfUrl && (
                        <Button variant="outline" size="sm" data-testid={`button-view-pdf-${visit.id}`}>
                          <FileText className="h-4 w-4 mr-2" />
                          View PDF
                        </Button>
                      )}
                      {visit.status === "in_progress" && (
                        <Link href={`/visit/${visit.id}/family`}>
                          <a>
                            <Button size="sm" data-testid={`button-continue-visit-${visit.id}`}>
                              Continue Visit
                            </Button>
                          </a>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No Visit History</h3>
              <p className="text-muted-foreground mb-4">
                This client hasn't had any health screenings yet.
              </p>
              <Button data-testid="button-first-visit">
                <Plus className="h-4 w-4 mr-2" />
                Start First Visit
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
