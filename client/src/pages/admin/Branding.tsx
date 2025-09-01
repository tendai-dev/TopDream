import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { FormSection } from "@/components/shared/FormSection";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { ArrowLeft, Palette, Save, Building, Upload, Eye } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertBrandingSchema } from "@shared/schema";
import { z } from "zod";
import { useAuth } from "@/hooks/useAuth";

const brandingFormSchema = insertBrandingSchema;
type BrandingFormData = z.infer<typeof brandingFormSchema>;

export default function Branding() {
  const [previewMode, setPreviewMode] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { authenticatedFetch } = useAuth();

  const { data: branding, isLoading } = useQuery({
    queryKey: ["/api/branding"],
    queryFn: async () => {
      const response = await authenticatedFetch("/api/branding");
      if (!response.ok) return null;
      return response.json();
    },
  });

  const form = useForm<BrandingFormData>({
    resolver: zodResolver(brandingFormSchema),
    defaultValues: {
      orgName: "",
      logoUrl: "",
      contactText: "",
      disclaimerText: "",
    },
  });

  // Update form when branding data is loaded
  useEffect(() => {
    if (branding) {
      form.reset({
        orgName: branding.orgName || "",
        logoUrl: branding.logoUrl || "",
        contactText: branding.contactText || "",
        disclaimerText: branding.disclaimerText || "",
      });
    }
  }, [branding, form]);

  const saveBrandingMutation = useMutation({
    mutationFn: async (data: BrandingFormData) => {
      if (branding?.id) {
        const response = await apiRequest("PUT", "/api/branding", data);
        return response.json();
      } else {
        const response = await apiRequest("POST", "/api/branding", data);
        return response.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/branding"] });
      toast({
        title: "Success",
        description: "Branding settings saved successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save branding settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSave = async (data: BrandingFormData) => {
    await saveBrandingMutation.mutateAsync(data);
  };

  const watchedValues = form.watch();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto" data-testid="branding">
      <div className="mb-8">
        <div className="flex items-center justify-between">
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
                <Palette className="h-6 w-6 mr-2" />
                Organization Branding
              </h1>
              <p className="text-muted-foreground">Customize your organization's branding and contact information</p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => setPreviewMode(!previewMode)}
            data-testid="button-toggle-preview"
          >
            <Eye className="h-4 w-4 mr-2" />
            {previewMode ? "Edit Mode" : "Preview"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Branding Form */}
        <Card data-testid="branding-form">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building className="h-5 w-5" />
              <span>Organization Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSave)} className="space-y-6">
                <FormSection title="Basic Information">
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="orgName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Organization Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter organization name"
                              {...field}
                              data-testid="input-org-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="logoUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Logo URL</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="https://example.com/logo.png"
                              {...field}
                              value={field.value || ""}
                              data-testid="input-logo-url"
                            />
                          </FormControl>
                          <p className="text-xs text-muted-foreground">
                            Recommended size: 200x60px. Supports PNG, JPG, SVG formats.
                          </p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </FormSection>

                <FormSection title="Contact Information">
                  <FormField
                    control={form.control}
                    name="contactText"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Details</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter contact information (phone, email, address, etc.)"
                            rows={4}
                            {...field}
                            value={field.value || ""}
                            data-testid="textarea-contact-text"
                          />
                        </FormControl>
                        <p className="text-xs text-muted-foreground">
                          This information will appear on reports and documents.
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </FormSection>

                <FormSection title="Legal & Compliance">
                  <FormField
                    control={form.control}
                    name="disclaimerText"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Disclaimer Text</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter legal disclaimer and terms"
                            rows={6}
                            {...field}
                            value={field.value || ""}
                            data-testid="textarea-disclaimer-text"
                          />
                        </FormControl>
                        <p className="text-xs text-muted-foreground">
                          Legal disclaimer that will appear on all reports and communications.
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </FormSection>

                <Button
                  type="submit"
                  disabled={saveBrandingMutation.isPending}
                  className="w-full"
                  data-testid="button-save-branding"
                >
                  {saveBrandingMutation.isPending ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save Branding
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Preview */}
        <Card data-testid="branding-preview">
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Logo Preview */}
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-3">Logo Preview</h4>
                {watchedValues.logoUrl ? (
                  <div className="flex items-center justify-center p-4 bg-white rounded border">
                    <img
                      src={watchedValues.logoUrl}
                      alt="Organization Logo"
                      className="max-h-16 max-w-48 object-contain"
                      onError={(e) => {
                        e.currentTarget.src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjYwIiB2aWV3Qm94PSIwIDAgMjAwIDYwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjYwIiBmaWxsPSIjRjNGNEY2Ii8+Cjx0ZXh0IHg9IjEwMCIgeT0iMzUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiM2QjcyODAiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCI+TG9nbyBQbGFjZWhvbGRlcjwvdGV4dD4KPC9zdmc+";
                      }}
                      data-testid="preview-logo"
                    />
                  </div>
                ) : (
                  <div className="flex items-center justify-center p-8 bg-white rounded border border-dashed">
                    <div className="text-center">
                      <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">No logo uploaded</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Header Preview */}
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-3">Report Header Preview</h4>
                <div className="bg-white p-4 rounded border">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-xl font-bold text-foreground" data-testid="preview-org-name">
                        {watchedValues.orgName || "Organization Name"}
                      </h2>
                      <p className="text-sm text-muted-foreground">Health Screening Report</p>
                    </div>
                    {watchedValues.logoUrl && (
                      <img
                        src={watchedValues.logoUrl}
                        alt="Logo"
                        className="h-8 object-contain"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}
                  </div>
                  <div className="border-t pt-3">
                    <p className="text-xs text-muted-foreground" data-testid="preview-contact-text">
                      {watchedValues.contactText || "Contact information will appear here"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Disclaimer Preview */}
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-3">Disclaimer Preview</h4>
                <div className="bg-white p-4 rounded border">
                  <h5 className="text-sm font-medium mb-2">Legal Disclaimer</h5>
                  <p className="text-xs text-muted-foreground leading-relaxed" data-testid="preview-disclaimer-text">
                    {watchedValues.disclaimerText || "Legal disclaimer text will appear here"}
                  </p>
                </div>
              </div>

              {/* Usage Info */}
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="text-sm font-medium text-blue-900 mb-2">Usage Information</h4>
                <ul className="text-xs text-blue-700 space-y-1">
                  <li>• Organization name appears in navigation and report headers</li>
                  <li>• Logo is displayed on all PDF reports and login page</li>
                  <li>• Contact information is included in all client communications</li>
                  <li>• Disclaimer text appears at the bottom of all reports</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
