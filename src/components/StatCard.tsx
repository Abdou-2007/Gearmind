import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
}

export function StatCard({ title, value, icon: Icon }: StatCardProps) {
  return (
    <div className="flex flex-1 flex-col items-center gap-2 rounded-xl border p-5">
      <Icon className="h-7 w-7 text-muted-foreground" />
      <span className="text-2xl font-bold">{value}</span>
      <span className="text-sm text-muted-foreground">{title}</span>
    </div>
  );
}
