import { Users, DollarSign, Eye, Handshake } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import KPICard from "@/components/KPICard";
import { useData } from "@/context/DataContext";
import { monthlyKPI } from "@/data/mockData";

export default function Overview() {
  const { creators, brandDeals, contentMetrics } = useData();

  const totalCreators = creators.length;
  const totalRevenue = creators.reduce((s, c) => s + c.monthlyRevenue, 0);
  const totalViews = contentMetrics.reduce((s, c) => s + c.views, 0);
  const activeDeals = brandDeals.filter((d) => d.stage !== "Closed").length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard icon={Users} title="Total Creators" value={totalCreators.toString()} change="+2 this month" changeType="positive" />
        <KPICard icon={DollarSign} title="Monthly Revenue" value={`$${totalRevenue.toLocaleString()}`} change="+12.5% MoM" changeType="positive" />
        <KPICard icon={Eye} title="Views This Month" value={`${(totalViews / 1_000_000).toFixed(1)}M`} change="+8.7% MoM" changeType="positive" />
        <KPICard icon={Handshake} title="Active Deals" value={activeDeals.toString()} change="3 closing soon" changeType="neutral" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyKPI}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => `$${v / 1000}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "var(--radius)",
                      color: "hsl(var(--card-foreground))",
                    }}
                    formatter={(value: number) => [`$${value.toLocaleString()}`, "Revenue"]}
                  />
                  <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ fill: "hsl(var(--primary))", r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Brand Deals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {brandDeals.slice(0, 5).map((deal) => (
                <div key={deal.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-card-foreground">{deal.brand}</p>
                    <p className="text-xs text-muted-foreground">{deal.creatorName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-card-foreground">${deal.value.toLocaleString()}</p>
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                        deal.stage === "Closed"
                          ? "bg-success/10 text-success"
                          : deal.stage === "Negotiating"
                          ? "bg-warning/10 text-warning"
                          : "bg-accent text-accent-foreground"
                      }`}
                    >
                      {deal.stage}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
