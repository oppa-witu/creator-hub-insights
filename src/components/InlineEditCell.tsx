import { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface InlineEditCellProps {
  value: string | number;
  displayValue?: string;
  type?: "text" | "number" | "select";
  options?: string[];
  className?: string;
  onSave: (newValue: string | number) => Promise<void>;
}

export function InlineEditCell({
  value,
  displayValue,
  type = "text",
  options,
  className,
  onSave,
}: InlineEditCellProps) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(String(value));
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const handleSave = async () => {
    const newVal = type === "number" ? Number(editValue) || 0 : editValue.trim();
    if (newVal === value) {
      setEditing(false);
      return;
    }
    if (type === "text" && !newVal) {
      toast.error("Value cannot be empty");
      return;
    }
    setSaving(true);
    try {
      await onSave(newVal);
      setEditing(false);
    } catch {
      toast.error("Failed to save");
    }
    setSaving(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSave();
    if (e.key === "Escape") {
      setEditValue(String(value));
      setEditing(false);
    }
  };

  if (editing) {
    if (type === "select" && options) {
      return (
        <Select
          value={editValue}
          onValueChange={async (v) => {
            setEditValue(v);
            setSaving(true);
            try {
              await onSave(v);
            } catch {
              toast.error("Failed to save");
            }
            setSaving(false);
            setEditing(false);
          }}
          open={true}
          onOpenChange={(open) => { if (!open) setEditing(false); }}
        >
          <SelectTrigger className="h-7 text-xs min-w-[80px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((o) => (
              <SelectItem key={o} value={o}>{o}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }

    return (
      <Input
        ref={inputRef}
        type={type === "number" ? "number" : "text"}
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        disabled={saving}
        className="h-7 text-xs px-1.5 min-w-[60px] w-auto"
      />
    );
  }

  return (
    <span
      onClick={() => {
        setEditValue(String(value));
        setEditing(true);
      }}
      className={cn(
        "cursor-pointer rounded px-1 py-0.5 -mx-1 transition-colors hover:bg-accent/50",
        className,
      )}
      title="Click to edit"
    >
      {displayValue ?? String(value)}
    </span>
  );
}
