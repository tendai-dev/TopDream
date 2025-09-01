import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { FormSection } from "@/components/shared/FormSection";
import { VisitNavigation } from "@/components/shared/VisitNavigation";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Activity, Cigarette, Wine, Moon, Brain, Apple, Dumbbell } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { insertLifestyleSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";
import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { useVisitFlow } from "@/hooks/useVisitFlow";

const lifestyleFormSchema = insertLifestyleSchema.omit({ visitId: true });
type LifestyleFormData = z.infer<typeof lifestyleFormSchema>;

interface LifestyleProps {
  visitId: string;
}

export default function Lifestyle({ visitId }: LifestyleProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { authenticatedFetch } = useAuth();
  const { goToNextStep } = useVisitFlow(visitId);

  const { data: existingData, isLoading } = useQuery({
    queryKey: ["/api/visits", visitId, "lifestyle"],
    queryFn: async () => {
      const response = await authenticatedFetch(`/api/visits/${visitId}/lifestyle`);
      if (!response.ok) return null;
      return response.json();
    },
  });

  const form = useForm<LifestyleFormData>({
    resolver: zodResolver(lifestyleFormSchema),
    defaultValues: {
      smokingStatus: "Never",
      alcoholPattern: "None",
      sleepHours: 8,
      stressLevel: 5,
      dietQuality: "Average",
      exerciseLevel: "Light",
    },
  });

  // Update form when data is loaded
  React.useEffect(() => {
    if (existingData) {
      form.reset({
        smokingStatus: existingData.smokingStatus || "Never",
        alcoholPattern: existingData.alcoholPattern || "None",
        sleepHours: existingData.sleepHours || 8,
        stressLevel: existingData.stressLevel || 5,
        dietQuality: existingData.dietQuality || "Average",
        exerciseLevel: existingData.exerciseLevel || "Light",
      });
    }
  }, [existingData, form]);

  const saveMutation = useMutation({
    mutationFn: async (data: LifestyleFormData) => {
      const response = await apiRequest("POST", `/api/visits/${visitId}/lifestyle`, {
        ...data,
        visitId: visitId,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visits", visitId, "lifestyle"] });
      toast({
        title: "Success",
        description: "Lifestyle information saved successfully!",
      });
      goToNextStep();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save lifestyle information. Please try again.",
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

  const stressLevel = form.watch("stressLevel");

  return (
    <div className="max-w-3xl mx-auto" data-testid="lifestyle">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground flex items-center">
          <Activity className="h-6 w-6 mr-2" />
          Lifestyle Assessment
        </h1>
        <p className="text-muted-foreground mt-2">
          Please provide information about your current lifestyle habits and behaviors.
        </p>
      </div>

      <Form {...form}>
        <div className="space-y-6">
          {/* Smoking and Alcohol */}
          <FormSection title="Substance Use">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="smokingStatus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <Cigarette className="h-4 w-4" />
                      <span>Smoking Status</span>
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-smoking-status">
                          <SelectValue placeholder="Select smoking status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Never">Never</SelectItem>
                        <SelectItem value="Former">Former smoker</SelectItem>
                        <SelectItem value="Current">Current smoker</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="alcoholPattern"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <Wine className="h-4 w-4" />
                      <span>Alcohol Consumption</span>
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-alcohol-pattern">
                          <SelectValue placeholder="Select alcohol pattern" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="None">None</SelectItem>
                        <SelectItem value="Moderate">Moderate (1-2 drinks/day)</SelectItem>
                        <SelectItem value="High">High (3+ drinks/day)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </FormSection>

          {/* Sleep and Stress */}
          <FormSection title="Sleep & Stress">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="sleepHours"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <Moon className="h-4 w-4" />
                      <span>Sleep Hours per Night</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="24"
                        step="0.5"
                        placeholder="8.0"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        data-testid="input-sleep-hours"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="stressLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <Brain className="h-4 w-4" />
                      <span>Stress Level (0-10): {stressLevel}</span>
                    </FormLabel>
                    <FormControl>
                      <div className="px-2">
                        <Slider
                          min={0}
                          max={10}
                          step={1}
                          value={[field.value]}
                          onValueChange={(value) => field.onChange(value[0])}
                          className="w-full"
                          data-testid="slider-stress-level"
                        />
                        <div className="flex justify-between text-xs text-muted-foreground mt-1">
                          <span>No stress</span>
                          <span>Moderate</span>
                          <span>Extreme stress</span>
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </FormSection>

          {/* Diet and Exercise */}
          <FormSection title="Diet & Exercise">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="dietQuality"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <Apple className="h-4 w-4" />
                      <span>Diet Quality</span>
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-diet-quality">
                          <SelectValue placeholder="Select diet quality" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Poor">Poor (high processed foods)</SelectItem>
                        <SelectItem value="Average">Average (mixed diet)</SelectItem>
                        <SelectItem value="Good">Good (balanced, whole foods)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="exerciseLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <Dumbbell className="h-4 w-4" />
                      <span>Exercise Level</span>
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-exercise-level">
                          <SelectValue placeholder="Select exercise level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="None">None (sedentary)</SelectItem>
                        <SelectItem value="Light">Light (walking, light activities)</SelectItem>
                        <SelectItem value="Moderate">Moderate (regular exercise 2-3x/week)</SelectItem>
                        <SelectItem value="Vigorous">Vigorous (intense exercise 4+x/week)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </FormSection>
        </div>
      </Form>

      <div className="mt-8">
        <VisitNavigation
          visitId={visitId}
          onNext={handleNext}
          nextDisabled={saveMutation.isPending}
          nextLabel={saveMutation.isPending ? "Saving..." : "Save & Continue"}
        />
      </div>
    </div>
  );
}
