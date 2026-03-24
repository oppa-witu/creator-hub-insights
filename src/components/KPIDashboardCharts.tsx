import { useMemo, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import type { BrandDeal, ContentMetric, Creator } from "@/data/mockData";

interface Task {
  id: string;
  status: string;
  assigned_to: string | null;
  created_at: string;
  title: string;
}

interface Profile {
  user_id: string;
  display_name: string | null;
}

interface Props {
  creators: Creator[];
  brandDeals: BrandDeal[];
  contentMetrics: ContentMetric[];
}

const DEAL_STAGE_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--warning))",
  "hsl(var(--accent-foreground))",
  "hsl(var(--success))",
  "hsl(var(--muted-foreground))",
];

const taskChartConfig: ChartConfig = {
  backlog: { label: "Backlog", color: "hsl(var(--muted-foreground))" },
  doing: { label: "Doing", color: "hsl(var(--primary))" },
  finish: { label: "Finish", color: "hsl(var(--success))" },
  feedback: { label: "Feedback", color: "hsl(var(--warning))" },
};

const teamChartConfig: ChartConfig = {
  tasks: { label: "Tasks", color: "hsl(var(--primary))" },
  completed: { label: "Completed", color: "hsl(var(--success))" },
};

const dealChartConfig: ChartConfig = {
  value: { label: "Deal Value", color: "hsl(var(--primary))" },
};

const revenueChartConfig: ChartConfig = {
  revenue: { label: "Revenue", color: "hsl(var(--primary))" },
};

export default function KPIDashboardCharts({ creators, brandDeals, contentMetrics }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);

  useEffect(() => {
    Promise.all([
      supabase.from("tasks").select("id, status, assigned_to, created_at, title"),
      supabase.rpc("get_all_profiles"),
    ]).then(([t, p]) => {
      if (t.data) setTasks(t.data);
      if (p.data) setProfiles(p.data as Profile[]);
    });
  }, []);

  // Task completion by status
  const taskStatusData = useMemo(() => {
    const counts = { backlog: 0, doing: 0, finish: 0, feedback: 0 };
    tasks.forEach((t) => {
      if (t.status in counts) counts[t.status as keyof typeof counts]++;
    });
    return Object.entries(counts).map(([status, count]) => ({ status, count }));
  }, [tasks]);

  // Team productivity: tasks per user
  const teamProductivity = useMemo(() => {
    const byUser: Record<string, { total: number; completed: number }> = {};
    tasks.forEach((t) => {
      const uid = t.assigned_to || "unassigned";
      if (!byUser[uid]) byUser[uid] = { total: 0, completed: 0 };
      byUser[uid].total++;
      if (t.status === "finish") byUser[uid].completed++;
    });
    return Object.entries(byUser).map(([uid, d]) => {
      const profile = profiles.find((p) => p.user_id === uid);
      return {
        name: profile?.display_name || uid.slice(0, 8),
        tasks: d.total,
        completed: d.completed,
        rate: d.total > 0 ? Math.round((d.completed / d.total) * 100) : 0,
      };
    }).sort((a, b) => b.tasks - a.tasks).slice(0, 8);
  }, [tasks, profiles]);

  // Deal pipeline
  const dealPipelineData = useMemo(() => {
    const stages = ["Lead", "Contacted", "Negotiation", "Closed Deal", "Completed"];
    return stages.map((stage) => {
      const deals = brandDeals.filter((d) => d.stage === stage);
      return {
        stage,
        count: deals.length,
        value: deals.reduce((s, d) => s + d.value, 0),
      };
    });
  }, [brandDeals]);

  // Revenue by team
  const revenueByTeam = useMemo(() => {
    const teams: Record<string, number> = {};
    creators.forEach((c) => {
      const team = c.team || "Other";
      teams[team] = (teams[team] || 0) + c.monthlyRevenue;
    });
    return Object.entries(teams).map(([team, revenue]) => ({ team, revenue }));
  }, [creators]);

  // Completion rate KPI
  const completionRate = useMemo(() => {
    if (tasks.length === 0) return 0;
    return Math.round((tasks.filter((t) => t.status === "finish").length / tasks.length) * 100);
  }, [tasks]);

  const totalDealValue = brandDeals.reduce((s, d) => s + d.value, 0);

  return (
    <div className="space-y-6">
      {/* Mini KPI row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">Task Completion Rate</p>
            <p className="text-3xl font-bold text-primary">{completionRate}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">Total Tasks</p>
            <p className="text-3xl font-bold text-card-foreground">{tasks.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">Total Deal Value</p>
            <p className="text-3xl font-bold text-success">${totalDealValue.toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts row 1 */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Task Status Distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Task Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={taskChartConfig} className="h-[250px] w-full">
              <BarChart data={taskStatusData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="status" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                <YAxis allowDecimals={false} tick={{ fill: "hsl(var(--muted-foreground))" }} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {taskStatusData.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={taskChartConfig[entry.status as keyof typeof taskChartConfig]?.color || "hsl(var(--primary))"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Deal Pipeline */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Deal Pipeline</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={dealChartConfig} className="h-[250px] w-full">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent nameKey="stage" />} />
                <Pie
                  data={dealPipelineData.filter((d) => d.count > 0)}
                  dataKey="count"
                  nameKey="stage"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ stage, count }) => `${stage} (${count})`}
                  labelLine={false}
                >
                  {dealPipelineData.map((_, i) => (
                    <Cell key={i} fill={DEAL_STAGE_COLORS[i % DEAL_STAGE_COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Team Productivity */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Team Productivity</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={teamChartConfig} className="h-[250px] w-full">
              <BarChart data={teamProductivity} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis type="number" allowDecimals={false} tick={{ fill: "hsl(var(--muted-foreground))" }} />
                <YAxis dataKey="name" type="category" width={80} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="tasks" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                <Bar dataKey="completed" fill="hsl(var(--success))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Revenue by Team */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Revenue by Team</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={revenueChartConfig} className="h-[250px] w-full">
              <BarChart data={revenueByTeam}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="team" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                <YAxis tick={{ fill: "hsl(var(--muted-foreground))" }} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
