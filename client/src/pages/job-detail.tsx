import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { ChevronRight, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import WorkflowStepper from "@/components/WorkflowStepper";
import RemarksList from "@/components/RemarksList";
import StageBadge from "@/components/StageBadge";
import { format } from "date-fns";

export default function JobDetail() {
  const [, params] = useRoute("/jobs/:id");
  const [, setLocation] = useLocation();
  const jobId = params?.id;

  //todo: remove mock functionality
  const mockJob = {
    id: jobId || "1",
    jobNumber: "TRN-2024-001",
    clientName: "Smith & Associates",
    description: "Deposition transcript for case #45231 - Complex medical malpractice case",
    stage: "qc" as const,
    assigneeId: "3",
    deadline: new Date("2024-12-15"),
    createdAt: new Date("2024-11-20"),
    updatedAt: new Date(),
    assignee: { id: "3", username: "bwilson", name: "Bob Wilson", role: "qc", password: "" },
  };

  //todo: remove mock functionality
  const mockRemarks = [
    {
      id: "1",
      jobId: jobId || "1",
      userId: "1",
      content: "Initial review complete. Moving to editing stage.",
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      user: { id: "1", username: "jdoe", name: "John Doe", role: "transcriber", password: "" },
    },
    {
      id: "2",
      jobId: jobId || "1",
      userId: "2",
      content: "Editing completed. Audio quality was challenging but transcript is accurate.",
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      user: { id: "2", username: "asmith", name: "Alice Smith", role: "editor", password: "" },
    },
    {
      id: "3",
      jobId: jobId || "1",
      userId: "3",
      content: "Starting QC review. Will focus on medical terminology verification.",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      user: { id: "3", username: "bwilson", name: "Bob Wilson", role: "qc", password: "" },
    },
  ];

  const [remarks, setRemarks] = useState(mockRemarks);

  const handleAddRemark = (content: string) => {
    console.log("Adding remark:", content);
    const newRemark = {
      id: String(remarks.length + 1),
      jobId: jobId || "1",
      userId: "3",
      content,
      createdAt: new Date(),
      user: { id: "3", username: "bwilson", name: "Bob Wilson", role: "qc", password: "" },
    };
    setRemarks([...remarks, newRemark]);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <button
            onClick={() => setLocation("/dashboard")}
            className="hover:text-foreground transition-colors"
            data-testid="link-dashboard"
          >
            Dashboard
          </button>
          <ChevronRight className="w-4 h-4" />
          <span className="text-foreground">Job {mockJob.jobNumber}</span>
        </div>

        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-semibold mb-1">{mockJob.jobNumber}</h1>
            <p className="text-muted-foreground">{mockJob.clientName}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" data-testid="button-edit-job">
              <Pencil className="w-4 h-4 mr-2" />
              Edit
            </Button>
            <Button variant="outline" data-testid="button-delete-job">
              <Trash2 className="w-4 h-4 mr-2 text-destructive" />
              Delete
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Workflow Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <WorkflowStepper currentStage={mockJob.stage} />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Job Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Description</p>
                <p className="text-sm">{mockJob.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Current Stage</p>
                  <StageBadge stage={mockJob.stage} />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Assignee</p>
                  <p className="text-sm">{mockJob.assignee.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Created</p>
                  <p className="text-sm">{format(mockJob.createdAt, "MMM dd, yyyy")}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Deadline</p>
                  <p className="text-sm">{format(mockJob.deadline, "MMM dd, yyyy")}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Stage Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-muted/50 rounded-md">
                <p className="text-sm text-muted-foreground mb-3">
                  Current stage: <span className="font-medium text-foreground">QC Review</span>
                </p>
                <Button className="w-full" data-testid="button-next-stage">
                  Move to Final Proofreading
                </Button>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  QC Checklist
                </p>
                <div className="space-y-2 text-sm">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" className="rounded" />
                    <span>Verify technical terminology accuracy</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" className="rounded" />
                    <span>Check speaker identification</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" className="rounded" />
                    <span>Review timestamps</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" className="rounded" />
                    <span>Format validation</span>
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Remarks & Comments</CardTitle>
          </CardHeader>
          <CardContent>
            <RemarksList remarks={remarks} onAddRemark={handleAddRemark} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
