import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { FormSection } from "@/components/shared/FormSection";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, BarChart3, Download, Calendar, FileText, Database, Users } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";

const exportFormSchema = z.object({
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  includeClients: z.boolean().default(true),
  includeVisits: z.boolean().default(true),
  includeResults: z.boolean().default(true),
  includeAnalytics: z.boolean().default(false),
});

type ExportFormData = z.infer<typeof exportFormSchema>;

const exportHistory = [
  {
    id: "1",
    type: "Client Data Export",
    dateRange: "2024-01-01 to 2024-01-31",
    recordCount: 156,
    generatedAt: new Date("2024-02-01T10:30:00"),
    size: "2.3 MB",
    status: "completed",
  },
  {
    id: "2", 
    type: "Screening Results Export",
    dateRange: "2024-01-15 to 2024-02-15",
    recordCount: 89,
    generatedAt: new Date("2024-02-16T14:20:00"),
    size: "1.8 MB",
    status: "completed",
  },
  {
    id: "3",
    type: "Full Analytics Export",
    dateRange: "2023-12-01 to 2024-01-31",
    recordCount: 245,
    generatedAt: new Date("2024-02-01T16:45:00"),
    size: "4.1 MB",
    status: "completed",
  },
];

export default function Exports() {
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();

  const form = useForm<ExportFormData>({
    resolver: zodResolver(exportFormSchema),
    defaultValues: {
      startDate: "",
      endDate: "",
      includeClients: true,
      includeVisits: true,
      includeResults: true,
      includeAnalytics: false,
    },
  });

  const exportDataMutation = useMutation({
    mutationFn: async (data: ExportFormData) => {
      const response = await apiRequest("POST", "/api/admin/export", data);
      return response.blob();
    },
    onSuccess: (blob, variables) => {
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `health_screening_export_${variables.startDate}_to_${variables.endDate}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Success",
        description: "Data export completed successfully!",
      });
      setIsExporting(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to export data. Please try again.",
        variant: "destructive",
      });
      setIsExporting(false);
    },
  });

  const handleExport = async (data: ExportFormData) => {
    setIsExporting(true);
    await exportDataMutation.mutateAsync(data);
  };

  const handleDownloadPrevious = (exportId: string) => {
    // TODO: Implement download of previous export
    toast({
      title: "Info", 
      description: "Previous export download feature coming soon!",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "processing":
        return "bg-blue-100 text-blue-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="max-w-6xl mx-auto" data-testid="exports">
      <div className="mb-8">
        <div className="flex items-center space-x-4">
          <Link href="/admin">
            <a>
              <Button variant="outline" size="sm" data-testid="button-back">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Admin
              </Button>
            </a>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center">
              <BarChart3 className="h-6 w-6 mr-2" />
              Data Exports
            </h1>
            <p className="text-muted-foreground">Export screening data and analytics reports</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Export Configuration */}
        <Card data-testid="export-form">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Download className="h-5 w-5" />
              <span>Generate New Export</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleExport)} className="space-y-6">
                <FormSection title="Date Range">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="startDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Start Date</FormLabel>
                          <FormControl>
                            <Input
                              type="date"
                              {...field}
                              data-testid="input-start-date"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="endDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>End Date</FormLabel>
                          <FormControl>
                            <Input
                              type="date"
                              {...field}
                              data-testid="input-end-date"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </FormSection>

                <FormSection title="Data to Include">
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="includeClients"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-include-clients"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Client Records</FormLabel>
                            <p className="text-xs text-muted-foreground">
                              Personal information, demographics, and contact details
                            </p>
                          </div>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="includeVisits"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-include-visits"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Visit Data</FormLabel>
                            <p className="text-xs text-muted-foreground">
                              Screening sessions, measurements, and questionnaire responses
                            </p>
                          </div>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="includeResults"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-include-results"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Health Results</FormLabel>
                            <p className="text-xs text-muted-foreground">
                              Risk assessments, bands, and calculated health metrics
                            </p>
                          </div>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="includeAnalytics"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-include-analytics"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Analytics Summary</FormLabel>
                            <p className="text-xs text-muted-foreground">
                              Aggregated statistics and trend analysis
                            </p>
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                </FormSection>

                <Button
                  type="submit"
                  disabled={isExporting}
                  className="w-full"
                  data-testid="button-export"
                >
                  {isExporting ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Generating Export...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Generate Export
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Export History */}
        <Card data-testid="export-history">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>Export History</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {exportHistory.length > 0 ? (
              <div className="space-y-4">
                {exportHistory.map((export_) => (
                  <div
                    key={export_.id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg"
                    data-testid={`export-item-${export_.id}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-medium text-foreground">{export_.type}</h4>
                        <Badge className={getStatusColor(export_.status)}>
                          {export_.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-1">
                        {export_.dateRange} • {export_.recordCount} records
                      </p>
                      <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                        <span className="flex items-center">
                          <Calendar className="h-3 w-3 mr-1" />
                          {export_.generatedAt.toLocaleDateString()}
                        </span>
                        <span className="flex items-center">
                          <Database className="h-3 w-3 mr-1" />
                          {export_.size}
                        </span>
                      </div>
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadPrevious(export_.id)}
                      disabled={export_.status !== "completed"}
                      data-testid={`button-download-${export_.id}`}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No Export History</h3>
                <p className="text-muted-foreground">
                  Generate your first data export using the form.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Export Information */}
      <Card className="mt-8" data-testid="export-info">
        <CardHeader>
          <CardTitle>Export Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-2">Data Privacy & Security</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• All exports are encrypted and secured</li>
                <li>• Personal data is anonymized where possible</li>
                <li>• Exports comply with data protection regulations</li>
                <li>• Files are automatically deleted after 30 days</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">File Formats & Contents</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Exports are generated in CSV format</li>
                <li>• Date ranges are inclusive of start and end dates</li>
                <li>• Large exports may take several minutes to generate</li>
                <li>• Maximum export range is 12 months</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
