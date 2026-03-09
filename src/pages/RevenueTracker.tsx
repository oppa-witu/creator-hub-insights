import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, Download } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useData } from "@/context/DataContext";
import { exportToCSV } from "@/lib/exportCSV";
import { CSVImportDialog } from "@/components/CSVImportDialog";
import { EditDeleteActions, type FieldConfig } from "@/components/EditDeleteActions";
import { AddRecordDialog } from "@/components/AddRecordDialog";
import { InlineEditCell } from "@/components/InlineEditCell";
import type { RevenueEntry } from "@/data/mockData";

const revenueFields: FieldConfig[] = [
  { key: "creatorName", label: "Creator", type: "text" },
  { key: "month", label: "Month", type: "text" },
  { key: "brandDeal", label: "Brand Deals", type: "number" },
  { key: "platformAds", label: "Platform Ads", type: "number" },
  { key: "other", label: "Other", type: "number" },
];

export default function RevenueTracker() {
  const { revenueData, addRevenue, addRevenueEntry, updateRevenue, deleteRevenue } = useData();
  const [search, setSearch] = useState("");
  const [monthFilter, setMonthFilter] = useState("all");
  const [creatorFilter, setCreatorFilter] = useState("all");

  const months = useMemo(() => [...new Set(revenueData.map((r) => r.month))], [revenueData]);
  const creatorNames = useMemo(() => [...new Set(revenueData.map((r) => r.creatorName))], [revenueData]);

  const filtered = useMemo(() => {
    return revenueData.filter((r) => {
      const matchesSearch = r.creatorName.toLowerCase().includes(search.toLowerCase());
      const matchesMonth = monthFilter === "all" || r.month === monthFilter;
      const matchesCreator = creatorFilter === "all" || r.creatorName === creatorFilter;
      return matchesSearch && matchesMonth && matchesCreator;
    });
  }, [revenueData, search, monthFilter, creatorFilter]);

  const chartData = useMemo(() => {
    const grouped = filtered.reduce<Record<string, { month: string; brandDeal: number; platformAds: number; other: number }>>((acc, r) => {
      if (!acc[r.month]) acc[r.month] = { month: r.month, brandDeal: 0, platformAds: 0, other: 0 };
      acc[r.month].brandDeal += r.brandDeal;
      acc[r.month].platformAds += r.platformAds;
      acc[r.month].other += r.other;
      return acc;
    }, {});
    return Object.values(grouped);
  }, [filtered]);

  const handleExport = () => {
    exportToCSV("revenue", ["Creator", "Month", "Brand Deals", "Platform Ads", "Other", "Total"], filtered.map((r) => [r.creatorName, r.month, r.brandDeal, r.platformAds, r.other, r.total]));
  };

  const handleImport = (rows: string[][]) => {
    const errors: string[] = [];
    const items: RevenueEntry[] = [];
    rows.slice(1).forEach((row, idx) => {
      const [creatorName, month, brandDeal, platformAds, other] = row;
      if (!creatorName || !month) { errors.push(`Row ${idx + 2}: Missing creator or month`); return; }
      const bd = parseFloat(brandDeal) || 0;
      const pa = parseFloat(platformAds) || 0;
      const ot = parseFloat(other) || 0;
      items.push({ id: `imported-${Date.now()}-${idx}`, creatorId: `imported-creator-${idx}`, creatorName, month, brandDeal: bd, platformAds: pa, other: ot, total: bd + pa + ot });
    });
    if (items.length > 0) addRevenue(items);
    return { success: items.length, errors };
  };

  const handleUpdate = async (id: string, updates: Partial<RevenueEntry>) => {
    const bd = updates.brandDeal ?? revenueData.find((r) => r.id === id)?.brandDeal ?? 0;
    const pa = updates.platformAds ?? revenueData.find((r) => r.id === id)?.platformAds ?? 0;
    const ot = updates.other ?? revenueData.find((r) => r.id === id)?.other ?? 0;
    await updateRevenue(id, { ...updates, total: Number(bd) + Number(pa) + Number(ot) });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle className="text-base">Revenue by Source</CardTitle></CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "var(--radius)", color: "hsl(var(--card-foreground))" }} formatter={(value: number) => `$${value.toLocaleString()}`} />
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
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <CardTitle className="text-base">Revenue by Creator</CardTitle>
            <div className="flex gap-2">
              <AddRecordDialog
                fields={revenueFields}
                entityName="Revenue Entry"
                onCreate={async (data) => {
                  const bd = Number(data.brandDeal) || 0;
                  const pa = Number(data.platformAds) || 0;
                  const ot = Number(data.other) || 0;
                  await addRevenueEntry({ ...data, creatorId: `manual-${Date.now()}`, total: bd + pa + ot } as Omit<RevenueEntry, "id">);
                }}
                defaultValues={{ month: "Feb 2026" }}
              />
              <CSVImportDialog title="Import Revenue" expectedHeaders={["Creator", "Month", "Brand Deals", "Platform Ads", "Other"]} exampleRow={["Alex Rivera", "Jan 2026", "8000", "7500", "3000"]} templateName="revenue" onImport={handleImport} />
              <Button variant="outline" size="sm" onClick={handleExport}><Download className="h-4 w-4 mr-2" />Export CSV</Button>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search creators..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={creatorFilter} onValueChange={setCreatorFilter}>
              <SelectTrigger className="w-full sm:w-[160px]"><SelectValue placeholder="Creator" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Creators</SelectItem>
                {creatorNames.map((name) => (<SelectItem key={name} value={name}>{name}</SelectItem>))}
              </SelectContent>
            </Select>
            <Select value={monthFilter} onValueChange={setMonthFilter}>
              <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Month" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Months</SelectItem>
                {months.map((m) => (<SelectItem key={m} value={m}>{m}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>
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
                <TableHead className="w-[80px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">No revenue data found</TableCell></TableRow>
              ) : (
                filtered.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <InlineEditCell
                        value={r.creatorName}
                        type="text"
                        className="font-medium text-card-foreground"
                        onSave={async (v) => await handleUpdate(r.id, { creatorName: String(v) })}
                      />
                    </TableCell>
                    <TableCell>
                      <InlineEditCell
                        value={r.month}
                        type="text"
                        className="text-muted-foreground"
                        onSave={async (v) => await handleUpdate(r.id, { month: String(v) })}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <InlineEditCell
                        value={r.brandDeal}
                        type="number"
                        displayValue={`$${r.brandDeal.toLocaleString()}`}
                        className="text-card-foreground"
                        onSave={async (v) => await handleUpdate(r.id, { brandDeal: Number(v) })}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <InlineEditCell
                        value={r.platformAds}
                        type="number"
                        displayValue={`$${r.platformAds.toLocaleString()}`}
                        className="text-card-foreground"
                        onSave={async (v) => await handleUpdate(r.id, { platformAds: Number(v) })}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <InlineEditCell
                        value={r.other}
                        type="number"
                        displayValue={`$${r.other.toLocaleString()}`}
                        className="text-card-foreground"
                        onSave={async (v) => await handleUpdate(r.id, { other: Number(v) })}
                      />
                    </TableCell>
                    <TableCell className="text-right font-semibold text-card-foreground">${r.total.toLocaleString()}</TableCell>
                    <TableCell>
                      <EditDeleteActions item={r} fields={revenueFields} entityName="Revenue Entry" onUpdate={handleUpdate} onDelete={deleteRevenue} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
