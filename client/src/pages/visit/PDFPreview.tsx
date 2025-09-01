import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { ArrowLeft, FileText, Send, Save, Download, Mail, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";

interface PDFPreviewProps {
  visitId: string;
}

export default function PDFPreview({ visitId }: PDFPreviewProps) {
  const [recipientEmail, setRecipientEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const { toast } = useToast();
  const { authenticatedFetch } = useAuth();
  const queryClient = useQueryClient();

  const { data: visit, isLoading } = useQuery({
    queryKey: ["/api/visits", visitId],
    queryFn: async () => {
      const response = await authenticatedFetch(`/api/visits/${visitId}`);
      if (!response.ok) throw new Error("Failed to fetch visit");
      return response.json();
    },
  });

  // Generate PDF
  const generatePDFMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/visits/${visitId}/pdf`);
      if (!response.ok) throw new Error("Failed to generate PDF");
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: "PDF report generated successfully!",
      });
      // Update the visit data to include the PDF URL
      queryClient.setQueryData(["/api/visits", visitId], (old: any) => ({
        ...old,
        pdfUrl: data.pdfUrl
      }));
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate PDF report.",
        variant: "destructive",
      });
    },
  });

  const sendEmailMutation = useMutation({
    mutationFn: async (email: string) => {
      // TODO: Implement actual email sending
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate sending
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: `Report sent successfully to ${recipientEmail}!`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send email report.",
        variant: "destructive",
      });
    },
  });

  const handleSendEmail = async () => {
    if (!recipientEmail) {
      toast({
        title: "Error",
        description: "Please enter a recipient email address.",
        variant: "destructive",
      });
      return;
    }

    setIsSending(true);
    try {
      await sendEmailMutation.mutateAsync(recipientEmail);
    } finally {
      setIsSending(false);
    }
  };

  const handleDownload = () => {
    if (visit?.pdfUrl) {
      // Create a temporary link to download the PDF
      const link = document.createElement('a');
      link.href = visit.pdfUrl;
      link.download = `health-screening-${visitId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      toast({
        title: "Error",
        description: "PDF not generated yet. Please generate the PDF first.",
        variant: "destructive",
      });
    }
  };

  const handleViewInNewTab = () => {
    if (visit?.pdfUrl) {
      window.open(visit.pdfUrl, '_blank');
    } else {
      toast({
        title: "Error",
        description: "PDF not generated yet. Please generate the PDF first.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Pre-fill email if client has consented and provided email
  useEffect(() => {
    if (visit?.client?.email && visit?.client?.consentEmail && !recipientEmail) {
      setRecipientEmail(visit.client.email);
    }
  }, [visit, recipientEmail]);

  return (
    <div className="max-w-5xl mx-auto" data-testid="pdf-preview">
      <div className="mb-8">
        <div className="flex items-center space-x-4">
          <Link href={`/visit/${visitId}/results`}>
            <a>
              <Button variant="outline" size="sm" data-testid="button-back">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Results
              </Button>
            </a>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">PDF Report Preview</h1>
            <p className="text-muted-foreground">Review and send the health screening report</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* PDF Preview */}
        <div className="lg:col-span-2">
          <Card data-testid="pdf-preview-area">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Health Screening Report</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {generatePDFMutation.isPending ? (
                <div className="flex flex-col items-center justify-center h-96 space-y-4">
                  <LoadingSpinner size="lg" />
                  <p className="text-muted-foreground">Generating PDF report...</p>
                </div>
              ) : visit?.pdfUrl ? (
                <div className="space-y-4">
                  <div className="h-96 border rounded-lg overflow-hidden">
                    <iframe
                      src={visit.pdfUrl}
                      className="w-full h-full"
                      title="PDF Preview"
                      data-testid="pdf-iframe"
                    />
                  </div>
                  <div className="flex justify-center">
                    <Button 
                      variant="outline"
                      onClick={() => generatePDFMutation.mutate()}
                      disabled={generatePDFMutation.isPending}
                      data-testid="button-regenerate-pdf"
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      {generatePDFMutation.isPending ? "Regenerating..." : "Regenerate PDF"}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg h-96 flex flex-col items-center justify-center">
                  <FileText className="h-16 w-16 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-600 mb-2">PDF Report Preview</h3>
                  <p className="text-sm text-gray-500 text-center max-w-md">
                    A comprehensive health screening report will be generated including:
                  </p>
                  <ul className="text-sm text-gray-500 mt-4 space-y-1">
                    <li>• Client information and measurements</li>
                    <li>• Health metrics with traffic light indicators</li>
                    <li>• Risk assessment and recommendations</li>
                    <li>• Lifestyle and family history summary</li>
                    <li>• Recommended resources and next steps</li>
                  </ul>
                  
                  <Button 
                    onClick={() => generatePDFMutation.mutate()}
                    className="mt-6"
                    data-testid="button-generate-pdf"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Generate PDF Preview
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Actions Panel */}
        <div className="space-y-6">
          {/* Email Report */}
          <Card data-testid="email-report">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Mail className="h-5 w-5" />
                <span>Email Report</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="recipient-email">Recipient Email</Label>
                <Input
                  id="recipient-email"
                  type="email"
                  placeholder="Enter email address"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  data-testid="input-recipient-email"
                />
                {visit?.client?.consentEmail ? (
                  <p className="text-xs text-green-600 mt-1">
                    ✓ Client has consented to email reports
                  </p>
                ) : (
                  <p className="text-xs text-amber-600 mt-1">
                    ⚠ Client has not consented to email reports
                  </p>
                )}
              </div>
              
              <Button 
                onClick={handleSendEmail}
                disabled={isSending || !recipientEmail || !visit?.pdfUrl}
                className="w-full"
                data-testid="button-send-email"
              >
                {isSending ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Send Report
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Other Actions */}
          <Card data-testid="other-actions">
            <CardHeader>
              <CardTitle>Additional Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="outline" 
                onClick={handleDownload}
                disabled={!visit?.pdfUrl}
                className="w-full"
                data-testid="button-download-pdf"
              >
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
              
              <Button 
                variant="outline" 
                onClick={handleViewInNewTab}
                disabled={!visit?.pdfUrl}
                className="w-full"
                data-testid="button-view-pdf"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                View in New Tab
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full"
                data-testid="button-save-draft"
              >
                <Save className="h-4 w-4 mr-2" />
                Save as Draft
              </Button>
            </CardContent>
          </Card>

          {/* Visit Summary */}
          <Card data-testid="visit-summary">
            <CardHeader>
              <CardTitle>Visit Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Visit ID:</span>
                <span className="font-mono text-xs">{visitId.slice(0, 8)}...</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date:</span>
                <span>{visit?.visitedAt ? new Date(visit.visitedAt).toLocaleDateString() : "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Overall Band:</span>
                <span className={`font-medium ${
                  visit?.overallBand === "Red" ? "text-red-600" :
                  visit?.overallBand === "Amber" ? "text-amber-600" :
                  "text-green-600"
                }`}>
                  {visit?.overallBand || "Not calculated"}
                </span>
              </div>
              {visit?.referralFlag && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Referral:</span>
                  <span className="text-red-600 font-medium">Required</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Complete Visit */}
          <Card>
            <CardContent className="pt-6">
              <Link href="/">
                <a>
                  <Button variant="default" className="w-full" data-testid="button-complete-visit">
                    Complete Visit & Return to Dashboard
                  </Button>
                </a>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
