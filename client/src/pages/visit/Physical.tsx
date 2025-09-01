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
import { Ruler, Weight, Tag, Percent } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { insertPhysicalSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";
import { calculateBMI, calculateWaistHeightRatio, getHealthBand } from "@/components/shared/HealthCalculations";
import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { useVisitFlow } from "@/hooks/useVisitFlow";

const physicalFormSchema = insertPhysicalSchema.omit({ visitId: true });
type PhysicalFormData = z.infer<typeof physicalFormSchema>;

interface PhysicalProps {
  visitId: string;
}

export default function Physical({ visitId }: PhysicalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { authenticatedFetch } = useAuth();
  const { goToNextStep } = useVisitFlow(visitId);

  const { data: existingData, isLoading } = useQuery({
    queryKey: ["/api/visits", visitId, "physical"],
    queryFn: async () => {
      const response = await authenticatedFetch(`/api/visits/${visitId}/physical`);
      if (!response.ok) return null;
      return response.json();
    },
  });

  const form = useForm<PhysicalFormData>({
    resolver: zodResolver(physicalFormSchema),
    defaultValues: {
      heightCm: 0,
      weightKg: 0,
      waistCm: 0,
      bodyFatPct: 0,
    },
  });

  // Update form when data is loaded
  React.useEffect(() => {
    if (existingData) {
      form.reset({
        heightCm: existingData.heightCm || 0,
        weightKg: existingData.weightKg || 0,
        waistCm: existingData.waistCm || 0,
        bodyFatPct: existingData.bodyFatPct || 0,
      });
    }
  }, [existingData, form]);

  const saveMutation = useMutation({
    mutationFn: async (data: PhysicalFormData) => {
      const response = await apiRequest("POST", `/api/visits/${visitId}/physical`, {
        ...data,
        visitId: visitId,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visits", visitId, "physical"] });
      toast({
        title: "Success",
        description: "Physical measurements saved successfully!",
      });
      goToNextStep();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save physical measurements. Please try again.",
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
  const { heightCm, weightKg, waistCm } = watchedValues;

  // Calculate derived values
  const bmi = heightCm && weightKg ? calculateBMI(heightCm, weightKg) : 0;
  const whr = waistCm && heightCm ? calculateWaistHeightRatio(waistCm, heightCm) : 0;

  const bmiBand = bmi > 0 ? getHealthBand(bmi, "bmi") : "Grey";
  const whrBand = whr > 0 ? getHealthBand(whr, "whr") : "Grey";

  return (
    <div className="max-w-3xl mx-auto" data-testid="physical">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground flex items-center">
          <Ruler className="h-6 w-6 mr-2" />
          Physical Measurements
        </h1>
        <p className="text-muted-foreground mt-2">
          Record the client's physical measurements. Derived values will be calculated automatically.
        </p>
      </div>

      <Form {...form}>
        <div className="space-y-6">
          <FormSection title="Basic Measurements">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="heightCm"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <Ruler className="h-4 w-4" />
                      <span>Height (cm)</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="300"
                        step="0.1"
                        placeholder="175.0"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        data-testid="input-height"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="weightKg"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <Weight className="h-4 w-4" />
                      <span>Weight (kg)</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="500"
                        step="0.1"
                        placeholder="70.0"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        data-testid="input-weight"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="waistCm"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <Tag className="h-4 w-4" />
                      <span>Waist Circumference (cm)</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="200"
                        step="0.1"
                        placeholder="82.0"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        data-testid="input-waist"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bodyFatPct"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <Percent className="h-4 w-4" />
                      <span>Body Fat % (Optional)</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        step="0.1"
                        placeholder="15.0"
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        data-testid="input-body-fat"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </FormSection>

          {/* Derived Values */}
          <Card data-testid="derived-values">
            <CardHeader>
              <CardTitle>Calculated Values</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span className="text-sm font-medium">BMI:</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm" data-testid="calculated-bmi">
                      {bmi > 0 ? bmi.toFixed(1) : "—"} kg/m²
                    </span>
                    {bmi > 0 && <TrafficChip value={bmiBand} band={bmiBand} />}
                  </div>
                </div>

                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span className="text-sm font-medium">Waist/Height Ratio:</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm" data-testid="calculated-whr">
                      {whr > 0 ? whr.toFixed(2) : "—"}
                    </span>
                    {whr > 0 && <TrafficChip value={whrBand} band={whrBand} />}
                  </div>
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
          nextDisabled={saveMutation.isPending || !heightCm || !weightKg || !waistCm}
          nextLabel={saveMutation.isPending ? "Saving..." : "Save & Continue"}
        />
      </div>
    </div>
  );
}
