import { Clipboard, Pencil, CheckCircle, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { type Stage } from "@shared/schema";

interface StageBadgeProps {
  stage: Stage;
}

const stageConfig = {
  assignment: {
    label: "Assignment",
    icon: Clipboard,
    className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  },
  editing: {
    label: "Editing",
    icon: Pencil,
    className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  },
  qc: {
    label: "QC",
    icon: CheckCircle,
    className: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  },
  proofreading: {
    label: "Final Proofreading",
    icon: FileText,
    className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  },
};

export default function StageBadge({ stage }: StageBadgeProps) {
  const config = stageConfig[stage];
  const Icon = config.icon;

  return (
    <Badge className={`rounded-full px-3 py-1 text-xs font-medium flex items-center gap-1.5 w-fit ${config.className}`}>
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </Badge>
  );
}
