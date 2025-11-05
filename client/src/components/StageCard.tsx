import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface StageCardProps {
  title: string;
  count: number;
  total: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgGradient: string;
}

export default function StageCard({ title, count, total, icon: Icon, color, bgGradient }: StageCardProps) {
  const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <Card className={`hover-elevate transition-all duration-300 border-l-4 ${color} shadow-md hover:shadow-xl`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 gap-2">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{title}</h3>
        <div className={`p-2.5 rounded-lg ${bgGradient}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold mb-3">{count}</div>
        <Progress value={percentage} className="h-2.5 mb-3" />
        <p className="text-xs text-muted-foreground font-medium">
          {percentage}% of {total} total jobs
        </p>
      </CardContent>
    </Card>
  );
}
