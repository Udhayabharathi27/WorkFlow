import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface StageCardProps {
  title: string;
  count: number;
  total: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

export default function StageCard({ title, count, total, icon: Icon, color }: StageCardProps) {
  const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <Card className="hover-elevate transition-all duration-200">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        <Icon className={`w-5 h-5 ${color}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold mb-2">{count}</div>
        <Progress value={percentage} className="h-2 mb-2" />
        <p className="text-xs text-muted-foreground">
          {percentage}% of {total} total jobs
        </p>
      </CardContent>
    </Card>
  );
}
