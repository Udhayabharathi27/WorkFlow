import StageBadge from "../StageBadge";

export default function StageBadgeExample() {
  return (
    <div className="flex flex-wrap gap-3">
      <StageBadge stage="assignment" />
      <StageBadge stage="editing" />
      <StageBadge stage="qc" />
      <StageBadge stage="proofreading" />
    </div>
  );
}
