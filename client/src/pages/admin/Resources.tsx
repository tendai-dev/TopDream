import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { FormSection } from "@/components/shared/FormSection";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, BriefcaseMedical, Plus, Edit, Trash2, FileText, Mail } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertResourceTemplateSchema, ResourceTemplate } from "@shared/schema";
import { z } from "zod";
import { useAuth } from "@/hooks/useAuth";

const resourceFormSchema = insertResourceTemplateSchema;
type ResourceFormData = z.infer<typeof resourceFormSchema>;

const healthMetrics = [
  { key: "bmi", label: "BMI" },
  { key: "whr", label: "Waist/Height Ratio" },
  { key: "bp_sys", label: "Systolic BP" },
  { key: "bp_dia", label: "Diastolic BP" },
  { key: "hr", label: "Heart Rate" },
  { key: "chol_total", label: "Total Cholesterol" },
  { key: "hdl", label: "HDL Cholesterol" },
  { key: "chol_ratio", label: "Cholesterol Ratio" },
  { key: "glucose", label: "Glucose" },
];

export default function Resources() {
  const [isCreating, setIsCreating] = useState(false);
  const [editingResource, setEditingResource] = useState<ResourceTemplate | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { authenticatedFetch } = useAuth();

  const { data: resources, isLoading } = useQuery({
    queryKey: ["/api/resources"],
    queryFn: async () => {
      const response = await authenticatedFetch("/api/resources");
      if (!response.ok) throw new Error("Failed to fetch resources");
      return response.json();
    },
  });

  const form = useForm<ResourceFormData>({
    resolver: zodResolver(resourceFormSchema),
    defaultValues: {
      name: "",
      type: "pamphlet",
      urlOrHtml: "",
      metricKeys: [],
    },
  });

  const createResourceMutation = useMutation({
    mutationFn: async (data: ResourceFormData) => {
      const response = await apiRequest("POST", "/api/resources", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
      toast({
        title: "Success",
        description: "Resource created successfully!",
      });
      setIsCreating(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create resource. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateResourceMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<ResourceFormData> }) => {
      const response = await apiRequest("PUT", `/api/resources/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
      toast({
        title: "Success",
        description: "Resource updated successfully!",
      });
      setEditingResource(null);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update resource. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteResourceMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/resources/${id}`);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
      toast({
        title: "Success",
        description: "Resource deleted successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete resource. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCreateResource = () => {
    form.reset({
      name: "",
      type: "pamphlet",
      urlOrHtml: "",
      metricKeys: [],
    });
    setEditingResource(null);
    setIsCreating(true);
  };

  const handleEditResource = (resource: ResourceTemplate) => {
    form.reset({
      name: resource.name,
      type: resource.type,
      urlOrHtml: resource.urlOrHtml,
      metricKeys: resource.metricKeys,
    });
    setEditingResource(resource);
    setIsCreating(false);
  };

  const handleSaveResource = async (data: ResourceFormData) => {
    if (editingResource) {
      await updateResourceMutation.mutateAsync({ id: editingResource.id, data });
    } else {
      await createResourceMutation.mutateAsync(data);
    }
  };

  const handleDeleteResource = async (id: string) => {
    if (confirm("Are you sure you want to delete this resource?")) {
      await deleteResourceMutation.mutateAsync(id);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto" data-testid="resources">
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
                <BriefcaseMedical className="h-6 w-6 mr-2" />
                Resource Management
              </h1>
              <p className="text-muted-foreground">Manage educational resources and templates</p>
            </div>
          </div>
          <Button onClick={handleCreateResource} data-testid="button-create-resource">
            <Plus className="h-4 w-4 mr-2" />
            Add Resource
          </Button>
        </div>
      </div>

      {/* Create/Edit Form */}
      {(isCreating || editingResource) && (
        <Card className="mb-8" data-testid="resource-form">
          <CardHeader>
            <CardTitle>
              {editingResource ? "Edit Resource" : "Create New Resource"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSaveResource)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Resource Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter resource name"
                            {...field}
                            data-testid="input-resource-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Resource Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-resource-type">
                              <SelectValue placeholder="Select resource type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="pamphlet">Information Pamphlet</SelectItem>
                            <SelectItem value="email">Email Template</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="urlOrHtml"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {form.watch("type") === "pamphlet" ? "URL or Content" : "Email Template HTML"}
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={
                            form.watch("type") === "pamphlet"
                              ? "Enter URL or HTML content for the pamphlet"
                              : "Enter HTML template for email"
                          }
                          rows={6}
                          {...field}
                          data-testid="textarea-resource-content"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormSection title="Applicable Health Metrics">
                  <FormField
                    control={form.control}
                    name="metricKeys"
                    render={() => (
                      <FormItem>
                        <FormLabel>Select which health metrics trigger this resource</FormLabel>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          {healthMetrics.map((metric) => (
                            <FormField
                              key={metric.key}
                              control={form.control}
                              name="metricKeys"
                              render={({ field }) => {
                                return (
                                  <FormItem
                                    key={metric.key}
                                    className="flex flex-row items-start space-x-3 space-y-0"
                                  >
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(metric.key)}
                                        onCheckedChange={(checked) => {
                                          return checked
                                            ? field.onChange([...field.value, metric.key])
                                            : field.onChange(
                                                field.value?.filter((value) => value !== metric.key)
                                              );
                                        }}
                                        data-testid={`checkbox-metric-${metric.key}`}
                                      />
                                    </FormControl>
                                    <FormLabel className="text-sm font-normal">
                                      {metric.label}
                                    </FormLabel>
                                  </FormItem>
                                );
                              }}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </FormSection>

                <div className="flex justify-end space-x-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsCreating(false);
                      setEditingResource(null);
                      form.reset();
                    }}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createResourceMutation.isPending || updateResourceMutation.isPending}
                    data-testid="button-save-resource"
                  >
                    {(createResourceMutation.isPending || updateResourceMutation.isPending) ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Saving...
                      </>
                    ) : (
                      "Save Resource"
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {/* Resources List */}
      <Card data-testid="resources-list">
        <CardHeader>
          <CardTitle>Existing Resources ({resources?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {resources && resources.length > 0 ? (
            <div className="space-y-4">
              {resources.map((resource: ResourceTemplate) => (
                <div
                  key={resource.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg"
                  data-testid={`resource-item-${resource.id}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className="flex items-center space-x-2">
                        {resource.type === "pamphlet" ? (
                          <FileText className="h-4 w-4 text-blue-600" />
                        ) : (
                          <Mail className="h-4 w-4 text-green-600" />
                        )}
                        <h3 className="font-medium">{resource.name}</h3>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {resource.type === "pamphlet" ? "Pamphlet" : "Email"}
                      </Badge>
                    </div>
                    
                    <div className="flex flex-wrap gap-1 mb-2">
                      {resource.metricKeys.map((metricKey) => {
                        const metric = healthMetrics.find(m => m.key === metricKey);
                        return (
                          <Badge key={metricKey} variant="secondary" className="text-xs">
                            {metric?.label || metricKey}
                          </Badge>
                        );
                      })}
                    </div>
                    
                    <p className="text-sm text-muted-foreground truncate">
                      {resource.urlOrHtml.length > 100 
                        ? `${resource.urlOrHtml.substring(0, 100)}...`
                        : resource.urlOrHtml
                      }
                    </p>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditResource(resource)}
                      data-testid={`button-edit-${resource.id}`}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteResource(resource.id)}
                      disabled={deleteResourceMutation.isPending}
                      data-testid={`button-delete-${resource.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <BriefcaseMedical className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No Resources Found</h3>
              <p className="text-muted-foreground mb-4">
                Create your first educational resource or template.
              </p>
              <Button onClick={handleCreateResource}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Resource
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
