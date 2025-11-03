import { CheckCircle, Clock } from "lucide-react";
import { type Stage, stageOrder } from "@shared/schema";

interface WorkflowStepperProps {
  currentStage: Stage;
}

const stageLabels: Record<Stage, string> = {
  assignment: "Assignment",
  editing: "Editing",
  qc: "QC Review",
  proofreading: "Final Proofreading",
};

export default function WorkflowStepper({ currentStage }: WorkflowStepperProps) {
  const currentIndex = stageOrder.indexOf(currentStage);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        {stageOrder.map((stage, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isUpcoming = index > currentIndex;

          return (
            <div key={stage} className="flex-1 flex items-center">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all ${
                    isCompleted
                      ? "bg-primary border-primary text-primary-foreground"
                      : isCurrent
                      ? "bg-primary/10 border-primary text-primary"
                      : "bg-muted border-border text-muted-foreground"
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle className="w-6 h-6" />
                  ) : isCurrent ? (
                    <Clock className="w-5 h-5" />
                  ) : (
                    <span className="text-sm font-medium">{index + 1}</span>
                  )}
                </div>
                <div className="mt-2 text-center">
                  <p
                    className={`text-xs font-medium ${
                      isCurrent ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {stageLabels[stage]}
                  </p>
                </div>
              </div>
              {index < stageOrder.length - 1 && (
                <div
                  className={`h-0.5 flex-1 -mt-8 transition-all ${
                    isCompleted ? "bg-primary" : "bg-border"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
