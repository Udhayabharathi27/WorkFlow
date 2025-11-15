import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ChevronRight, Pencil, Trash2, Calendar, User, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import WorkflowStepper from "@/components/WorkflowStepper";
import RemarksList from "@/components/RemarksList";
import StageBadge from "@/components/StageBadge";
import TimeTracker from "@/components/TimeTracker";
import { format } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Job, User as UserType, Remark } from "@shared/schema";

export default function JobDetail() {
  const [, params] = useRoute("/jobs/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const jobId = params?.id;

  // Fetch job details
  const { data: job, isLoading } = useQuery<Job & { assignee?: UserType }>({
    queryKey: ["/api/jobs", jobId],
    queryFn: async () => {
      const response = await fetch(`/api/jobs/${jobId}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch job");
      return response.json();
    },
    enabled: !!jobId,
  });

  // Fetch remarks
  const { data: remarks = [] } = useQuery<(Remark & { user: UserType })[]>({
    queryKey: ["/api/jobs", jobId, "remarks"],
    queryFn: async () => {
      const response = await fetch(`/api/jobs/${jobId}/remarks`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch remarks");
      return response.json();
    },
    enabled: !!jobId,
  });

  // Delete job mutation
  const deleteJobMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/jobs/${jobId}`);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Job deleted successfully",
      });
      setLocation("/dashboard");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete job",
        variant: "destructive",
      });
    },
  });

  // Next stage mutation
  const nextStageMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/jobs/${jobId}/next-stage`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs", jobId] });
      toast({
        title: "Success",
        description: "Job moved to next stage",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to move to next stage",
        variant: "destructive",
      });
    },
  });

  // Add remark mutation
  const addRemarkMutation = useMutation({
    mutationFn: async (content: string) => {
      await apiRequest("POST", `/api/jobs/${jobId}/remarks`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs", jobId, "remarks"] });
      toast({
        title: "Success",
        description: "Remark added successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add remark",
        variant: "destructive",
      });
    },
  });

  if (isLoading || !job) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground font-medium">Loading job details...</p>
        </div>
      </div>
    );
  }

  const stageLabels: Record<string, string> = {
    assignment: "Assignment",
    editing: "Editing",
    qc: "QC Review",
    proofreading: "Final Proofreading",
  };

  const isLastStage = job.stage === "proofreading";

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
          <span className="text-foreground font-medium">Job {job.jobNumber}</span>
        </div>

        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              {job.jobNumber}
            </h1>
            <p className="text-lg text-muted-foreground font-medium">{job.clientName}</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" data-testid="button-edit-job" className="font-semibold">
              <Pencil className="w-4 h-4 mr-2" />
              Edit
            </Button>
            <Button 
              variant="outline" 
              data-testid="button-delete-job" 
              className="font-semibold border-red-200 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950"
              onClick={() => {
                if (confirm("Are you sure you want to delete this job?")) {
                  deleteJobMutation.mutate();
                }
              }}
            >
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
            <WorkflowStepper currentStage={job.stage as any} />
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
                <p className="text-sm leading-relaxed">{job.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 rounded-lg">
                  <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Current Stage</p>
                  <StageBadge stage={job.stage as any} />
                </div>
                <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/20 rounded-lg">
                  <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-1">
                    <User className="w-3 h-3" />
                    Assignee
                  </p>
                  <p className="text-sm font-semibold">{job.assignee?.name || "Unassigned"}</p>
                </div>
                <div className="p-4 bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950/20 dark:to-amber-900/20 rounded-lg">
                  <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Created
                  </p>
                  <p className="text-sm font-semibold">{format(new Date(job.createdAt), "MMM dd, yyyy")}</p>
                </div>
                <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20 rounded-lg">
                  <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Deadline
                  </p>
                  <p className="text-sm font-semibold">{format(new Date(job.deadline), "MMM dd, yyyy")}</p>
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
                  Current stage: <span className="font-bold text-foreground">{stageLabels[job.stage]}</span>
                </p>
                {!isLastStage && (
                  <Button 
                    className="w-full font-semibold shadow-lg" 
                    data-testid="button-next-stage"
                    onClick={() => nextStageMutation.mutate()}
                    disabled={nextStageMutation.isPending}
                  >
                    {nextStageMutation.isPending ? "Moving..." : `Move to ${stageLabels[
                      job.stage === "assignment" ? "editing" : 
                      job.stage === "editing" ? "qc" : 
                      "proofreading"
                    ]}`}
                  </Button>
                )}
                {isLastStage && (
                  <p className="text-sm font-medium text-center text-green-600 dark:text-green-400">
                    ✓ Job is at final stage
                  </p>
                )}
              </div>
              <div className="space-y-3">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  {stageLabels[job.stage]} Checklist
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

        <TimeTracker jobId={job.id} jobNumber={job.jobNumber} />

        <Card className="shadow-xl">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-850">
            <CardTitle>Remarks & Comments</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <RemarksList 
              remarks={remarks} 
              onAddRemark={(content) => addRemarkMutation.mutate(content)}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
