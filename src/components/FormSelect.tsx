import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Option<T extends string> {
  value: T;
  label: string;
}

interface FormSelectProps<T extends string> {
  id: string;
  label: string;
  value: T | undefined;
  onChange: (value: T) => void;
  options: Option<T>[];
  error?: string;
}

export function FormSelect<T extends string>({
  id,
  label,
  value,
  onChange,
  options,
  error,
}: FormSelectProps<T>) {
  return (
    <div className="mb-4 space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={(v) => onChange(v as T)}>
        <SelectTrigger id={id} aria-invalid={Boolean(error)}>
          <SelectValue placeholder={`Select ${label.toLowerCase()}`} />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
