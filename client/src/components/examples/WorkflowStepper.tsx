import WorkflowStepper from "../WorkflowStepper";

export default function WorkflowStepperExample() {
  return (
    <div className="p-8">
      <WorkflowStepper currentStage="qc" />
    </div>
  );
}
