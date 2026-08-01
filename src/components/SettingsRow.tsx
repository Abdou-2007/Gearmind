import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface SettingsRowProps {
  icon: LucideIcon;
  label: string;
  description?: string;
  children: ReactNode; // the control: SegmentedToggle, a switch, a button, etc.
}

export function SettingsRow({ icon: Icon, label, description, children }: SettingsRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border p-4">
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
        <div>
          <p className="font-semibold">{label}</p>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
