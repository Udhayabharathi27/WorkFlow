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
    className: "bg-blue-500 text-white border-blue-600 dark:bg-blue-600 dark:border-blue-700",
  },
  editing: {
    label: "Editing",
    icon: Pencil,
    className: "bg-amber-500 text-white border-amber-600 dark:bg-amber-600 dark:border-amber-700",
  },
  qc: {
    label: "QC",
    icon: CheckCircle,
    className: "bg-purple-500 text-white border-purple-600 dark:bg-purple-600 dark:border-purple-700",
  },
  proofreading: {
    label: "Final Proofreading",
    icon: FileText,
    className: "bg-green-500 text-white border-green-600 dark:bg-green-600 dark:border-green-700",
  },
};

export default function StageBadge({ stage }: StageBadgeProps) {
  const config = stageConfig[stage];
  const Icon = config.icon;

  return (
    <Badge className={`rounded-full px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 w-fit border ${config.className}`}>
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </Badge>
  );
}
