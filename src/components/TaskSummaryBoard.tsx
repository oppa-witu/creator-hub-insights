import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface TaskItem {
  id: string;
  title: string;
  assignee?: string;
  priority?: "low" | "medium" | "high";
  column: "backlog" | "doing" | "finish" | "feedback";
}

interface TaskSummaryBoardProps {
  tasks: TaskItem[];
}

const columns = [
  { key: "backlog" as const, label: "Backlog", color: "bg-muted text-muted-foreground" },
  { key: "doing" as const, label: "Doing", color: "bg-primary/10 text-primary" },
  { key: "finish" as const, label: "Finish", color: "bg-success/10 text-success" },
  { key: "feedback" as const, label: "Feedback", color: "bg-warning/10 text-warning" },
];

const priorityColors: Record<string, string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-warning/10 text-warning border-warning/20",
  high: "bg-destructive/10 text-destructive border-destructive/20",
};

export default function TaskSummaryBoard({ tasks }: TaskSummaryBoardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Task Summary</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {columns.map((col) => {
            const colTasks = tasks.filter((t) => t.column === col.key);
            return (
              <div key={col.key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-card-foreground">{col.label}</span>
                  <Badge variant="secondary" className={col.color + " text-xs"}>
                    {colTasks.length}
                  </Badge>
                </div>
                <div className="space-y-2 min-h-[80px]">
                  {colTasks.length === 0 ? (
                    <p className="text-xs text-muted-foreground italic py-4 text-center">No tasks</p>
                  ) : (
                    colTasks.map((task) => (
                      <div
                        key={task.id}
                        className="rounded-md border bg-card p-2.5 shadow-sm space-y-1.5"
                      >
                        <p className="text-sm font-medium text-card-foreground leading-tight">{task.title}</p>
                        <div className="flex items-center justify-between">
                          {task.assignee && (
                            <span className="text-xs text-muted-foreground">{task.assignee}</span>
                          )}
                          {task.priority && (
                            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${priorityColors[task.priority]}`}>
                              {task.priority}
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
