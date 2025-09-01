import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { FormSection } from "@/components/shared/FormSection";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { TrafficChip } from "@/components/shared/TrafficChip";
import { ArrowLeft, Sliders, Save, Target, AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertThresholdRuleSchema } from "@shared/schema";
import { z } from "zod";
import { useAuth } from "@/hooks/useAuth";

const thresholdRuleFormSchema = insertThresholdRuleSchema.omit({ setId: true });
type ThresholdRuleFormData = z.infer<typeof thresholdRuleFormSchema>;

const healthMetrics = [
  { key: "bmi", label: "BMI", unit: "kg/m²", comparator: "higherIsWorse" },
  { key: "whr", label: "Waist/Height Ratio", unit: "ratio", comparator: "higherIsWorse" },
  { key: "bp_sys", label: "Systolic BP", unit: "mmHg", comparator: "higherIsWorse" },
  { key: "bp_dia", label: "Diastolic BP", unit: "mmHg", comparator: "higherIsWorse" },
  { key: "hr", label: "Heart Rate", unit: "bpm", comparator: "higherIsWorse" },
  { key: "chol_total", label: "Total Cholesterol", unit: "mmol/L", comparator: "higherIsWorse" },
  { key: "hdl", label: "HDL Cholesterol", unit: "mmol/L", comparator: "lowerIsWorse" },
  { key: "chol_ratio", label: "Cholesterol Ratio", unit: "ratio", comparator: "higherIsWorse" },
  { key: "glucose", label: "Glucose", unit: "mmol/L", comparator: "higherIsWorse" },
];

