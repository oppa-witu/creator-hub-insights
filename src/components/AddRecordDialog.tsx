import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import type { FieldConfig } from "@/components/EditDeleteActions";

interface AddRecordDialogProps {
  fields: FieldConfig[];
  entityName: string;
  onCreate: (data: Record<string, any>) => Promise<void>;
  defaultValues?: Record<string, any>;
}

export function AddRecordDialog({ fields, entityName, onCreate, defaultValues = {} }: AddRecordDialogProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);

  const handleOpen = () => {
    const data: Record<string, any> = {};
    fields.forEach((f) => {
      if (defaultValues[f.key] !== undefined) {
        data[f.key] = defaultValues[f.key];
      } else if (f.type === "select" && f.options?.length) {
        data[f.key] = f.options[0];
      } else if (f.type === "number") {
        data[f.key] = 0;
      } else {
        data[f.key] = "";
      }
    });
    setFormData(data);
    setOpen(true);
  };

  const handleSave = async () => {
    // Validate required text fields
    for (const f of fields) {
      if (f.type === "text" && !String(formData[f.key] ?? "").trim()) {
        toast.error(`${f.label} is required`);
        return;
      }
    }
    setSaving(true);
    try {
      const data: Record<string, any> = {};
      fields.forEach((f) => {
        data[f.key] = f.type === "number" ? Number(formData[f.key]) || 0 : formData[f.key];
      });
      await onCreate(data);
      toast.success(`${entityName} created`);
      setOpen(false);
    } catch {
      toast.error(`Failed to create ${entityName.toLowerCase()}`);
    }
    setSaving(false);
  };

  return (
    <>
      <Button size="sm" onClick={handleOpen}>
        <Plus className="h-4 w-4 mr-2" />Add {entityName}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add {entityName}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {fields.map((f) => (
              <div key={f.key} className="space-y-1.5">
                <Label>{f.label}</Label>
                {f.type === "select" && f.options ? (
                  <Select value={String(formData[f.key] ?? "")} onValueChange={(v) => setFormData((d) => ({ ...d, [f.key]: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {f.options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    type={f.type === "number" ? "number" : "text"}
                    value={formData[f.key] ?? ""}
                    onChange={(e) => setFormData((d) => ({ ...d, [f.key]: e.target.value }))}
                  />
                )}
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? "Creating…" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
