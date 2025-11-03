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
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Track and manage your transcription workflow
            </p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-create-job">
            <Plus className="w-5 h-5 mr-2" />
            Create Job
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StageCard
            title="Assignment"
            count={stageCounts.assignment}
            total={mockJobs.length}
            icon={Clipboard}
            color="text-blue-600 dark:text-blue-400"
          />
          <StageCard
            title="Editing"
            count={stageCounts.editing}
            total={mockJobs.length}
            icon={Pencil}
            color="text-amber-600 dark:text-amber-400"
          />
          <StageCard
            title="QC Review"
            count={stageCounts.qc}
            total={mockJobs.length}
            icon={CheckCircle}
            color="text-purple-600 dark:text-purple-400"
          />
          <StageCard
            title="Final Proofreading"
            count={stageCounts.proofreading}
            total={mockJobs.length}
            icon={FileText}
            color="text-green-600 dark:text-green-400"
          />
        </div>

        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1 md:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search jobs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search"
              />
            </div>
            <Select value={stageFilter} onValueChange={setStageFilter}>
              <SelectTrigger className="w-full md:w-48" data-testid="select-stage-filter">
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
