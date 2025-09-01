import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { TrafficChip } from "@/components/shared/TrafficChip";
import { ResultCell } from "@/components/shared/ResultCell";
import { VisitNavigation } from "@/components/shared/VisitNavigation";
import { FileText, AlertTriangle, CheckCircle, FileX, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  calculateBMI, 
  calculateWaistHeightRatio, 
  calculateCholesterolRatio, 
  calculateBPAverage,
  getHealthBand,
  getHealthAdvice
} from "@/components/shared/HealthCalculations";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";

interface ResultsProps {
  visitId: string;
}

export default function Results({ visitId }: ResultsProps) {
  const [notes, setNotes] = useState("");
  const [selectedResources, setSelectedResources] = useState<string[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { authenticatedFetch } = useAuth();

  // Fetch all visit data
  const { data: visit, isLoading: visitLoading } = useQuery({
    queryKey: ["/api/visits", visitId],
    queryFn: async () => {
      const response = await authenticatedFetch(`/api/visits/${visitId}`);
      if (!response.ok) throw new Error("Failed to fetch visit");
      return response.json();
    },
  });

  const { data: familyHistory } = useQuery({
    queryKey: ["/api/visits", visitId, "family-history"],
    queryFn: async () => {
      const response = await authenticatedFetch(`/api/visits/${visitId}/family-history`);
      if (!response.ok) return null;
      return response.json();
    },
  });

  const { data: lifestyle } = useQuery({
    queryKey: ["/api/visits", visitId, "lifestyle"],
    queryFn: async () => {
      const response = await authenticatedFetch(`/api/visits/${visitId}/lifestyle`);
      if (!response.ok) return null;
      return response.json();
    },
  });

  const { data: physical } = useQuery({
    queryKey: ["/api/visits", visitId, "physical"],
    queryFn: async () => {
      const response = await authenticatedFetch(`/api/visits/${visitId}/physical`);
      if (!response.ok) return null;
      return response.json();
    },
  });

  const { data: vitals } = useQuery({
    queryKey: ["/api/visits", visitId, "vitals"],
    queryFn: async () => {
      const response = await authenticatedFetch(`/api/visits/${visitId}/vitals`);
      if (!response.ok) return null;
      return response.json();
    },
  });

  const { data: bloods } = useQuery({
    queryKey: ["/api/visits", visitId, "bloods"],
    queryFn: async () => {
      const response = await authenticatedFetch(`/api/visits/${visitId}/bloods`);
      if (!response.ok) return null;
      return response.json();
    },
  });

  const { data: resources } = useQuery({
    queryKey: ["/api/resources"],
    queryFn: async () => {
      const response = await authenticatedFetch("/api/resources");
      if (!response.ok) throw new Error("Failed to fetch resources");
      return response.json();
    },
  });

  const updateVisitMutation = useMutation({
    mutationFn: async (updateData: { notes?: string; overallBand?: string; referralFlag?: boolean; referralReason?: string }) => {
      const response = await apiRequest("PUT", `/api/visits/${visitId}`, updateData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visits", visitId] });
      toast({
        title: "Success",
        description: "Visit updated successfully!",
      });
    },
  });

  if (visitLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Calculate all health metrics
  const calculations = {
    bmi: physical ? calculateBMI(physical.heightCm, physical.weightKg) : 0,
    whr: physical ? calculateWaistHeightRatio(physical.waistCm, physical.heightCm) : 0,
    cholRatio: bloods ? calculateCholesterolRatio(bloods.cholTotal, bloods.hdl) : 0,
    bpAverage: vitals ? calculateBPAverage([
      { sys: vitals.bpSys1, dia: vitals.bpDia1 },
      ...(vitals.bpSys2 && vitals.bpDia2 ? [{ sys: vitals.bpSys2, dia: vitals.bpDia2 }] : []),
      ...(vitals.bpSys3 && vitals.bpDia3 ? [{ sys: vitals.bpSys3, dia: vitals.bpDia3 }] : []),
    ]) : { sys: 0, dia: 0 },
  };

  // Calculate health bands
  const healthResults = [
    { label: "BMI", value: calculations.bmi, unit: "kg/m²", metricKey: "bmi" },
    { label: "Waist/Height Ratio", value: calculations.whr, unit: "", metricKey: "whr" },
    { label: "Systolic BP", value: calculations.bpAverage.sys, unit: "mmHg", metricKey: "bp_sys" },
    { label: "Diastolic BP", value: calculations.bpAverage.dia, unit: "mmHg", metricKey: "bp_dia" },
    { label: "Heart Rate", value: vitals?.heartRateBpm || 0, unit: "bpm", metricKey: "hr" },
    { label: "Total Cholesterol", value: bloods?.cholTotal || 0, unit: "mmol/L", metricKey: "chol_total" },
    { label: "HDL Cholesterol", value: bloods?.hdl || 0, unit: "mmol/L", metricKey: "hdl" },
    { label: "Cholesterol Ratio", value: calculations.cholRatio, unit: "", metricKey: "chol_ratio" },
    { label: "Glucose", value: bloods?.glucose || 0, unit: "mmol/L", metricKey: "glucose" },
  ].filter(result => result.value > 0);

  // Determine overall band (worst case)
  const bands = healthResults.map(result => getHealthBand(result.value, result.metricKey));
  const overallBand = bands.includes("Red") ? "Red" : bands.includes("Amber") ? "Amber" : "Green";

  // Get relevant resources based on amber/red metrics
  const amberRedMetrics = healthResults
    .filter(result => {
      const band = getHealthBand(result.value, result.metricKey);
      return band === "Amber" || band === "Red";
    })
    .map(result => result.metricKey);

  const suggestedResources = resources?.filter((resource: any) => 
    resource.metricKeys.some((key: string) => amberRedMetrics.includes(key))
  ) || [];

  const handleGeneratePDF = async () => {
    // Update visit with final notes and overall band
    await updateVisitMutation.mutateAsync({
      notes,
      overallBand,
      referralFlag: overallBand === "Red",
      referralReason: overallBand === "Red" ? "High risk health screening results require medical attention" : undefined,
    });
    
    // Navigate to PDF preview
    // This would be handled by the VisitNavigation component
  };

  const riskSummary = {
    Red: "High Risk - Immediate medical attention recommended",
    Amber: "Moderate Risk - Lifestyle modifications and monitoring recommended", 
    Green: "Low Risk - Continue current healthy lifestyle"
  };

  return (
    <div className="max-w-4xl mx-auto" data-testid="results">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground flex items-center">
          <FileText className="h-6 w-6 mr-2" />
          Health Screening Results
        </h1>
        <p className="text-muted-foreground mt-2">
          Review the comprehensive health assessment results and recommendations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Results Summary */}
        <div className="lg:col-span-2 space-y-6">
          {/* Overall Assessment */}
          <Card data-testid="overall-assessment">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Overall Assessment</span>
                <TrafficChip value={overallBand} band={overallBand} />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`p-4 rounded-lg border ${
                overallBand === "Red" ? "bg-red-50 border-red-200" :
                overallBand === "Amber" ? "bg-amber-50 border-amber-200" :
                "bg-green-50 border-green-200"
              }`}>
                <div className="flex items-center space-x-2 mb-2">
                  {overallBand === "Red" ? (
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                  ) : overallBand === "Amber" ? (
                    <AlertTriangle className="h-5 w-5 text-amber-600" />
                  ) : (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  )}
                  <h3 className={`font-medium ${
                    overallBand === "Red" ? "text-red-900" :
                    overallBand === "Amber" ? "text-amber-900" :
                    "text-green-900"
                  }`}>
                    {riskSummary[overallBand]}
                  </h3>
                </div>
                <p className={`text-sm ${
                  overallBand === "Red" ? "text-red-700" :
                  overallBand === "Amber" ? "text-amber-700" :
                  "text-green-700"
                }`}>
                  Based on {healthResults.length} health metrics assessed during this screening.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Health Metrics */}
          <Card data-testid="health-metrics">
            <CardHeader>
              <CardTitle>Health Metrics Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                {healthResults.map((result) => (
                  <ResultCell
                    key={result.metricKey}
                    label={result.label}
                    value={result.value}
                    unit={result.unit}
                    metricKey={result.metricKey}
                    showAdvice={false}
                  />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Questionnaire Summary */}
          <Card data-testid="questionnaire-summary">
            <CardHeader>
              <CardTitle>Lifestyle & Family History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-2">Lifestyle Factors</h4>
                  <div className="space-y-1 text-sm">
                    <p>Smoking: <span className="font-medium">{lifestyle?.smokingStatus || "Not recorded"}</span></p>
                    <p>Alcohol: <span className="font-medium">{lifestyle?.alcoholPattern || "Not recorded"}</span></p>
                    <p>Exercise: <span className="font-medium">{lifestyle?.exerciseLevel || "Not recorded"}</span></p>
                    <p>Diet Quality: <span className="font-medium">{lifestyle?.dietQuality || "Not recorded"}</span></p>
                    <p>Sleep: <span className="font-medium">{lifestyle?.sleepHours ? `${lifestyle.sleepHours} hours` : "Not recorded"}</span></p>
                    <p>Stress Level: <span className="font-medium">{lifestyle?.stressLevel ? `${lifestyle.stressLevel}/10` : "Not recorded"}</span></p>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Family History</h4>
                  <div className="space-y-1 text-sm">
                    {familyHistory ? (
                      <>
                        {familyHistory.heartDisease && <Badge variant="outline" className="mr-1 mb-1">Heart Disease</Badge>}
                        {familyHistory.hypertension && <Badge variant="outline" className="mr-1 mb-1">Hypertension</Badge>}
                        {familyHistory.highCholesterol && <Badge variant="outline" className="mr-1 mb-1">High Cholesterol</Badge>}
                        {familyHistory.diabetes && <Badge variant="outline" className="mr-1 mb-1">Diabetes</Badge>}
                        {familyHistory.stroke && <Badge variant="outline" className="mr-1 mb-1">Stroke</Badge>}
                        {familyHistory.suddenDeath && <Badge variant="outline" className="mr-1 mb-1">Sudden Death</Badge>}
                        {!Object.values(familyHistory).some(Boolean) && (
                          <p className="text-muted-foreground">No family history of concern</p>
                        )}
                      </>
                    ) : (
                      <p className="text-muted-foreground">Not recorded</p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          <Card data-testid="screening-notes">
            <CardHeader>
              <CardTitle>Screening Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Add any additional notes or observations about this screening..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                data-testid="textarea-notes"
              />
            </CardContent>
          </Card>
        </div>

        {/* Recommendations & Resources */}
        <div className="space-y-6">
          {/* Recommended Resources */}
          <Card data-testid="recommended-resources">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Recommended Resources</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {suggestedResources.length > 0 ? (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground mb-3">
                    Based on the screening results, these resources are recommended:
                  </p>
                  {suggestedResources.map((resource: any) => (
                    <div key={resource.id} className="flex items-start space-x-3">
                      <Checkbox
                        id={resource.id}
                        checked={selectedResources.includes(resource.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedResources([...selectedResources, resource.id]);
                          } else {
                            setSelectedResources(selectedResources.filter(id => id !== resource.id));
                          }
                        }}
                        data-testid={`checkbox-resource-${resource.id}`}
                      />
                      <div className="grid gap-1.5 leading-none">
                        <label
                          htmlFor={resource.id}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {resource.name}
                        </label>
                        <p className="text-xs text-muted-foreground">
                          {resource.type === "pamphlet" ? "Information pamphlet" : "Email template"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <FileX className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    No specific resources recommended for current results.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Consent Status */}
          {visit?.client && (
            <Card data-testid="consent-status">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Mail className="h-5 w-5" />
                  <span>Client Consent</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span>Email Report:</span>
                    <Badge variant={visit.client.consentEmail ? "default" : "secondary"}>
                      {visit.client.consentEmail ? "Consented" : "Not Consented"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Referral Sharing:</span>
                    <Badge variant={visit.client.consentReferral ? "default" : "secondary"}>
                      {visit.client.consentReferral ? "Consented" : "Not Consented"}
                    </Badge>
                  </div>
                  {visit.client.email && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Report will be sent to: {visit.client.email}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <div className="mt-8">
        <VisitNavigation
          visitId={visitId}
          onNext={handleGeneratePDF}
          nextDisabled={updateVisitMutation.isPending}
          nextLabel={updateVisitMutation.isPending ? "Saving..." : "Generate PDF Report"}
        />
      </div>
    </div>
  );
}
