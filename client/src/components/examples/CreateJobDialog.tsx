import { useState } from "react";
import CreateJobDialog from "../CreateJobDialog";
import { Button } from "@/components/ui/button";

export default function CreateJobDialogExample() {
  const [open, setOpen] = useState(false);

  const mockUsers = [
    { id: "1", username: "jdoe", name: "John Doe", role: "transcriber", password: "" },
    { id: "2", username: "asmith", name: "Alice Smith", role: "editor", password: "" },
  ];

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open Dialog</Button>
      <CreateJobDialog
        open={open}
        onOpenChange={setOpen}
        users={mockUsers}
        onSubmit={(data) => {
          console.log("Job created:", data);
          setOpen(false);
        }}
      />
    </>
  );
}
