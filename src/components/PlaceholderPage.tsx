import type { LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Construction } from "lucide-react";

interface PlaceholderPageProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  /** Defaults to browser back navigation if omitted. */
  backTo?: string;
}

export function PlaceholderPage({
  title,
  description,
  icon: Icon = Construction,
  backTo,
}: PlaceholderPageProps) {
  const navigate = useNavigate();

  return (
    <div className="flex h-full min-h-[60vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <Icon className="h-16 w-16 text-muted-foreground" />
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="max-w-sm text-muted-foreground">{description}</p>
      <button
        onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
        className="mt-2 flex items-center gap-2 rounded-md border px-4 py-2 font-semibold"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>
    </div>
  );
}
