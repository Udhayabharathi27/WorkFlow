import { useState } from "react";
import { useLocation } from "wouter";
import {
  Clipboard,
  Pencil,
  CheckCircle,
  FileText,
  Plus,
  Search,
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

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("all");

  //todo: remove mock functionality
  const mockUsers = [
    { id: "1", username: "jdoe", name: "John Doe", role: "transcriber", password: "" },
    { id: "2", username: "asmith", name: "Alice Smith", role: "editor", password: "" },
    { id: "3", username: "bwilson", name: "Bob Wilson", role: "qc", password: "" },
  ];

  //todo: remove mock functionality
  const mockJobs = [
    {
      id: "1",
      jobNumber: "TRN-2024-001",
      clientName: "Smith & Associates",
      description: "Deposition transcript for case #45231",
      stage: "assignment",
      assigneeId: "1",
      deadline: new Date("2024-12-15"),
      createdAt: new Date(),
      updatedAt: new Date(),
      assignee: mockUsers[0],
    },
    {
      id: "2",
      jobNumber: "TRN-2024-002",
      clientName: "Johnson Legal Group",
      description: "Court hearing transcript - family law case",
      stage: "editing",
      assigneeId: "2",
      deadline: new Date("2024-12-18"),
      createdAt: new Date(),
      updatedAt: new Date(),
      assignee: mockUsers[1],
    },
    {
      id: "3",
      jobNumber: "TRN-2024-003",
      clientName: "Williams & Partners",
      description: "Arbitration proceedings transcript",
      stage: "qc",
      assigneeId: "3",
      deadline: new Date("2024-12-20"),
      createdAt: new Date(),
      updatedAt: new Date(),
      assignee: mockUsers[2],
    },
    {
      id: "4",
      jobNumber: "TRN-2024-004",
      clientName: "Davis Law Firm",
      description: "Mediation session transcript",
      stage: "proofreading",
      assigneeId: "1",
      deadline: new Date("2024-12-22"),
      createdAt: new Date(),
      updatedAt: new Date(),
      assignee: mockUsers[0],
    },
  ];

  const stageCounts = {
    assignment: mockJobs.filter((j) => j.stage === "assignment").length,
    editing: mockJobs.filter((j) => j.stage === "editing").length,
    qc: mockJobs.filter((j) => j.stage === "qc").length,
    proofreading: mockJobs.filter((j) => j.stage === "proofreading").length,
  };

  const filteredJobs = mockJobs.filter((job) => {
    const matchesSearch =
      job.jobNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStage = stageFilter === "all" || job.stage === stageFilter;
    return matchesSearch && matchesStage;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <div className="max-w-7xl mx-auto p-8 space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Dashboard
            </h1>
            <p className="text-sm text-muted-foreground mt-1.5 font-medium">
              Track and manage your transcription workflow
            </p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-create-job" className="font-semibold shadow-lg">
            <Plus className="w-5 h-5 mr-2" />
            Create Job
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StageCard
            title="Assignment"
            count={stageCounts.assignment}
            total={mockJobs.length}
            icon={Clipboard}
            color="border-blue-500"
            bgGradient="bg-gradient-to-br from-blue-500 to-blue-600"
          />
          <StageCard
            title="Editing"
            count={stageCounts.editing}
            total={mockJobs.length}
            icon={Pencil}
            color="border-amber-500"
            bgGradient="bg-gradient-to-br from-amber-500 to-amber-600"
          />
          <StageCard
            title="QC Review"
            count={stageCounts.qc}
            total={mockJobs.length}
            icon={CheckCircle}
            color="border-purple-500"
            bgGradient="bg-gradient-to-br from-purple-500 to-purple-600"
          />
          <StageCard
            title="Final Proofreading"
            count={stageCounts.proofreading}
            total={mockJobs.length}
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
            jobs={filteredJobs}
            onView={(id) => setLocation(`/jobs/${id}`)}
            onEdit={(id) => console.log("Edit job:", id)}
            onDelete={(id) => console.log("Delete job:", id)}
          />
        </div>
      </div>

      <CreateJobDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        users={mockUsers}
        onSubmit={(data) => {
          console.log("New job:", data);
          setCreateDialogOpen(false);
        }}
      />
    </div>
  );
}
