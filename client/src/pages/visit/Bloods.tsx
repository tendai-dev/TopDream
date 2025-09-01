import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { FormSection } from "@/components/shared/FormSection";
import { VisitNavigation } from "@/components/shared/VisitNavigation";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { TrafficChip } from "@/components/shared/TrafficChip";
import { Droplets, TestTube, Calculator } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { insertBloodsSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";
import { calculateCholesterolRatio, getHealthBand } from "@/components/shared/HealthCalculations";
import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { useVisitFlow } from "@/hooks/useVisitFlow";

const bloodsFormSchema = insertBloodsSchema.omit({ visitId: true });
type BloodsFormData = z.infer<typeof bloodsFormSchema>;

interface BloodsProps {
  visitId: string;
}

export default function Bloods({ visitId }: BloodsProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { authenticatedFetch } = useAuth();
  const { goToNextStep } = useVisitFlow(visitId);

  const { data: existingData, isLoading } = useQuery({
    queryKey: ["/api/visits", visitId, "bloods"],
    queryFn: async () => {
      const response = await authenticatedFetch(`/api/visits/${visitId}/bloods`);
      if (!response.ok) return null;
      return response.json();
    },
  });

  const form = useForm<BloodsFormData>({
    resolver: zodResolver(bloodsFormSchema),
    defaultValues: {
      cholTotal: 0,
      hdl: 0,
      glucose: 0,
    },
  });

  // Update form when data is loaded
  React.useEffect(() => {
    if (existingData) {
      form.reset({
        cholTotal: existingData.cholTotal || 0,
        hdl: existingData.hdl || 0,
        glucose: existingData.glucose || 0,
      });
    }
  }, [existingData, form]);

  const saveMutation = useMutation({
    mutationFn: async (data: BloodsFormData) => {
      const response = await apiRequest("POST", `/api/visits/${visitId}/bloods`, {
        ...data,
        visitId: visitId,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visits", visitId, "bloods"] });
      toast({
        title: "Success",
        description: "Blood work results saved successfully!",
      });
      goToNextStep();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save blood work results. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleNext = async () => {
    const isValid = await form.trigger();
    if (isValid) {
      const data = form.getValues();
      saveMutation.mutate(data);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const watchedValues = form.watch();
  const { cholTotal, hdl, glucose } = watchedValues;

  // Calculate derived values
  const cholRatio = cholTotal && hdl ? calculateCholesterolRatio(cholTotal, hdl) : 0;

  const cholTotalBand = cholTotal > 0 ? getHealthBand(cholTotal, "chol_total") : "Grey";
  const hdlBand = hdl > 0 ? getHealthBand(hdl, "hdl") : "Grey";
  const glucoseBand = glucose > 0 ? getHealthBand(glucose, "glucose") : "Grey";
  const cholRatioBand = cholRatio > 0 ? getHealthBand(cholRatio, "chol_ratio") : "Grey";

  return (
    <div className="max-w-3xl mx-auto" data-testid="bloods">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground flex items-center">
          <Droplets className="h-6 w-6 mr-2" />
          Blood Work Analysis
        </h1>
        <p className="text-muted-foreground mt-2">
          Enter the blood test results. The cholesterol ratio will be calculated automatically.
        </p>
      </div>

      <Form {...form}>
        <div className="space-y-6">
          <FormSection title="Lipid Profile">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="cholTotal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <TestTube className="h-4 w-4" />
                      <span>Total Cholesterol (mmol/L)</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="20"
                        step="0.1"
                        placeholder="4.5"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        data-testid="input-cholesterol-total"
                      />
                    </FormControl>
                    <FormMessage />
                    {cholTotal > 0 && (
                      <div className="flex items-center space-x-2 mt-2">
                        <TrafficChip value={cholTotalBand} band={cholTotalBand} />
                        <span className="text-xs text-muted-foreground">
                          {cholTotal.toFixed(1)} mmol/L
                        </span>
                      </div>
                    )}
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="hdl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <TestTube className="h-4 w-4" />
                      <span>HDL Cholesterol (mmol/L)</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="5"
                        step="0.1"
                        placeholder="1.2"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        data-testid="input-hdl"
                      />
                    </FormControl>
                    <FormMessage />
                    {hdl > 0 && (
                      <div className="flex items-center space-x-2 mt-2">
                        <TrafficChip value={hdlBand} band={hdlBand} />
                        <span className="text-xs text-muted-foreground">
                          {hdl.toFixed(1)} mmol/L
                        </span>
                      </div>
                    )}
                  </FormItem>
                )}
              />
            </div>
          </FormSection>

          <FormSection title="Glucose">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="glucose"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <TestTube className="h-4 w-4" />
                      <span>Random Glucose (mmol/L)</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="30"
                        step="0.1"
                        placeholder="5.2"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        data-testid="input-glucose"
                      />
                    </FormControl>
                    <FormMessage />
                    {glucose > 0 && (
                      <div className="flex items-center space-x-2 mt-2">
                        <TrafficChip value={glucoseBand} band={glucoseBand} />
                        <span className="text-xs text-muted-foreground">
                          {glucose.toFixed(1)} mmol/L
                        </span>
                      </div>
                    )}
                  </FormItem>
                )}
              />

              <div className="flex items-center justify-center">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-2">Reference Ranges</p>
                  <div className="text-xs space-y-1">
                    <p>Total Chol: &lt; 5.2 mmol/L</p>
                    <p>HDL: &gt; 1.0 mmol/L</p>
                    <p>Glucose: 3.9-7.8 mmol/L</p>
                  </div>
                </div>
              </div>
            </div>
          </FormSection>

          {/* Calculated Values */}
          <Card data-testid="blood-calculations">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calculator className="h-5 w-5" />
                <span>Calculated Values</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span className="text-sm font-medium">Total/HDL Ratio:</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm" data-testid="calculated-chol-ratio">
                      {cholRatio > 0 ? cholRatio.toFixed(1) : "—"}
                    </span>
                    {cholRatio > 0 && <TrafficChip value={cholRatioBand} band={cholRatioBand} />}
                  </div>
                </div>

                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span className="text-sm font-medium">Non-HDL Cholesterol:</span>
                  <span className="text-sm text-muted-foreground">
                    {cholTotal && hdl ? (cholTotal - hdl).toFixed(1) : "—"} mmol/L
                  </span>
                </div>
              </div>

              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="text-sm font-medium text-blue-900 mb-2">Interpretation Guidelines</h4>
                <div className="text-xs text-blue-700 space-y-1">
                  <p><strong>Total/HDL Ratio:</strong> &lt; 4.5 optimal, 4.5-5.5 borderline, &gt; 5.5 high risk</p>
                  <p><strong>HDL:</strong> Higher values are protective (good cholesterol)</p>
                  <p><strong>Random Glucose:</strong> May be elevated after meals; fasting glucose preferred</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </Form>

      <div className="mt-8">
        <VisitNavigation
          visitId={visitId}
          onNext={handleNext}
          nextDisabled={saveMutation.isPending || !cholTotal || !hdl || !glucose}
          nextLabel={saveMutation.isPending ? "Saving..." : "Save & Continue"}
        />
      </div>
    </div>
  );
}
