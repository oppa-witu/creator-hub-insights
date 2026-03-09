import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowUpDown, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { contentMetrics, type ContentMetric } from "@/data/mockData";
import { exportToCSV } from "@/lib/exportCSV";

type SortKey = "views" | "engagementRate" | "posts";

export default function ContentPerformance() {
  const [sortKey, setSortKey] = useState<SortKey>("views");
  const [sortAsc, setSortAsc] = useState(false);

  const sorted = [...contentMetrics].sort((a, b) =>
    sortAsc ? a[sortKey] - b[sortKey] : b[sortKey] - a[sortKey]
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
    exportToCSV(
      "content-performance",
      ["Creator", "Platform", "Views", "Engagement Rate (%)", "Posts"],
      sorted.map((m) => [m.creatorName, m.platform, m.views, m.engagementRate, m.posts])
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Content Performance — Feb 2026</CardTitle>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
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
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((m) => (
              <TableRow key={m.id}>
                <TableCell className="font-medium text-card-foreground">{m.creatorName}</TableCell>
                <TableCell><Badge variant="secondary" className={platformColor[m.platform]}>{m.platform}</Badge></TableCell>
                <TableCell className="text-card-foreground">
                  {m.views >= 1_000_000 ? `${(m.views / 1_000_000).toFixed(1)}M` : `${(m.views / 1_000).toFixed(0)}K`}
                </TableCell>
                <TableCell className="text-card-foreground">{m.engagementRate}%</TableCell>
                <TableCell className="text-card-foreground">{m.posts}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
