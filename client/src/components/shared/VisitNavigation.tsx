import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useVisitFlow } from "@/hooks/useVisitFlow";

interface VisitNavigationProps {
  visitId: string;
  onNext?: () => void;
  onPrevious?: () => void;
  nextDisabled?: boolean;
  nextLabel?: string;
  previousLabel?: string;
}

export function VisitNavigation({ 
  visitId, 
  onNext, 
  onPrevious, 
  nextDisabled = false,
  nextLabel = "Next",
  previousLabel = "Previous"
}: VisitNavigationProps) {
  const { currentStep, currentStepIndex, totalSteps, isFirstStep, isLastStep, goToNextStep, goToPreviousStep } = useVisitFlow(visitId);

  const handleNext = () => {
    if (onNext) {
      onNext();
    } else {
      goToNextStep();
    }
  };

  const handlePrevious = () => {
    if (onPrevious) {
      onPrevious();
    } else {
      goToPreviousStep();
    }
  };

  const progress = ((currentStepIndex + 1) / totalSteps) * 100;

  return (
    <div className="space-y-4" data-testid="visit-navigation">
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Step {currentStepIndex + 1} of {totalSteps}</span>
          <span>{currentStep?.title}</span>
        </div>
        <Progress value={progress} className="h-2" data-testid="visit-progress" />
      </div>
      
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={isFirstStep}
          data-testid="button-previous"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {previousLabel}
        </Button>
        
        <Button
          onClick={handleNext}
          disabled={nextDisabled || isLastStep}
          data-testid="button-next"
        >
          {nextLabel}
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
