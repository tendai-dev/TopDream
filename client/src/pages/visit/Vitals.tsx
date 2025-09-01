import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { FormSection } from "@/components/shared/FormSection";
import { VisitNavigation } from "@/components/shared/VisitNavigation";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { TrafficChip } from "@/components/shared/TrafficChip";
import { Heart, Activity, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { insertVitalsSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";
import { calculateBPAverage, getHealthBand } from "@/components/shared/HealthCalculations";
import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { useVisitFlow } from "@/hooks/useVisitFlow";

const vitalsFormSchema = insertVitalsSchema.omit({ visitId: true });
type VitalsFormData = z.infer<typeof vitalsFormSchema>;

interface VitalsProps {
  visitId: string;
}

export default function Vitals({ visitId }: VitalsProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { authenticatedFetch } = useAuth();
  const { goToNextStep } = useVisitFlow(visitId);

  const { data: existingData, isLoading } = useQuery({
    queryKey: ["/api/visits", visitId, "vitals"],
    queryFn: async () => {
      const response = await authenticatedFetch(`/api/visits/${visitId}/vitals`);
      if (!response.ok) return null;
      return response.json();
    },
  });

  const form = useForm<VitalsFormData>({
    resolver: zodResolver(vitalsFormSchema),
    defaultValues: {
      bpSys1: 0,
      bpDia1: 0,
      bpSys2: undefined,
      bpDia2: undefined,
      bpSys3: undefined,
      bpDia3: undefined,
      heartRateBpm: 0,
      hrRegular: true,
      afScreen: "",
    },
  });

  // Update form when data is loaded
  React.useEffect(() => {
    if (existingData) {
      form.reset({
        bpSys1: existingData.bpSys1 || 0,
        bpDia1: existingData.bpDia1 || 0,
        bpSys2: existingData.bpSys2 || undefined,
        bpDia2: existingData.bpDia2 || undefined,
        bpSys3: existingData.bpSys3 || undefined,
        bpDia3: existingData.bpDia3 || undefined,
        heartRateBpm: existingData.heartRateBpm || 0,
        hrRegular: existingData.hrRegular ?? true,
        afScreen: existingData.afScreen || "",
      });
    }
  }, [existingData, form]);

  const saveMutation = useMutation({
    mutationFn: async (data: VitalsFormData) => {
      const response = await apiRequest("POST", `/api/visits/${visitId}/vitals`, {
        ...data,
        visitId: visitId,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visits", visitId, "vitals"] });
      toast({
        title: "Success",
        description: "Vital signs saved successfully!",
      });
      goToNextStep();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save vital signs. Please try again.",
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
  const { bpSys1, bpDia1, bpSys2, bpDia2, bpSys3, bpDia3, heartRateBpm } = watchedValues;

  // Calculate BP average
  const readings = [
    { sys: bpSys1 || 0, dia: bpDia1 || 0 },
    ...(bpSys2 && bpDia2 ? [{ sys: bpSys2, dia: bpDia2 }] : []),
    ...(bpSys3 && bpDia3 ? [{ sys: bpSys3, dia: bpDia3 }] : []),
  ].filter(r => r.sys > 0 && r.dia > 0);

  const bpAverage = calculateBPAverage(readings);
  const sysBand = bpAverage.sys > 0 ? getHealthBand(bpAverage.sys, "bp_sys") : "Grey";
  const diaBand = bpAverage.dia > 0 ? getHealthBand(bpAverage.dia, "bp_dia") : "Grey";
  const hrBand = heartRateBpm > 0 ? getHealthBand(heartRateBpm, "hr") : "Grey";

  // Check if BP is outside normal range to show hint
  const showBPHint = bpSys1 > 140 || bpDia1 > 90;

  return (
    <div className="max-w-3xl mx-auto" data-testid="vitals">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground flex items-center">
          <Heart className="h-6 w-6 mr-2" />
          Vital Signs
        </h1>
        <p className="text-muted-foreground mt-2">
          Record blood pressure readings, heart rate, and rhythm assessment.
        </p>
      </div>

      <Form {...form}>
        <div className="space-y-6">
          {/* Blood Pressure */}
          <FormSection title="Blood Pressure Readings">
            <div className="space-y-4">
              {/* First Reading (Required) */}
              <div>
                <h4 className="text-sm font-medium mb-2">Reading 1 (Required)</h4>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="bpSys1"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Systolic (mmHg)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            max="300"
                            placeholder="120"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-bp-sys-1"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="bpDia1"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Diastolic (mmHg)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            max="200"
                            placeholder="80"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-bp-dia-1"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Second Reading (Optional) */}
              <div>
                <h4 className="text-sm font-medium mb-2">Reading 2 (Optional)</h4>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="bpSys2"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Systolic (mmHg)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            max="300"
                            placeholder="120"
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            data-testid="input-bp-sys-2"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="bpDia2"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Diastolic (mmHg)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            max="200"
                            placeholder="80"
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            data-testid="input-bp-dia-2"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Third Reading (Optional) */}
              <div>
                <h4 className="text-sm font-medium mb-2">Reading 3 (Optional)</h4>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="bpSys3"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Systolic (mmHg)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            max="300"
                            placeholder="120"
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            data-testid="input-bp-sys-3"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="bpDia3"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Diastolic (mmHg)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            max="200"
                            placeholder="80"
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            data-testid="input-bp-dia-3"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* BP Hint */}
              {showBPHint && (
                <div className="flex items-center space-x-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  <p className="text-sm text-amber-700">
                    Consider repeating the measurement. The app will average the last 2-3 readings.
                  </p>
                </div>
              )}
            </div>
          </FormSection>

          {/* Heart Rate */}
          <FormSection title="Heart Rate & Rhythm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="heartRateBpm"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <Activity className="h-4 w-4" />
                      <span>Heart Rate (bpm)</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="300"
                        placeholder="72"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        data-testid="input-heart-rate"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="hrRegular"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Heart Rhythm</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={(value) => field.onChange(value === "true")}
                        defaultValue={field.value ? "true" : "false"}
                        className="flex flex-col space-y-1"
                        data-testid="radio-heart-rhythm"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="true" id="regular" />
                          <label htmlFor="regular" className="text-sm">Regular</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="false" id="irregular" />
                          <label htmlFor="irregular" className="text-sm">Irregular</label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="afScreen"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>AF Screen Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Any additional notes about heart rhythm or AF screening..."
                      {...field}
                      value={field.value || ""}
                      data-testid="textarea-af-screen"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </FormSection>

          {/* Average Values Display */}
          <Card data-testid="vitals-averages">
            <CardHeader>
              <CardTitle>Calculated Averages</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span className="text-sm font-medium">BP Average:</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm" data-testid="calculated-bp-average">
                      {bpAverage.sys > 0 && bpAverage.dia > 0 
                        ? `${bpAverage.sys}/${bpAverage.dia}` 
                        : "—"
                      }
                    </span>
                    {bpAverage.sys > 0 && (
                      <TrafficChip 
                        value={`${sysBand}/${diaBand}`} 
                        band={sysBand === "Red" || diaBand === "Red" ? "Red" : sysBand === "Amber" || diaBand === "Amber" ? "Amber" : "Green"}
                      />
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span className="text-sm font-medium">Heart Rate:</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm" data-testid="calculated-heart-rate">
                      {heartRateBpm > 0 ? `${heartRateBpm} bpm` : "—"}
                    </span>
                    {heartRateBpm > 0 && <TrafficChip value={hrBand} band={hrBand} />}
                  </div>
                </div>

                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span className="text-sm font-medium">Readings:</span>
                  <span className="text-sm text-muted-foreground">
                    {readings.length} BP reading{readings.length !== 1 ? 's' : ''}
                  </span>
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
          nextDisabled={saveMutation.isPending || !bpSys1 || !bpDia1 || !heartRateBpm}
          nextLabel={saveMutation.isPending ? "Saving..." : "Save & Continue"}
        />
      </div>
    </div>
  );
}
