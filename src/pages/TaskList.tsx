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
import { Plus, GripVertical, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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

// Types
interface Task {
  id: string;
  title: string;
  description: string;
  status: string;
  assigned_to: string | null;
  color_tag: string;
  created_by: string;
}

interface Profile {
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
}

const COLUMNS = [
  { key: "backlog", label: "Backlog", bg: "bg-muted/60" },
  { key: "doing", label: "Doing", bg: "bg-blue-50 dark:bg-blue-950/30" },
  { key: "finish", label: "Finish", bg: "bg-green-50 dark:bg-green-950/30" },
  { key: "feedback", label: "Feedback", bg: "bg-orange-50 dark:bg-orange-950/30" },
] as const;

const COLOR_TAGS = [
  { key: "urgent", label: "Urgent", color: "bg-destructive" },
  { key: "normal", label: "Normal", color: "bg-warning" },
  { key: "low", label: "Low", color: "bg-success" },
  { key: "review", label: "Review", color: "bg-blue-500" },
  { key: "design", label: "Design", color: "bg-purple-500" },
];

function getInitials(name: string | null) {
  if (!name) return "?";
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

function getTagInfo(tag: string) {
  return COLOR_TAGS.find((t) => t.key === tag) || COLOR_TAGS[1];
}

// --- Sortable Task Card ---
function SortableTaskCard({
  task,
  profiles,
  isSuperAdmin,
  onDelete,
}: {
  task: Task;
  profiles: Profile[];
  isSuperAdmin: boolean;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 };
  const tagInfo = getTagInfo(task.color_tag);
  const assignee = profiles.find((p) => p.user_id === task.assigned_to);

  return (
    <div ref={setNodeRef} style={style} className="rounded-lg border bg-card p-3 shadow-sm space-y-2 group">
      <div className="flex items-start gap-2">
        <button {...attributes} {...listeners} className="mt-0.5 cursor-grab touch-none text-muted-foreground/50 hover:text-muted-foreground">
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${tagInfo.color}`} title={tagInfo.label} />
            <p className="text-sm font-medium text-card-foreground truncate">{task.title}</p>
          </div>
          {task.description && (
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{task.description}</p>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 opacity-0 group-hover:opacity-100 shrink-0 text-destructive/70 hover:text-destructive"
          onClick={() => onDelete(task.id)}
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>
      {assignee && (
        <div className="flex items-center gap-1.5 pl-6">
          <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-primary/10 text-primary text-[9px] font-medium">
            {getInitials(assignee.display_name)}
          </span>
          <span className="text-xs text-muted-foreground truncate">{assignee.display_name || "Unknown"}</span>
        </div>
      )}
    </div>
  );
}

// --- Task Card (for drag overlay) ---
function TaskCardOverlay({ task, profiles }: { task: Task; profiles: Profile[] }) {
  const tagInfo = getTagInfo(task.color_tag);
  const assignee = profiles.find((p) => p.user_id === task.assigned_to);
  return (
    <div className="rounded-lg border bg-card p-3 shadow-lg space-y-2 w-64 rotate-2">
      <div className="flex items-center gap-1.5">
        <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${tagInfo.color}`} />
        <p className="text-sm font-medium text-card-foreground truncate">{task.title}</p>
      </div>
      {assignee && (
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-primary/10 text-primary text-[9px] font-medium">
            {getInitials(assignee.display_name)}
          </span>
          <span className="text-xs text-muted-foreground">{assignee.display_name}</span>
        </div>
      )}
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
}: {
  column: (typeof COLUMNS)[number];
  tasks: Task[];
  profiles: Profile[];
  isSuperAdmin: boolean;
  userId: string;
  onAdd: (status: string, title: string, colorTag: string, assignedTo: string | null) => void;
  onDelete: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.key });
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newTag, setNewTag] = useState("normal");
  const [newAssignee, setNewAssignee] = useState<string>("");

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    onAdd(column.key, newTitle.trim(), newTag, isSuperAdmin && newAssignee ? newAssignee : userId);
    setNewTitle("");
    setNewTag("normal");
    setNewAssignee("");
    setShowForm(false);
  };

  return (
    <div className={`rounded-xl p-3 ${column.bg} transition-colors ${isOver ? "ring-2 ring-primary/30" : ""}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-card-foreground">{column.label}</h3>
          <Badge variant="secondary" className="text-xs">{tasks.length}</Badge>
        </div>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {showForm && (
        <div className="mb-3 space-y-2 rounded-lg border bg-card p-2.5">
          <Input
            placeholder="Task title..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            className="h-8 text-sm"
            autoFocus
          />
          <div className="flex gap-2">
            <Select value={newTag} onValueChange={setNewTag}>
              <SelectTrigger className="h-8 text-xs flex-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COLOR_TAGS.map((t) => (
                  <SelectItem key={t.key} value={t.key}>
                    <span className="flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${t.color}`} />
                      {t.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {isSuperAdmin && (
              <Select value={newAssignee} onValueChange={setNewAssignee}>
                <SelectTrigger className="h-8 text-xs flex-1">
                  <SelectValue placeholder="Assign..." />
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
          </div>
          <div className="flex gap-1.5">
            <Button size="sm" className="h-7 text-xs flex-1" onClick={handleAdd}>Add</Button>
            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </div>
      )}

      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="space-y-2 min-h-[60px]">
          {tasks.map((task) => (
            <SortableTaskCard key={task.id} task={task} profiles={profiles} isSuperAdmin={isSuperAdmin} onDelete={onDelete} />
          ))}
          {tasks.length === 0 && !showForm && (
            <p className="text-xs text-muted-foreground italic text-center py-6">No tasks</p>
          )}
        </div>
      </SortableContext>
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

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  );

  // Fetch role, tasks, profiles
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

  const handleDelete = useCallback(async (id: string) => {
    const { error } = await supabase.from("tasks").delete().eq("id", id);
    if (error) { toast.error("Failed to delete task"); return; }
    setTasks((prev) => prev.filter((t) => t.id !== id));
    toast.success("Task deleted");
  }, []);

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    // Determine target column
    let targetColumn: string | null = null;
    const colKeys = COLUMNS.map((c) => c.key);
    if (colKeys.includes(over.id as any)) {
      targetColumn = over.id as string;
    } else {
      // Dropped on another task – find that task's column
      const overTask = tasks.find((t) => t.id === over.id);
      if (overTask) targetColumn = overTask.status;
    }

    if (!targetColumn) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === targetColumn) return;

    // Optimistic update
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: targetColumn! } : t)));
    const { error } = await supabase.from("tasks").update({ status: targetColumn }).eq("id", taskId);
    if (error) {
      toast.error("Failed to move task");
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: task.status } : t)));
    }
  }, [tasks]);

  // Group tasks: superadmin sees grouped by user, regular user sees own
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
    return <div className="flex items-center justify-center py-20 text-muted-foreground">Loading tasks...</div>;
  }

  return (
    <div className="space-y-6">
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        {isSuperAdmin && groupedByUser ? (
          // SuperAdmin grouped view
          Object.entries(groupedByUser).length === 0 ? (
            <KanbanBoard tasks={[]} profiles={profiles} isSuperAdmin={isSuperAdmin} userId={user!.id} onAdd={handleAdd} onDelete={handleDelete} />
          ) : (
            Object.entries(groupedByUser).map(([userId, userTasks]) => {
              const profile = profiles.find((p) => p.user_id === userId);
              return (
                <div key={userId} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center h-7 w-7 rounded-full bg-primary/10 text-primary text-xs font-medium">
                      {getInitials(profile?.display_name || null)}
                    </span>
                    <h2 className="text-sm font-semibold text-foreground">{profile?.display_name || "Unknown User"}</h2>
                    <Badge variant="secondary" className="text-xs">{userTasks.length} tasks</Badge>
                  </div>
                  <KanbanBoard tasks={userTasks} profiles={profiles} isSuperAdmin={isSuperAdmin} userId={user!.id} onAdd={handleAdd} onDelete={handleDelete} />
                </div>
              );
            })
          )
        ) : (
          <KanbanBoard tasks={myTasks} profiles={profiles} isSuperAdmin={isSuperAdmin} userId={user!.id} onAdd={handleAdd} onDelete={handleDelete} />
        )}

        <DragOverlay>
          {activeTask && <TaskCardOverlay task={activeTask} profiles={profiles} />}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

function KanbanBoard({
  tasks,
  profiles,
  isSuperAdmin,
  userId,
  onAdd,
  onDelete,
}: {
  tasks: Task[];
  profiles: Profile[];
  isSuperAdmin: boolean;
  userId: string;
  onAdd: (status: string, title: string, colorTag: string, assignedTo: string | null) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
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
        />
      ))}
    </div>
  );
}
