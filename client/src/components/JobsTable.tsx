import { useState } from "react";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import StageBadge from "./StageBadge";
import { type Job, type User } from "@shared/schema";
import { format } from "date-fns";

interface JobsTableProps {
  jobs: (Job & { assignee?: User })[];
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function JobsTable({ jobs, onView, onEdit, onDelete }: JobsTableProps) {
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  return (
    <div className="rounded-md border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/50 sticky top-0">
            <tr className="border-b">
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Job ID
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Client Name
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Description
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Stage
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Assignee
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Deadline
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr
                key={job.id}
                className="border-b hover-elevate transition-colors"
                onMouseEnter={() => setHoveredRow(job.id)}
                onMouseLeave={() => setHoveredRow(null)}
              >
                <td className="px-4 py-3 text-sm font-medium" data-testid={`text-job-id-${job.id}`}>
                  {job.jobNumber}
                </td>
                <td className="px-4 py-3 text-sm" data-testid={`text-client-${job.id}`}>
                  {job.clientName}
                </td>
                <td className="px-4 py-3 text-sm text-muted-foreground max-w-xs truncate" data-testid={`text-description-${job.id}`}>
                  {job.description}
                </td>
                <td className="px-4 py-3" data-testid={`badge-stage-${job.id}`}>
                  <StageBadge stage={job.stage as any} />
                </td>
                <td className="px-4 py-3 text-sm" data-testid={`text-assignee-${job.id}`}>
                  {job.assignee?.name || "Unassigned"}
                </td>
                <td className="px-4 py-3 text-sm" data-testid={`text-deadline-${job.id}`}>
                  {format(new Date(job.deadline), "MMM dd, yyyy")}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => onView(job.id)}
                      data-testid={`button-view-${job.id}`}
                      aria-label="View job details"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => onEdit(job.id)}
                      data-testid={`button-edit-${job.id}`}
                      aria-label="Edit job"
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => onDelete(job.id)}
                      data-testid={`button-delete-${job.id}`}
                      aria-label="Delete job"
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
