import { useState, useEffect, useMemo, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useDroppable } from "@dnd-kit/core";
import { Plus, GripVertical, Trash2, Calendar, AlignLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import TaskDetailModal from "@/components/TaskDetailModal";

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

const COLUMNS = [
  { key: "backlog", label: "Backlog" },
  { key: "doing", label: "Doing" },
  { key: "finish", label: "Finish" },
  { key: "feedback", label: "Feedback" },
] as const;

const COLOR_TAGS = [
  { key: "urgent", label: "Urgent", color: "bg-red-500" },
  { key: "normal", label: "Normal", color: "bg-amber-400" },
  { key: "low", label: "Low", color: "bg-emerald-500" },
  { key: "review", label: "Review", color: "bg-blue-500" },
  { key: "design", label: "Design", color: "bg-violet-500" },
];

const COLUMN_COLORS: Record<string, { header: string; bg: string }> = {
  backlog: { header: "bg-[hsl(var(--muted))]", bg: "bg-[hsl(var(--muted)/0.4)]" },
  doing: { header: "bg-blue-100 dark:bg-blue-900/40", bg: "bg-blue-50/60 dark:bg-blue-950/20" },
  finish: { header: "bg-emerald-100 dark:bg-emerald-900/40", bg: "bg-emerald-50/60 dark:bg-emerald-950/20" },
  feedback: { header: "bg-amber-100 dark:bg-amber-900/40", bg: "bg-amber-50/60 dark:bg-amber-950/20" },
};

function getInitials(name: string | null) {
  if (!name) return "?";
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

function getTagInfo(tag: string) {
  return COLOR_TAGS.find((t) => t.key === tag) || COLOR_TAGS[1];
}

function formatDueDate(d: string) {
  const date = new Date(d);
  const now = new Date();
  const diff = date.getTime() - new Date(now.toDateString()).getTime();
  const days = Math.floor(diff / 86400000);
  if (days < 0) return { text: "Overdue", className: "bg-destructive/10 text-destructive" };
  if (days === 0) return { text: "Today", className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" };
  if (days <= 2) return { text: `${days}d`, className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" };
  return {
    text: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    className: "bg-muted text-muted-foreground",
  };
}

// --- Sortable Task Card ---
function SortableTaskCard({
  task,
  profiles,
  isSuperAdmin,
  onDelete,
  onClick,
}: {
  task: Task;
  profiles: Profile[];
  isSuperAdmin: boolean;
  onDelete: (id: string) => void;
  onClick: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition || "transform 200ms cubic-bezier(0.2,0,0,1)",
    opacity: isDragging ? 0 : 1,
  };
  const tagInfo = getTagInfo(task.color_tag);
  const assignee = profiles.find((p) => p.user_id === task.assigned_to);
  const due = task.due_date ? formatDueDate(task.due_date) : null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group rounded-lg bg-card border border-border/60 shadow-sm hover:shadow-md hover:border-border transition-all duration-200 cursor-pointer"
      onClick={onClick}
    >
      {/* Color labels as pills at top */}
      <div className="px-3 pt-2.5 pb-0 flex items-center gap-1.5">
        <span className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded-full text-white ${tagInfo.color}`}>
          {tagInfo.label}
        </span>
      </div>

      <div className="p-3 pt-2 space-y-2">
        <div className="flex items-start gap-2">
          <button
            {...attributes}
            {...listeners}
            className="mt-0.5 cursor-grab active:cursor-grabbing touch-none text-muted-foreground/30 hover:text-muted-foreground/70 transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="h-4 w-4" />
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-card-foreground leading-snug">{task.title}</p>
            {task.description && (
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">{task.description}</p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 shrink-0 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
            onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Footer: icons + avatar */}
        <div className="flex items-center justify-between pl-6">
          <div className="flex items-center gap-2">
            {task.description && (
              <span title="Has description"><AlignLeft className="h-3.5 w-3.5 text-muted-foreground/50" /></span>
            )}
            {due && (
              <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded ${due.className}`}>
                <Calendar className="h-3 w-3" />
                {due.text}
              </span>
            )}
          </div>
          {assignee && (
            <span
              className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold ring-2 ring-card"
              title={assignee.display_name || "Unknown"}
            >
              {getInitials(assignee.display_name)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Drag Overlay ---
function TaskCardOverlay({ task, profiles }: { task: Task; profiles: Profile[] }) {
  const tagInfo = getTagInfo(task.color_tag);
  const assignee = profiles.find((p) => p.user_id === task.assigned_to);
  return (
    <div className="rounded-lg bg-card border border-primary/30 shadow-xl w-64 rotate-[3deg] scale-105">
      <div className="px-3 pt-2.5 pb-0">
        <span className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded-full text-white ${tagInfo.color}`}>
          {tagInfo.label}
        </span>
      </div>
      <div className="p-3 pt-2 space-y-2">
        <p className="text-sm font-medium text-card-foreground">{task.title}</p>
        <div className="flex items-center justify-between">
          {task.due_date && (
            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {new Date(task.due_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </span>
          )}
          {assignee && (
            <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold">
              {getInitials(assignee.display_name)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Droppable Column ---
function DroppableColumn({
  column,
  tasks,
  profiles,
  isSuperAdmin,
  userId,
  onAdd,
  onDelete,
  onCardClick,
}: {
  column: (typeof COLUMNS)[number];
  tasks: Task[];
  profiles: Profile[];
  isSuperAdmin: boolean;
  userId: string;
  onAdd: (status: string, title: string, colorTag: string, assignedTo: string | null) => void;
  onDelete: (id: string) => void;
  onCardClick: (task: Task) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.key });
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newTag, setNewTag] = useState("normal");
  const [newAssignee, setNewAssignee] = useState<string>("");
  const colors = COLUMN_COLORS[column.key];

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    onAdd(column.key, newTitle.trim(), newTag, isSuperAdmin && newAssignee ? newAssignee : userId);
    setNewTitle("");
    setNewTag("normal");
    setNewAssignee("");
    setShowForm(false);
  };

  return (
    <div
      className={`flex flex-col rounded-xl ${colors.bg} min-w-[272px] w-[272px] shrink-0 max-h-[calc(100vh-10rem)] transition-all duration-200 ${
        isOver ? "ring-2 ring-primary/40 shadow-lg" : ""
      }`}
    >
      <div className={`flex items-center justify-between px-3 py-2.5 rounded-t-xl ${colors.header}`}>
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-card-foreground tracking-wide">{column.label}</h3>
          <span className="text-xs font-medium text-muted-foreground bg-card/60 rounded-full px-2 py-0.5">
            {tasks.length}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-card/60 rounded-lg"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="flex-1 overflow-y-auto px-2 py-2 space-y-2 min-h-[80px]">
          {showForm && (
            <div className="rounded-lg border border-primary/30 bg-card p-3 space-y-2 shadow-sm animate-fade-in">
              <Input
                placeholder="Enter a title for this card..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                className="h-8 text-sm border-none shadow-none focus-visible:ring-0 px-1 bg-transparent"
                autoFocus
              />
              <div className="flex gap-1.5 flex-wrap">
                {COLOR_TAGS.map((t) => (
                  <button
                    key={t.key}
                    onClick={() => setNewTag(t.key)}
                    className={`h-6 px-2 rounded-full text-[10px] font-medium text-white transition-all ${t.color} ${
                      newTag === t.key ? "ring-2 ring-offset-1 ring-foreground/30 scale-105" : "opacity-60 hover:opacity-90"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              {isSuperAdmin && (
                <Select value={newAssignee} onValueChange={setNewAssignee}>
                  <SelectTrigger className="h-8 text-xs">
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
              )}
              <div className="flex items-center gap-2">
                <Button size="sm" className="h-8 text-xs px-4 rounded-lg" onClick={handleAdd}>Add card</Button>
                <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => setShowForm(false)}>✕</Button>
              </div>
            </div>
          )}

          {tasks.map((task) => (
            <SortableTaskCard
              key={task.id}
              task={task}
              profiles={profiles}
              isSuperAdmin={isSuperAdmin}
              onDelete={onDelete}
              onClick={() => onCardClick(task)}
            />
          ))}

          {tasks.length === 0 && !showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="w-full text-xs text-muted-foreground/60 hover:text-muted-foreground hover:bg-card/50 rounded-lg py-8 transition-colors"
            >
              + Add a card
            </button>
          )}
        </div>
      </SortableContext>

      {!showForm && tasks.length > 0 && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-card/50 rounded-b-xl transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add a card</span>
        </button>
      )}
    </div>
  );
}

// --- Main Page ---
export default function TaskList() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  );

  useEffect(() => {
    if (!user) return;
    async function load() {
      setLoading(true);
      const [roleRes, tasksRes, profilesRes] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", user!.id).eq("role", "superadmin"),
        supabase.from("tasks").select("*").order("created_at", { ascending: true }),
        supabase.rpc("get_all_profiles"),
      ]);
      setIsSuperAdmin((roleRes.data?.length ?? 0) > 0);
      if (tasksRes.data) setTasks(tasksRes.data as Task[]);
      if (profilesRes.data) setProfiles(profilesRes.data as Profile[]);
      setLoading(false);
    }
    load();
  }, [user]);

  const handleAdd = useCallback(async (status: string, title: string, colorTag: string, assignedTo: string | null) => {
    if (!user) return;
    const { data, error } = await supabase
      .from("tasks")
      .insert({ title, status, color_tag: colorTag, assigned_to: assignedTo, created_by: user.id })
      .select()
      .single();
    if (error) { toast.error("Failed to add task"); return; }
    if (data) setTasks((prev) => [...prev, data as Task]);
    toast.success("Task added");
  }, [user]);

  const handleUpdate = useCallback(async (id: string, updates: Partial<Task>) => {
    const { error } = await supabase.from("tasks").update(updates).eq("id", id);
    if (error) { toast.error("Failed to update task"); return; }
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
    toast.success("Task updated");
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    const { error } = await supabase.from("tasks").delete().eq("id", id);
    if (error) { toast.error("Failed to delete task"); return; }
    setTasks((prev) => prev.filter((t) => t.id !== id));
    toast.success("Task deleted");
  }, []);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveTask(tasks.find((t) => t.id === event.active.id) || null);
  };

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    let targetColumn: string | null = null;
    const colKeys = COLUMNS.map((c) => c.key);
    if (colKeys.includes(over.id as any)) {
      targetColumn = over.id as string;
    } else {
      const overTask = tasks.find((t) => t.id === over.id);
      if (overTask) targetColumn = overTask.status;
    }

    if (!targetColumn) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === targetColumn) return;

    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: targetColumn! } : t)));
    const { error } = await supabase.from("tasks").update({ status: targetColumn }).eq("id", taskId);
    if (error) {
      toast.error("Failed to move task");
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: task.status } : t)));
    }
  }, [tasks]);

  const groupedByUser = useMemo(() => {
    if (!isSuperAdmin) return null;
    const map: Record<string, Task[]> = {};
    tasks.forEach((t) => {
      const key = t.assigned_to || t.created_by;
      if (!map[key]) map[key] = [];
      map[key].push(t);
    });
    return map;
  }, [tasks, isSuperAdmin]);

  const myTasks = useMemo(() => {
    if (isSuperAdmin) return tasks;
    return tasks.filter((t) => t.assigned_to === user?.id || t.created_by === user?.id);
  }, [tasks, user, isSuperAdmin]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <span className="text-sm">Loading board...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 h-full">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-foreground">Task Board</h1>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        {isSuperAdmin && groupedByUser ? (
          Object.entries(groupedByUser).length === 0 ? (
            <BoardRow tasks={[]} profiles={profiles} isSuperAdmin={isSuperAdmin} userId={user!.id} onAdd={handleAdd} onDelete={handleDelete} onCardClick={setSelectedTask} />
          ) : (
            <div className="space-y-8">
              {Object.entries(groupedByUser).map(([uid, userTasks]) => {
                const profile = profiles.find((p) => p.user_id === uid);
                return (
                  <div key={uid} className="space-y-3">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                        {getInitials(profile?.display_name || null)}
                      </span>
                      <div>
                        <h2 className="text-sm font-semibold text-foreground">{profile?.display_name || "Unknown"}</h2>
                        <p className="text-xs text-muted-foreground">{userTasks.length} tasks</p>
                      </div>
                    </div>
                    <BoardRow tasks={userTasks} profiles={profiles} isSuperAdmin={isSuperAdmin} userId={user!.id} onAdd={handleAdd} onDelete={handleDelete} onCardClick={setSelectedTask} />
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <BoardRow tasks={myTasks} profiles={profiles} isSuperAdmin={isSuperAdmin} userId={user!.id} onAdd={handleAdd} onDelete={handleDelete} onCardClick={setSelectedTask} />
        )}

        <DragOverlay dropAnimation={{ duration: 200, easing: "cubic-bezier(0.2,0,0,1)" }}>
          {activeTask && <TaskCardOverlay task={activeTask} profiles={profiles} />}
        </DragOverlay>
      </DndContext>

      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          open={!!selectedTask}
          onOpenChange={(open) => { if (!open) setSelectedTask(null); }}
          profiles={profiles}
          isSuperAdmin={isSuperAdmin}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

function BoardRow({
  tasks,
  profiles,
  isSuperAdmin,
  userId,
  onAdd,
  onDelete,
  onCardClick,
}: {
  tasks: Task[];
  profiles: Profile[];
  isSuperAdmin: boolean;
  userId: string;
  onAdd: (status: string, title: string, colorTag: string, assignedTo: string | null) => void;
  onDelete: (id: string) => void;
  onCardClick: (task: Task) => void;
}) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-4 -mx-2 px-2 snap-x">
      {COLUMNS.map((col) => (
        <DroppableColumn
          key={col.key}
          column={col}
          tasks={tasks.filter((t) => t.status === col.key)}
          profiles={profiles}
          isSuperAdmin={isSuperAdmin}
          userId={userId}
          onAdd={onAdd}
          onDelete={onDelete}
          onCardClick={onCardClick}
        />
      ))}
    </div>
  );
}
