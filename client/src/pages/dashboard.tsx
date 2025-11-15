import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Clipboard,
  Pencil,
  CheckCircle,
  FileText,
  Plus,
  Search,
  LogOut,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import StageCard from "@/components/StageCard";
import JobsTable from "@/components/JobsTable";
import CreateJobDialog from "@/components/CreateJobDialog";
import { useAuth } from "@/lib/auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Job, User } from "@shared/schema";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("all");

  // Fetch jobs with search and filter
  const { data: jobs = [], isLoading } = useQuery<(Job & { assignee?: User })[]>({
    queryKey: ["/api/jobs", { search: searchQuery, stage: stageFilter }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append("search", searchQuery);
      if (stageFilter !== "all") params.append("stage", stageFilter);
      
      const url = `/api/jobs${params.toString() ? `?${params.toString()}` : ""}`;
      const response = await fetch(url, {
        credentials: "include",
      });
      
      if (!response.ok) throw new Error("Failed to fetch jobs");
      return response.json();
    },
  });

  // Fetch users for assignee dropdown
  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  // Delete job mutation
  const deleteJobMutation = useMutation({
    mutationFn: async (jobId: string) => {
      await apiRequest("DELETE", `/api/jobs/${jobId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      toast({
        title: "Success",
        description: "Job deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete job",
        variant: "destructive",
      });
    },
  });

  const stageCounts = {
    assignment: jobs.filter((j) => j.stage === "assignment").length,
    editing: jobs.filter((j) => j.stage === "editing").length,
    qc: jobs.filter((j) => j.stage === "qc").length,
    proofreading: jobs.filter((j) => j.stage === "proofreading").length,
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <div className="max-w-7xl mx-auto p-8 space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Dashboard
            </h1>
            <p className="text-sm text-muted-foreground mt-1.5 font-medium">
              Welcome back, {user?.name}! Track and manage your transcription workflow
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={() => setLocation("/timesheet")} variant="outline" data-testid="button-timesheet">
              <Clock className="w-4 h-4 mr-2" />
              Timesheet
            </Button>
            <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-create-job" className="font-semibold shadow-lg">
              <Plus className="w-5 h-5 mr-2" />
              Create Job
            </Button>
            <Button onClick={logout} variant="outline" data-testid="button-logout">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StageCard
            title="Assignment"
            count={stageCounts.assignment}
            total={jobs.length}
            icon={Clipboard}
            color="border-blue-500"
            bgGradient="bg-gradient-to-br from-blue-500 to-blue-600"
          />
          <StageCard
            title="Editing"
            count={stageCounts.editing}
            total={jobs.length}
            icon={Pencil}
            color="border-amber-500"
            bgGradient="bg-gradient-to-br from-amber-500 to-amber-600"
          />
          <StageCard
            title="QC Review"
            count={stageCounts.qc}
            total={jobs.length}
            icon={CheckCircle}
            color="border-purple-500"
            bgGradient="bg-gradient-to-br from-purple-500 to-purple-600"
          />
          <StageCard
            title="Final Proofreading"
            count={stageCounts.proofreading}
            total={jobs.length}
            icon={FileText}
            color="border-green-500"
            bgGradient="bg-gradient-to-br from-green-500 to-green-600"
          />
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl p-6 border border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Active Jobs</h2>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search jobs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                  data-testid="input-search"
                />
              </div>
              <Select value={stageFilter} onValueChange={setStageFilter}>
                <SelectTrigger className="w-48" data-testid="select-stage-filter">
                  <SelectValue placeholder="Filter by stage" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stages</SelectItem>
                  <SelectItem value="assignment">Assignment</SelectItem>
                  <SelectItem value="editing">Editing</SelectItem>
                  <SelectItem value="qc">QC Review</SelectItem>
                  <SelectItem value="proofreading">Final Proofreading</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <JobsTable
            jobs={jobs}
            onView={(id) => setLocation(`/jobs/${id}`)}
            onEdit={(id) => setLocation(`/jobs/${id}`)}
            onDelete={(id) => {
              if (confirm("Are you sure you want to delete this job?")) {
                deleteJobMutation.mutate(id);
              }
            }}
          />
        </div>
      </div>

      <CreateJobDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        users={users}
        onSubmit={async (data) => {
          try {
            await apiRequest("POST", "/api/jobs", data);
            queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
            setCreateDialogOpen(false);
            toast({
              title: "Success",
              description: "Job created successfully",
            });
          } catch (error) {
            toast({
              title: "Error",
              description: "Failed to create job",
              variant: "destructive",
            });
          }
        }}
      />
    </div>
  );
}
