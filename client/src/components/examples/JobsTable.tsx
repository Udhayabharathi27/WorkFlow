import JobsTable from "../JobsTable";

export default function JobsTableExample() {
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
      assignee: { id: "1", username: "jdoe", name: "John Doe", role: "transcriber", password: "" },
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
      assignee: { id: "2", username: "asmith", name: "Alice Smith", role: "editor", password: "" },
    },
  ];

  return (
    <JobsTable
      jobs={mockJobs}
      onView={(id) => console.log("View job:", id)}
      onEdit={(id) => console.log("Edit job:", id)}
      onDelete={(id) => console.log("Delete job:", id)}
    />
  );
}
