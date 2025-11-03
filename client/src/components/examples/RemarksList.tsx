import RemarksList from "../RemarksList";

export default function RemarksListExample() {
  const mockRemarks = [
    {
      id: "1",
      jobId: "1",
      userId: "1",
      content: "Initial review complete. Moving to editing stage.",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      user: { id: "1", username: "jdoe", name: "John Doe", role: "transcriber", password: "" },
    },
    {
      id: "2",
      jobId: "1",
      userId: "2",
      content: "Found some audio quality issues in the third section. Will need extra time.",
      createdAt: new Date(Date.now() - 30 * 60 * 1000),
      user: { id: "2", username: "asmith", name: "Alice Smith", role: "editor", password: "" },
    },
  ];

  return (
    <div className="max-w-2xl">
      <RemarksList
        remarks={mockRemarks}
        onAddRemark={(content) => console.log("New remark:", content)}
      />
    </div>
  );
}
