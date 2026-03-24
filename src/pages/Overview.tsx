import { Users, DollarSign, Eye, Handshake } from "lucide-react";
import KPICard from "@/components/KPICard";
import TaskSummaryBoard, { TaskItem } from "@/components/TaskSummaryBoard";
import ThaiHolidayCalendar, { WorkScheduleEntry } from "@/components/ThaiHolidayCalendar";
import KPIDashboardCharts from "@/components/KPIDashboardCharts";
import { useData } from "@/context/DataContext";

// Mock tasks – will be replaced with Supabase "tasks" table later
const mockTasks: TaskItem[] = [
  { id: "1", title: "Review Q2 contracts", assignee: "Somchai", priority: "high", column: "backlog" },
  { id: "2", title: "Onboard new creator", assignee: "Nida", priority: "medium", column: "backlog" },
  { id: "3", title: "Prepare brand pitch deck", assignee: "Ploy", priority: "high", column: "doing" },
  { id: "4", title: "Update content calendar", assignee: "Somchai", priority: "low", column: "doing" },
  { id: "5", title: "Finalize Nike deal", assignee: "Nida", priority: "high", column: "finish" },
  { id: "6", title: "Send monthly report", assignee: "Ploy", priority: "medium", column: "finish" },
  { id: "7", title: "Creator feedback review", assignee: "Somchai", priority: "low", column: "feedback" },
];

// Mock work schedule – will be replaced with Supabase "work_schedule" table later
const mockSchedule: WorkScheduleEntry[] = [
  { date: "2025-03-24", user_id: "u1", display_name: "Somchai K." },
  { date: "2025-03-24", user_id: "u2", display_name: "Nida P." },
  { date: "2025-03-25", user_id: "u1", display_name: "Somchai K." },
  { date: "2025-03-25", user_id: "u3", display_name: "Ploy S." },
  { date: "2025-03-26", user_id: "u2", display_name: "Nida P." },
  { date: "2025-03-26", user_id: "u3", display_name: "Ploy S." },
  { date: "2025-03-26", user_id: "u1", display_name: "Somchai K." },
  { date: "2025-03-27", user_id: "u1", display_name: "Somchai K." },
  { date: "2025-03-28", user_id: "u2", display_name: "Nida P." },
  { date: "2026-03-24", user_id: "u1", display_name: "Somchai K." },
  { date: "2026-03-24", user_id: "u2", display_name: "Nida P." },
  { date: "2026-03-25", user_id: "u3", display_name: "Ploy S." },
];

export default function Overview() {
  const { creators, brandDeals, contentMetrics } = useData();

  const totalCreators = creators.length;
  const totalRevenue = creators.reduce((s, c) => s + c.monthlyRevenue, 0);
  const totalViews = contentMetrics.reduce((s, c) => s + c.views, 0);
  const activeDeals = brandDeals.filter((d) => d.stage !== "Closed Deal" && d.stage !== "Completed").length;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard icon={Users} title="Total Creators" value={totalCreators.toString()} change="+2 this month" changeType="positive" />
        <KPICard icon={DollarSign} title="Monthly Revenue" value={`$${totalRevenue.toLocaleString()}`} change="+12.5% MoM" changeType="positive" />
        <KPICard icon={Eye} title="Views This Month" value={`${(totalViews / 1_000_000).toFixed(1)}M`} change="+8.7% MoM" changeType="positive" />
        <KPICard icon={Handshake} title="Active Deals" value={activeDeals.toString()} change="3 closing soon" changeType="neutral" />
      </div>

      {/* KPI Analytics Dashboard */}
      <KPIDashboardCharts creators={creators} brandDeals={brandDeals} contentMetrics={contentMetrics} />

      {/* Task Summary Board */}
      <TaskSummaryBoard tasks={mockTasks} />

      {/* Thai Holiday Calendar */}
      <ThaiHolidayCalendar workSchedule={mockSchedule} />
    </div>
  );
}
