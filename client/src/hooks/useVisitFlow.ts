import { useState, useEffect } from "react";
import { useLocation } from "wouter";

const VISIT_STEPS = [
  { key: "family", title: "Family History", path: "/visit/:visitId/family" },
  { key: "lifestyle", title: "Lifestyle", path: "/visit/:visitId/lifestyle" },
  { key: "physical", title: "Physical", path: "/visit/:visitId/physical" },
  { key: "vitals", title: "Vitals", path: "/visit/:visitId/vitals" },
  { key: "bloods", title: "Blood Work", path: "/visit/:visitId/bloods" },
  { key: "results", title: "Results", path: "/visit/:visitId/results" },
  { key: "pdf", title: "PDF Report", path: "/visit/:visitId/pdf" },
];

export function useVisitFlow(visitId: string) {
  const [location, setLocation] = useLocation();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    const currentPath = location;
    const stepIndex = VISIT_STEPS.findIndex(step => 
      currentPath.includes(step.key)
    );
    if (stepIndex !== -1) {
      setCurrentStepIndex(stepIndex);
    }
  }, [location]);

  const goToNextStep = () => {
    if (currentStepIndex < VISIT_STEPS.length - 1) {
      const nextStep = VISIT_STEPS[currentStepIndex + 1];
      setLocation(nextStep.path.replace(":visitId", visitId));
    }
  };

  const goToPreviousStep = () => {
    if (currentStepIndex > 0) {
      const previousStep = VISIT_STEPS[currentStepIndex - 1];
      setLocation(previousStep.path.replace(":visitId", visitId));
    }
  };

  const goToStep = (stepKey: string) => {
    const step = VISIT_STEPS.find(s => s.key === stepKey);
    if (step) {
      setLocation(step.path.replace(":visitId", visitId));
    }
  };

  const currentStep = VISIT_STEPS[currentStepIndex];
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === VISIT_STEPS.length - 1;

  return {
    currentStep,
    currentStepIndex,
    totalSteps: VISIT_STEPS.length,
    steps: VISIT_STEPS,
    isFirstStep,
    isLastStep,
    goToNextStep,
    goToPreviousStep,
    goToStep,
  };
}