export default function Thresholds() {
  const [editingMetric, setEditingMetric] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { authenticatedFetch } = useAuth();

  const { data: activeThresholds, isLoading } = useQuery({
    queryKey: ["/api/thresholds/active"],
    queryFn: async () => {
      const response = await authenticatedFetch("/api/thresholds/active");
      if (!response.ok) return null;
      return response.json();
    },
  });

  const form = useForm<ThresholdRuleFormData>({
    resolver: zodResolver(thresholdRuleFormSchema),
    defaultValues: {
      metricKey: "",
      comparator: "higherIsWorse",
      greenMax: 0,
      amberMax: 0,
      unit: "",
      adviceGreen: "",
      adviceAmber: "",
      adviceRed: "",
    },
  });

  const updateThresholdsMutation = useMutation({
    mutationFn: async (rules: ThresholdRuleFormData[]) => {
      // First create a new threshold set
      const setResponse = await apiRequest("POST", "/api/thresholds", {
        name: `Thresholds ${new Date().toLocaleDateString()}`,
        isDefault: false,
        createdBy: "current-user-id", // TODO: Get from auth
      });
      
      const thresholdSet = await setResponse.json();
      
      // Then save the rules
      const rulesWithSetId = rules.map(rule => ({ ...rule, setId: thresholdSet.id }));
      await apiRequest("POST", `/api/thresholds/${thresholdSet.id}/rules`, rulesWithSetId);
      
      // Finally activate the new set
      await apiRequest("PUT", `/api/thresholds/${thresholdSet.id}/activate`);
      
      return thresholdSet;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/thresholds"] });
      toast({
        title: "Success",
        description: "Thresholds updated successfully!",
      });
      setEditingMetric(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update thresholds. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleEditMetric = (metricKey: string) => {
    const existingRule = activeThresholds?.rules?.find((rule: any) => rule.metricKey === metricKey);
    const metric = healthMetrics.find(m => m.key === metricKey);
    
    if (existingRule) {
      form.reset({
        metricKey: existingRule.metricKey,
        comparator: existingRule.comparator,
        greenMax: existingRule.greenMax,
        amberMax: existingRule.amberMax,
        unit: existingRule.unit,
        adviceGreen: existingRule.adviceGreen,
        adviceAmber: existingRule.adviceAmber,
        adviceRed: existingRule.adviceRed,
      });
    } else if (metric) {
      form.reset({
        metricKey: metric.key,
        comparator: metric.comparator as "higherIsWorse" | "lowerIsWorse",
        greenMax: 0,
        amberMax: 0,
        unit: metric.unit,
        adviceGreen: "",
        adviceAmber: "",
        adviceRed: "",
      });
    }
    
    setEditingMetric(metricKey);
  };

  const handleSaveMetric = async (data: ThresholdRuleFormData) => {
    const allRules = healthMetrics.map(metric => {
      if (metric.key === data.metricKey) {
        return data;
      }
      
      const existingRule = activeThresholds?.rules?.find((rule: any) => rule.metricKey === metric.key);
      return existingRule || {
        metricKey: metric.key,
        comparator: metric.comparator,
        greenMax: 0,
        amberMax: 0,
        unit: metric.unit,
        adviceGreen: "",
        adviceAmber: "",
        adviceRed: "",
      };
    });

    await updateThresholdsMutation.mutateAsync(allRules);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto" data-testid="thresholds">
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
              <Sliders className="h-6 w-6 mr-2" />
              Threshold Management
            </h1>
            <p className="text-muted-foreground">Configure health screening thresholds and risk bands</p>
          </div>
        </div>
      </div>

      {/* Current Thresholds Overview */}
      <Card className="mb-8" data-testid="thresholds-overview">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="h-5 w-5" />
            <span>Current Threshold Configuration</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {healthMetrics.map((metric) => {
              const rule = activeThresholds?.rules?.find((r: any) => r.metricKey === metric.key);
              return (
                <div
                  key={metric.key}
                  className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                  data-testid={`metric-card-${metric.key}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{metric.label}</h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditMetric(metric.key)}
                      data-testid={`button-edit-${metric.key}`}
                    >
                      Edit
                    </Button>
                  </div>
                  
                  {rule ? (
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Green max:</span>
                        <TrafficChip value={`${rule.greenMax} ${rule.unit}`} band="Green" />
                      </div>
                      <div className="flex justify-between">
                        <span>Amber max:</span>
                        <TrafficChip value={`${rule.amberMax} ${rule.unit}`} band="Amber" />
                      </div>
                      <div className="flex justify-between">
                        <span>Red:</span>
                        <TrafficChip value={`>${rule.amberMax} ${rule.unit}`} band="Red" />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <AlertCircle className="h-4 w-4" />
                      <span>Not configured</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Edit Threshold Form */}
      {editingMetric && (
        <Card className="mb-8" data-testid="threshold-edit-form">
          <CardHeader>
            <CardTitle>
              Edit Threshold: {healthMetrics.find(m => m.key === editingMetric)?.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSaveMetric)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="greenMax"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-green-700">Green Threshold (Maximum)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.1"
                            placeholder="Enter green maximum"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            data-testid="input-green-max"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="amberMax"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-amber-700">Amber Threshold (Maximum)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.1"
                            placeholder="Enter amber maximum"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            data-testid="input-amber-max"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="unit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Unit</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., kg/m², mmHg"
                            {...field}
                            data-testid="input-unit"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormSection title="Advice Text">
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="adviceGreen"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-green-700">Green Band Advice</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Advice for healthy/normal results..."
                              {...field}
                              data-testid="textarea-advice-green"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="adviceAmber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-amber-700">Amber Band Advice</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Advice for borderline/elevated results..."
                              {...field}
                              data-testid="textarea-advice-amber"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="adviceRed"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-red-700">Red Band Advice</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Advice for high risk results..."
                              {...field}
                              data-testid="textarea-advice-red"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </FormSection>

                <div className="flex justify-end space-x-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditingMetric(null)}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={updateThresholdsMutation.isPending}
                    data-testid="button-save-threshold"
                  >
                    {updateThresholdsMutation.isPending ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save Threshold
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
