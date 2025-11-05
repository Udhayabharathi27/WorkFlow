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
    <div className="rounded-lg border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-850 sticky top-0">
            <tr className="border-b-2 border-gray-200 dark:border-gray-700">
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Job ID
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Client Name
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Description
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Stage
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Assignee
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Deadline
              </th>
              <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job, index) => (
              <tr
                key={job.id}
                className={`border-b transition-all duration-200 ${
                  index % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-900/50'
                } ${hoveredRow === job.id ? 'bg-blue-50 dark:bg-blue-950/20' : ''}`}
                onMouseEnter={() => setHoveredRow(job.id)}
                onMouseLeave={() => setHoveredRow(null)}
              >
                <td className="px-6 py-4 text-sm font-semibold text-blue-600 dark:text-blue-400" data-testid={`text-job-id-${job.id}`}>
                  {job.jobNumber}
                </td>
                <td className="px-6 py-4 text-sm font-medium" data-testid={`text-client-${job.id}`}>
                  {job.clientName}
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground max-w-xs truncate" data-testid={`text-description-${job.id}`}>
                  {job.description}
                </td>
                <td className="px-6 py-4" data-testid={`badge-stage-${job.id}`}>
                  <StageBadge stage={job.stage as any} />
                </td>
                <td className="px-6 py-4 text-sm font-medium" data-testid={`text-assignee-${job.id}`}>
                  {job.assignee?.name || "Unassigned"}
                </td>
                <td className="px-6 py-4 text-sm font-medium" data-testid={`text-deadline-${job.id}`}>
                  {format(new Date(job.deadline), "MMM dd, yyyy")}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => onView(job.id)}
                      data-testid={`button-view-${job.id}`}
                      aria-label="View job details"
                      className="hover:bg-blue-100 dark:hover:bg-blue-900/30"
                    >
                      <Eye className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => onEdit(job.id)}
                      data-testid={`button-edit-${job.id}`}
                      aria-label="Edit job"
                      className="hover:bg-amber-100 dark:hover:bg-amber-900/30"
                    >
                      <Pencil className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => onDelete(job.id)}
                      data-testid={`button-delete-${job.id}`}
                      aria-label="Delete job"
                      className="hover:bg-red-100 dark:hover:bg-red-900/30"
                    >
                      <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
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
