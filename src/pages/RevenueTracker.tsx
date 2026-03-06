import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { revenueData } from "@/data/mockData";

const chartData = revenueData.reduce<Record<string, { month: string; brandDeal: number; platformAds: number; other: number }>>((acc, r) => {
  if (!acc[r.month]) acc[r.month] = { month: r.month, brandDeal: 0, platformAds: 0, other: 0 };
  acc[r.month].brandDeal += r.brandDeal;
  acc[r.month].platformAds += r.platformAds;
  acc[r.month].other += r.other;
  return acc;
}, {});

export default function RevenueTracker() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Revenue by Source</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={Object.values(chartData)}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "var(--radius)",
                    color: "hsl(var(--card-foreground))",
                  }}
                  formatter={(value: number) => `$${value.toLocaleString()}`}
                />
                <Legend />
                <Bar dataKey="brandDeal" name="Brand Deals" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="platformAds" name="Platform Ads" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="other" name="Other" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Revenue by Creator</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Creator</TableHead>
                <TableHead>Month</TableHead>
                <TableHead className="text-right">Brand Deals</TableHead>
                <TableHead className="text-right">Platform Ads</TableHead>
                <TableHead className="text-right">Other</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {revenueData.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium text-card-foreground">{r.creatorName}</TableCell>
                  <TableCell className="text-muted-foreground">{r.month}</TableCell>
                  <TableCell className="text-right text-card-foreground">${r.brandDeal.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-card-foreground">${r.platformAds.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-card-foreground">${r.other.toLocaleString()}</TableCell>
                  <TableCell className="text-right font-semibold text-card-foreground">${r.total.toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
