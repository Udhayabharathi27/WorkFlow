import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { ChevronRight, Pencil, Trash2, Calendar, User, Clock } from "lucide-react";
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <div className="max-w-7xl mx-auto p-8 space-y-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <button
            onClick={() => setLocation("/dashboard")}
            className="hover:text-primary transition-colors font-medium"
            data-testid="link-dashboard"
          >
            Dashboard
          </button>
          <ChevronRight className="w-4 h-4" />
          <span className="text-foreground font-medium">Job {mockJob.jobNumber}</span>
        </div>

        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              {mockJob.jobNumber}
            </h1>
            <p className="text-lg text-muted-foreground font-medium">{mockJob.clientName}</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" data-testid="button-edit-job" className="font-semibold">
              <Pencil className="w-4 h-4 mr-2" />
              Edit
            </Button>
            <Button variant="outline" data-testid="button-delete-job" className="font-semibold border-red-200 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>

        <Card className="shadow-xl border-2">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20">
            <CardTitle>Workflow Progress</CardTitle>
          </CardHeader>
          <CardContent className="pt-8 pb-6">
            <WorkflowStepper currentStage={mockJob.stage} />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-xl border-l-4 border-blue-500">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20">
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                Job Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Description</p>
                <p className="text-sm leading-relaxed">{mockJob.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 rounded-lg">
                  <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Current Stage</p>
                  <StageBadge stage={mockJob.stage} />
                </div>
                <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/20 rounded-lg">
                  <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-1">
                    <User className="w-3 h-3" />
                    Assignee
                  </p>
                  <p className="text-sm font-semibold">{mockJob.assignee.name}</p>
                </div>
                <div className="p-4 bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950/20 dark:to-amber-900/20 rounded-lg">
                  <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Created
                  </p>
                  <p className="text-sm font-semibold">{format(mockJob.createdAt, "MMM dd, yyyy")}</p>
                </div>
                <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20 rounded-lg">
                  <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Deadline
                  </p>
                  <p className="text-sm font-semibold">{format(mockJob.deadline, "MMM dd, yyyy")}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-xl border-l-4 border-purple-500">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/20">
              <CardTitle>Stage Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20 rounded-lg border-2 border-purple-200 dark:border-purple-800">
                <p className="text-sm text-muted-foreground mb-4 font-medium">
                  Current stage: <span className="font-bold text-foreground">QC Review</span>
                </p>
                <Button className="w-full font-semibold shadow-lg" data-testid="button-next-stage">
                  Move to Final Proofreading
                </Button>
              </div>
              <div className="space-y-3">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  QC Checklist
                </p>
                <div className="space-y-2.5 text-sm">
                  <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                    <input type="checkbox" className="rounded w-4 h-4" />
                    <span className="font-medium">Verify technical terminology accuracy</span>
                  </label>
                  <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                    <input type="checkbox" className="rounded w-4 h-4" />
                    <span className="font-medium">Check speaker identification</span>
                  </label>
                  <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                    <input type="checkbox" className="rounded w-4 h-4" />
                    <span className="font-medium">Review timestamps</span>
                  </label>
                  <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                    <input type="checkbox" className="rounded w-4 h-4" />
                    <span className="font-medium">Format validation</span>
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-xl">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-850">
            <CardTitle>Remarks & Comments</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <RemarksList remarks={remarks} onAddRemark={handleAddRemark} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
