import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, Download } from "lucide-react";
import { creators } from "@/data/mockData";
import { exportToCSV } from "@/lib/exportCSV";

const platformColor: Record<string, string> = {
  YouTube: "bg-destructive/10 text-destructive",
  TikTok: "bg-accent text-accent-foreground",
  Instagram: "bg-warning/10 text-warning",
};

const statusColor: Record<string, string> = {
  Active: "bg-success/10 text-success",
  Expired: "bg-destructive/10 text-destructive",
  Pending: "bg-warning/10 text-warning",
};

export default function CreatorManagement() {
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [tierFilter, setTierFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    return creators.filter((c) => {
      const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase());
      const matchesPlatform = platformFilter === "all" || c.platform === platformFilter;
      const matchesTier = tierFilter === "all" || c.tier === tierFilter;
      const matchesStatus = statusFilter === "all" || c.contractStatus === statusFilter;
      return matchesSearch && matchesPlatform && matchesTier && matchesStatus;
    });
  }, [search, platformFilter, tierFilter, statusFilter]);

  const handleExport = () => {
    exportToCSV(
      "creators",
      ["Name", "Platform", "Followers", "Tier", "Contract Status", "Monthly Revenue"],
      filtered.map((c) => [c.name, c.platform, c.followers, c.tier, c.contractStatus, c.monthlyRevenue])
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">All Creators</CardTitle>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search creators..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={platformFilter} onValueChange={setPlatformFilter}>
            <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Platform" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Platforms</SelectItem>
              <SelectItem value="YouTube">YouTube</SelectItem>
              <SelectItem value="TikTok">TikTok</SelectItem>
              <SelectItem value="Instagram">Instagram</SelectItem>
            </SelectContent>
          </Select>
          <Select value={tierFilter} onValueChange={setTierFilter}>
            <SelectTrigger className="w-full sm:w-[130px]"><SelectValue placeholder="Tier" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tiers</SelectItem>
              <SelectItem value="Nano">Nano</SelectItem>
              <SelectItem value="Micro">Micro</SelectItem>
              <SelectItem value="Macro">Macro</SelectItem>
              <SelectItem value="Mega">Mega</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Expired">Expired</SelectItem>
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
              <TableHead className="text-right">Followers</TableHead>
              <TableHead>Tier</TableHead>
              <TableHead>Contract</TableHead>
              <TableHead className="text-right">Monthly Rev</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">No creators found</TableCell>
              </TableRow>
            ) : (
              filtered.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-primary/10 text-primary text-xs">{c.avatar}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-card-foreground">{c.name}</span>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant="secondary" className={platformColor[c.platform]}>{c.platform}</Badge></TableCell>
                  <TableCell className="text-right text-card-foreground">
                    {c.followers >= 1_000_000 ? `${(c.followers / 1_000_000).toFixed(1)}M` : `${(c.followers / 1_000).toFixed(1)}K`}
                  </TableCell>
                  <TableCell><span className="text-sm text-muted-foreground">{c.tier}</span></TableCell>
                  <TableCell><Badge variant="secondary" className={statusColor[c.contractStatus]}>{c.contractStatus}</Badge></TableCell>
                  <TableCell className="text-right font-medium text-card-foreground">${c.monthlyRevenue.toLocaleString()}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
