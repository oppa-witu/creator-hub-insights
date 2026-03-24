import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, AlignLeft, Tag, User, Clock } from "lucide-react";

interface Task {
  id: string;
  title: string;
  description: string;
  status: string;
  assigned_to: string | null;
  color_tag: string;
  created_by: string;
  due_date: string | null;
}

interface Profile {
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
}

const COLOR_TAGS = [
  { key: "urgent", label: "Urgent", color: "bg-red-500" },
  { key: "normal", label: "Normal", color: "bg-amber-400" },
  { key: "low", label: "Low", color: "bg-emerald-500" },
  { key: "review", label: "Review", color: "bg-blue-500" },
  { key: "design", label: "Design", color: "bg-violet-500" },
];

const STATUSES = [
  { key: "backlog", label: "Backlog" },
  { key: "doing", label: "Doing" },
  { key: "finish", label: "Finish" },
  { key: "feedback", label: "Feedback" },
];

function getInitials(name: string | null) {
  if (!name) return "?";
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

export default function TaskDetailModal({
  task,
  open,
  onOpenChange,
  profiles,
  isSuperAdmin,
  onUpdate,
  onDelete,
}: {
  task: Task;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profiles: Profile[];
  isSuperAdmin: boolean;
  onUpdate: (id: string, updates: Partial<Task>) => Promise<void>;
  onDelete: (id: string) => void;
}) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || "");
  const [colorTag, setColorTag] = useState(task.color_tag);
  const [status, setStatus] = useState(task.status);
  const [assignedTo, setAssignedTo] = useState(task.assigned_to || "");
  const [dueDate, setDueDate] = useState(task.due_date || "");
  const [saving, setSaving] = useState(false);

  const tagInfo = COLOR_TAGS.find((t) => t.key === colorTag) || COLOR_TAGS[1];
  const assignee = profiles.find((p) => p.user_id === (assignedTo || task.assigned_to));

  const handleSave = async () => {
    setSaving(true);
    await onUpdate(task.id, {
      title,
      description,
      color_tag: colorTag,
      status,
      assigned_to: assignedTo || null,
      due_date: dueDate || null,
    });
    setSaving(false);
    onOpenChange(false);
  };

  const isDueSoon = dueDate && new Date(dueDate) <= new Date(Date.now() + 86400000 * 2);
  const isOverdue = dueDate && new Date(dueDate) < new Date(new Date().toDateString());

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="sr-only">Task Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* Title */}
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-lg font-semibold border-none shadow-none focus-visible:ring-0 px-0 h-auto"
            placeholder="Task title..."
          />

          {/* Labels as pills */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Tag className="h-3.5 w-3.5" />
              Labels
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {COLOR_TAGS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setColorTag(t.key)}
                  className={`h-7 px-3 rounded-full text-xs font-medium text-white transition-all ${t.color} ${
                    colorTag === t.key
                      ? "ring-2 ring-offset-2 ring-offset-background ring-foreground/20 scale-105"
                      : "opacity-50 hover:opacity-80"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              Status
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="h-9 text-sm w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Due Date */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              Due date
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="h-9 text-sm w-44"
              />
              {dueDate && (
                <span
                  className={`text-xs font-medium px-2 py-1 rounded-full ${
                    isOverdue
                      ? "bg-destructive/10 text-destructive"
                      : isDueSoon
                      ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {isOverdue ? "Overdue" : isDueSoon ? "Due soon" : "On track"}
                </span>
              )}
              {dueDate && (
                <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground" onClick={() => setDueDate("")}>
                  Clear
                </Button>
              )}
            </div>
          </div>

          {/* Assignee */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <User className="h-3.5 w-3.5" />
              Member
            </div>
            <div className="flex items-center gap-3">
              {assignee && (
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                  {getInitials(assignee.display_name)}
                </span>
              )}
              {isSuperAdmin ? (
                <Select value={assignedTo} onValueChange={setAssignedTo}>
                  <SelectTrigger className="h-9 text-sm w-48">
                    <SelectValue placeholder="Assign to..." />
                  </SelectTrigger>
                  <SelectContent>
                    {profiles.map((p) => (
                      <SelectItem key={p.user_id} value={p.user_id}>
                        {p.display_name || "Unknown"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <span className="text-sm text-muted-foreground">{assignee?.display_name || "Unassigned"}</span>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <AlignLeft className="h-3.5 w-3.5" />
              Description
            </div>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a more detailed description..."
              className="min-h-[100px] text-sm resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive hover:bg-destructive/10 text-xs"
              onClick={() => { onDelete(task.id); onOpenChange(false); }}
            >
              Delete card
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="text-xs" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button size="sm" className="text-xs" onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
