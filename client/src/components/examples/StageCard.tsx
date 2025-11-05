import StageCard from "../StageCard";
import { Clipboard } from "lucide-react";

export default function StageCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StageCard
        title="Assignment"
        count={8}
        total={24}
        icon={Clipboard}
        color="border-blue-500"
        bgGradient="bg-gradient-to-br from-blue-500 to-blue-600"
      />
    </div>
  );
}
