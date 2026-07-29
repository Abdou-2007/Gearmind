import type { LucideIcon } from "lucide-react";

interface SectionTitleProps {
  title: string;
  icon: LucideIcon;
}

export function SectionTitle({ title, icon: Icon }: SectionTitleProps) {
  return (
    <div className="flex items-center gap-2.5 pt-6 pb-3">
      <Icon className="h-6 w-6 text-primary" />
      <h2 className="text-lg font-semibold">{title}</h2>
    </div>
  );
}
