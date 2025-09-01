import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { FormSection } from "@/components/shared/FormSection";
import { VisitNavigation } from "@/components/shared/VisitNavigation";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Heart, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { insertFamilyHistorySchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";
import { useAuth } from "@/hooks/useAuth";
import { useVisitFlow } from "@/hooks/useVisitFlow";

const familyHistoryFormSchema = insertFamilyHistorySchema.omit({ visitId: true });
type FamilyHistoryFormData = z.infer<typeof familyHistoryFormSchema>;

interface FamilyHistoryProps {
  visitId: string;
}

export default function FamilyHistory({ visitId }: FamilyHistoryProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { authenticatedFetch } = useAuth();
  const { goToNextStep } = useVisitFlow(visitId);

  const { data: existingData, isLoading } = useQuery({
    queryKey: ["/api/visits", visitId, "family-history"],
    queryFn: async () => {
      const response = await authenticatedFetch(`/api/visits/${visitId}/family-history`);
      if (!response.ok) return null;
      return response.json();
    },
  });

  const form = useForm<FamilyHistoryFormData>({
    resolver: zodResolver(familyHistoryFormSchema),
    defaultValues: {
      heartDisease: false,
      hypertension: false,
      highCholesterol: false,
      diabetes: false,
      stroke: false,
      suddenDeath: false,
    },
  });

  // Update form when data is loaded
  useEffect(() => {
    if (existingData) {
      form.reset({
        heartDisease: existingData.heartDisease || false,
        hypertension: existingData.hypertension || false,
        highCholesterol: existingData.highCholesterol || false,
        diabetes: existingData.diabetes || false,
        stroke: existingData.stroke || false,
        suddenDeath: existingData.suddenDeath || false,
      });
    }
  }, [existingData, form]);

  const saveMutation = useMutation({
    mutationFn: async (data: FamilyHistoryFormData) => {
      const response = await apiRequest("POST", `/api/visits/${visitId}/family-history`, {
        ...data,
        visitId: visitId,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visits", visitId, "family-history"] });
      toast({
        title: "Success",
        description: "Family history saved successfully!",
      });
      goToNextStep();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save family history. Please try again.",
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

  const familyHistoryItems = [
    { key: "heartDisease", label: "Heart Disease", description: "Coronary artery disease, heart attack, or heart failure" },
    { key: "hypertension", label: "High Blood Pressure", description: "Hypertension or elevated blood pressure" },
    { key: "highCholesterol", label: "High Cholesterol", description: "Elevated cholesterol or lipid disorders" },
    { key: "diabetes", label: "Diabetes", description: "Type 1 or Type 2 diabetes mellitus" },
    { key: "stroke", label: "Stroke", description: "Cerebrovascular accident or TIA" },
    { key: "suddenDeath", label: "Sudden Adult Death", description: "Sudden cardiac death before age 60" },
  ];

  return (
    <div className="max-w-3xl mx-auto" data-testid="family-history">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground flex items-center">
          <Users className="h-6 w-6 mr-2" />
          Family History
        </h1>
        <p className="text-muted-foreground mt-2">
          Please indicate if any immediate family members (parents, siblings, grandparents) have been diagnosed with the following conditions.
        </p>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Heart className="h-5 w-5 text-red-500" />
            <span>Medical History</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <div className="space-y-6">
              {familyHistoryItems.map((item) => (
                <FormField
                  key={item.key}
                  control={form.control}
                  name={item.key as keyof FamilyHistoryFormData}
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid={`checkbox-${item.key}`}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel className="text-sm font-medium">
                          {item.label}
                        </FormLabel>
                        <p className="text-xs text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                    </FormItem>
                  )}
                />
              ))}
            </div>
          </Form>
        </CardContent>
      </Card>

      <VisitNavigation
        visitId={visitId}
        onNext={handleNext}
        nextDisabled={saveMutation.isPending}
        nextLabel={saveMutation.isPending ? "Saving..." : "Save & Continue"}
      />
    </div>
  );
}
