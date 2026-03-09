import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowUpDown, Download, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/context/DataContext";
import { exportToCSV } from "@/lib/exportCSV";
import { CSVImportDialog } from "@/components/CSVImportDialog";
import { EditDeleteActions, type FieldConfig } from "@/components/EditDeleteActions";
import { AddRecordDialog } from "@/components/AddRecordDialog";
import { InlineEditCell } from "@/components/InlineEditCell";
import type { ContentMetric } from "@/data/mockData";

type SortKey = "views" | "engagementRate" | "posts";

const metricFields: FieldConfig[] = [
  { key: "creatorName", label: "Creator", type: "text" },
  { key: "platform", label: "Platform", type: "select", options: ["YouTube", "TikTok", "Instagram"] },
  { key: "views", label: "Views", type: "number" },
  { key: "engagementRate", label: "Engagement Rate (%)", type: "number" },
  { key: "posts", label: "Posts", type: "number" },
  { key: "month", label: "Month", type: "text" },
];

export default function ContentPerformance() {
  const { contentMetrics, addContentMetrics, addContentMetric, updateContentMetric, deleteContentMetric } = useData();
  const [sortKey, setSortKey] = useState<SortKey>("views");
  const [sortAsc, setSortAsc] = useState(false);
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return contentMetrics.filter((m) => {
      if (q && !m.creatorName.toLowerCase().includes(q)) return false;
      if (platformFilter !== "all" && m.platform !== platformFilter) return false;
      return true;
    });
  }, [contentMetrics, search, platformFilter]);

  const sorted = useMemo(
    () => [...filtered].sort((a, b) => (sortAsc ? a[sortKey] - b[sortKey] : b[sortKey] - a[sortKey])),
    [filtered, sortKey, sortAsc]
  );

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(false); }
  };

  const platformColor: Record<string, string> = {
    YouTube: "bg-destructive/10 text-destructive",
    TikTok: "bg-accent text-accent-foreground",
    Instagram: "bg-warning/10 text-warning",
  };

  const handleExport = () => {
    exportToCSV("content-performance", ["Creator", "Platform", "Views", "Engagement Rate (%)", "Posts"], sorted.map((m) => [m.creatorName, m.platform, m.views, m.engagementRate, m.posts]));
  };

  const handleImport = (rows: string[][]) => {
    const errors: string[] = [];
    const items: ContentMetric[] = [];
    rows.slice(1).forEach((row, idx) => {
      const [creatorName, platform, views, engagementRate, posts, month] = row;
      if (!creatorName || !platform) { errors.push(`Row ${idx + 2}: Missing creator or platform`); return; }
      const validPlatforms = ["YouTube", "TikTok", "Instagram"];
      if (!validPlatforms.includes(platform)) { errors.push(`Row ${idx + 2}: Invalid platform "${platform}"`); return; }
      items.push({ id: `imported-${Date.now()}-${idx}`, creatorName, platform: platform as ContentMetric["platform"], views: parseInt(views) || 0, engagementRate: parseFloat(engagementRate) || 0, posts: parseInt(posts) || 0, month: month || "Feb 2026" });
    });
    if (items.length > 0) addContentMetrics(items);
    return { success: items.length, errors };
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-3">
          <CardTitle className="text-base mr-auto">Content Performance — Feb 2026</CardTitle>
          <AddRecordDialog
            fields={metricFields}
            entityName="Content Metric"
            onCreate={async (data) => {
              await addContentMetric(data as Omit<ContentMetric, "id">);
            }}
            defaultValues={{ month: "Feb 2026" }}
          />
          <CSVImportDialog title="Import Content Metrics" expectedHeaders={["Creator", "Platform", "Views", "Engagement Rate", "Posts", "Month"]} exampleRow={["Alex Rivera", "YouTube", "2450000", "4.8", "12", "Feb 2026"]} templateName="content-performance" onImport={handleImport} />
          <Button variant="outline" size="sm" onClick={handleExport}><Download className="h-4 w-4 mr-2" />Export CSV</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search creator…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={platformFilter} onValueChange={setPlatformFilter}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="Platform" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Platforms</SelectItem>
              <SelectItem value="YouTube">YouTube</SelectItem>
              <SelectItem value="TikTok">TikTok</SelectItem>
              <SelectItem value="Instagram">Instagram</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Creator</TableHead>
              <TableHead>Platform</TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" className="px-0 text-muted-foreground" onClick={() => toggleSort("views")}>
                  Views <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" className="px-0 text-muted-foreground" onClick={() => toggleSort("engagementRate")}>
                  Engagement <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" className="px-0 text-muted-foreground" onClick={() => toggleSort("posts")}>
                  Posts <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
              </TableHead>
              <TableHead className="w-[80px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.length === 0 && (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground italic py-8">No results found</TableCell></TableRow>
            )}
            {sorted.map((m) => (
              <TableRow key={m.id}>
                <TableCell>
                  <InlineEditCell
                    value={m.creatorName}
                    type="text"
                    className="font-medium text-card-foreground"
                    onSave={async (v) => await updateContentMetric(m.id, { creatorName: String(v) })}
                  />
                </TableCell>
                <TableCell>
                  <InlineEditCell
                    value={m.platform}
                    type="select"
                    options={["YouTube", "TikTok", "Instagram"]}
                    onSave={async (v) => await updateContentMetric(m.id, { platform: String(v) as ContentMetric["platform"] })}
                  />
                </TableCell>
                <TableCell>
                  <InlineEditCell
                    value={m.views}
                    type="number"
                    displayValue={m.views >= 1_000_000 ? `${(m.views / 1_000_000).toFixed(1)}M` : `${(m.views / 1_000).toFixed(0)}K`}
                    className="text-card-foreground"
                    onSave={async (v) => await updateContentMetric(m.id, { views: Number(v) })}
                  />
                </TableCell>
                <TableCell>
                  <InlineEditCell
                    value={m.engagementRate}
                    type="number"
                    displayValue={`${m.engagementRate}%`}
                    className="text-card-foreground"
                    onSave={async (v) => await updateContentMetric(m.id, { engagementRate: Number(v) })}
                  />
                </TableCell>
                <TableCell>
                  <InlineEditCell
                    value={m.posts}
                    type="number"
                    className="text-card-foreground"
                    onSave={async (v) => await updateContentMetric(m.id, { posts: Number(v) })}
                  />
                </TableCell>
                <TableCell>
                  <EditDeleteActions item={m} fields={metricFields} entityName="Content Metric" onUpdate={updateContentMetric} onDelete={deleteContentMetric} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
