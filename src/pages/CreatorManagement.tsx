import { useState, useMemo, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Download } from "lucide-react";
import { useData } from "@/context/DataContext";
import { exportToCSV } from "@/lib/exportCSV";
import { CSVImportDialog } from "@/components/CSVImportDialog";
import { EditDeleteActions, type FieldConfig } from "@/components/EditDeleteActions";
import { AddRecordDialog } from "@/components/AddRecordDialog";
import { InlineEditCell } from "@/components/InlineEditCell";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Creator } from "@/data/mockData";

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

const TEAMS = ["YouTube Long", "YouTube Short", "TikTok", "Facebook", "Shopee Reel"];
const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const creatorFields: FieldConfig[] = [
  { key: "name", label: "Name", type: "text" },
  { key: "platform", label: "Platform", type: "select", options: ["YouTube", "TikTok", "Instagram"] },
  { key: "followers", label: "Followers", type: "number" },
  { key: "tier", label: "Tier", type: "select", options: ["Nano", "Micro", "Macro", "Mega"] },
  { key: "team", label: "Team", type: "select", options: TEAMS },
  { key: "contractStatus", label: "Contract Status", type: "select", options: ["Active", "Expired", "Pending"] },
  { key: "monthlyRevenue", label: "Monthly Revenue", type: "number" },
];

interface AttendanceRow {
  id?: string;
  editor_id: string;
  week_start: string;
  mon: boolean;
  tue: boolean;
  wed: boolean;
  thu: boolean;
  fri: boolean;
  sat: boolean;
  sun: boolean;
}

function getWeekStart(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d.toISOString().split("T")[0];
}

export default function CreatorManagement() {
  const { creators, addCreators, addCreator, updateCreator, deleteCreator } = useData();
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [tierFilter, setTierFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [teamFilter, setTeamFilter] = useState("all");
  const [attendance, setAttendance] = useState<Record<string, AttendanceRow>>({});
  const [weekStart, setWeekStart] = useState(getWeekStart(new Date()));

  // Load attendance for current week
  useEffect(() => {
    if (creators.length === 0) return;
    supabase
      .from("attendance")
      .select("*")
      .eq("week_start", weekStart)
      .then(({ data }) => {
        const map: Record<string, AttendanceRow> = {};
        data?.forEach((row: any) => {
          map[row.editor_id] = row;
        });
        setAttendance(map);
      });
  }, [weekStart, creators]);

  const toggleAttendance = useCallback(async (editorId: string, day: typeof DAYS[number]) => {
    const existing = attendance[editorId];
    const newVal = existing ? !existing[day] : true;
    
    if (existing?.id) {
      const { error } = await supabase
        .from("attendance")
        .update({ [day]: newVal })
        .eq("id", existing.id);
      if (error) { toast.error("Failed to update"); return; }
      setAttendance(prev => ({
        ...prev,
        [editorId]: { ...prev[editorId], [day]: newVal },
      }));
    } else {
      const row = {
        editor_id: editorId,
        week_start: weekStart,
        mon: false, tue: false, wed: false, thu: false, fri: false, sat: false, sun: false,
        [day]: newVal,
      };
      const { data, error } = await supabase.from("attendance").insert(row).select().single();
      if (error) { toast.error("Failed to save"); return; }
      if (data) setAttendance(prev => ({ ...prev, [editorId]: data as AttendanceRow }));
    }
  }, [attendance, weekStart]);

  const filtered = useMemo(() => {
    return creators.filter((c) => {
      const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase());
      const matchesPlatform = platformFilter === "all" || c.platform === platformFilter;
      const matchesTier = tierFilter === "all" || c.tier === tierFilter;
      const matchesStatus = statusFilter === "all" || c.contractStatus === statusFilter;
      const matchesTeam = teamFilter === "all" || c.team === teamFilter;
      return matchesSearch && matchesPlatform && matchesTier && matchesStatus && matchesTeam;
    });
  }, [creators, search, platformFilter, tierFilter, statusFilter, teamFilter]);

  const handleExport = () => {
    exportToCSV("editors", ["Name", "Platform", "Followers", "Tier", "Team", "Contract Status", "Monthly Revenue"], filtered.map((c) => [c.name, c.platform, c.followers, c.tier, c.team, c.contractStatus, c.monthlyRevenue]));
  };

  const handleImport = (rows: string[][]) => {
    const errors: string[] = [];
    const items: Creator[] = [];
    rows.slice(1).forEach((row, idx) => {
      const [name, platform, followers, tier, contractStatus, monthlyRevenue] = row;
      if (!name || !platform) { errors.push(`Row ${idx + 2}: Missing name or platform`); return; }
      const validPlatforms = ["YouTube", "TikTok", "Instagram"];
      if (!validPlatforms.includes(platform)) { errors.push(`Row ${idx + 2}: Invalid platform "${platform}"`); return; }
      items.push({
        id: `imported-${Date.now()}-${idx}`, name,
        platform: platform as Creator["platform"],
        followers: parseInt(followers) || 0,
        tier: ["Nano", "Micro", "Macro", "Mega"].includes(tier) ? (tier as Creator["tier"]) : "Micro",
        contractStatus: ["Active", "Expired", "Pending"].includes(contractStatus) ? (contractStatus as Creator["contractStatus"]) : "Pending",
        monthlyRevenue: parseFloat(monthlyRevenue) || 0,
        avatar: name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase(),
        team: "YouTube Long",
      });
    });
    if (items.length > 0) addCreators(items);
    return { success: items.length, errors };
  };

  const changeWeek = (delta: number) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + delta * 7);
    setWeekStart(d.toISOString().split("T")[0]);
  };

  return (
    <div className="space-y-4">
      <Tabs defaultValue="team" className="w-full">
        <TabsList>
          <TabsTrigger value="team">Editor Team</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
        </TabsList>

        <TabsContent value="team">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <CardTitle className="text-base">Editor Team</CardTitle>
                <div className="flex gap-2">
                  <AddRecordDialog
                    fields={creatorFields}
                    entityName="Editor"
                    onCreate={async (data) => {
                      const avatar = String(data.name).split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();
                      await addCreator({ ...data, avatar, team: data.team || "YouTube Long" } as Omit<Creator, "id">);
                    }}
                  />
                  <CSVImportDialog title="Import Editors" expectedHeaders={["Name", "Platform", "Followers", "Tier", "Contract Status", "Monthly Revenue"]} exampleRow={["Alex Rivera", "YouTube", "1250000", "Macro", "Active", "18500"]} templateName="editors" onImport={handleImport} />
                  <Button variant="outline" size="sm" onClick={handleExport}><Download className="h-4 w-4 mr-2" />Export CSV</Button>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search editors..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
                </div>
                <Select value={teamFilter} onValueChange={setTeamFilter}>
                  <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Team" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Teams</SelectItem>
                    {TEAMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={platformFilter} onValueChange={setPlatformFilter}>
                  <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Platform" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Platforms</SelectItem>
                    <SelectItem value="YouTube">YouTube</SelectItem>
                    <SelectItem value="TikTok">TikTok</SelectItem>
                    <SelectItem value="Instagram">Instagram</SelectItem>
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
                    <TableHead>Editor</TableHead>
                    <TableHead>Team</TableHead>
                    <TableHead>Platform</TableHead>
                    <TableHead className="text-right">Followers</TableHead>
                    <TableHead>Tier</TableHead>
                    <TableHead>Contract</TableHead>
                    <TableHead className="text-right">Monthly Rev</TableHead>
                    <TableHead className="w-[80px]" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">No editors yet — add your first editor above</TableCell></TableRow>
                  ) : (
                    filtered.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8"><AvatarFallback className="bg-primary/10 text-primary text-xs">{c.avatar}</AvatarFallback></Avatar>
                            <InlineEditCell
                              value={c.name}
                              type="text"
                              className="font-medium text-card-foreground"
                              onSave={async (v) => {
                                const name = String(v);
                                const avatar = name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
                                await updateCreator(c.id, { name, avatar });
                              }}
                            />
                          </div>
                        </TableCell>
                        <TableCell>
                          <InlineEditCell value={c.team} type="select" options={TEAMS} className="text-sm text-muted-foreground" onSave={async (v) => await updateCreator(c.id, { team: String(v) })} />
                        </TableCell>
                        <TableCell>
                          <InlineEditCell value={c.platform} type="select" options={["YouTube", "TikTok", "Instagram"]} displayValue={c.platform} onSave={async (v) => await updateCreator(c.id, { platform: String(v) as Creator["platform"] })} />
                        </TableCell>
                        <TableCell className="text-right">
                          <InlineEditCell value={c.followers} type="number" displayValue={c.followers >= 1_000_000 ? `${(c.followers / 1_000_000).toFixed(1)}M` : `${(c.followers / 1_000).toFixed(1)}K`} className="text-card-foreground" onSave={async (v) => await updateCreator(c.id, { followers: Number(v) })} />
                        </TableCell>
                        <TableCell>
                          <InlineEditCell value={c.tier} type="select" options={["Nano", "Micro", "Macro", "Mega"]} className="text-sm text-muted-foreground" onSave={async (v) => await updateCreator(c.id, { tier: String(v) as Creator["tier"] })} />
                        </TableCell>
                        <TableCell>
                          <InlineEditCell value={c.contractStatus} type="select" options={["Active", "Expired", "Pending"]} onSave={async (v) => await updateCreator(c.id, { contractStatus: String(v) as Creator["contractStatus"] })} />
                        </TableCell>
                        <TableCell className="text-right">
                          <InlineEditCell value={c.monthlyRevenue} type="number" displayValue={`$${c.monthlyRevenue.toLocaleString()}`} className="font-medium text-card-foreground" onSave={async (v) => await updateCreator(c.id, { monthlyRevenue: Number(v) })} />
                        </TableCell>
                        <TableCell>
                          <EditDeleteActions item={c} fields={creatorFields} entityName="Editor" onUpdate={updateCreator} onDelete={deleteCreator} />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attendance">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <CardTitle className="text-base">Weekly Attendance</CardTitle>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => changeWeek(-1)}>← Prev</Button>
                  <span className="text-sm font-medium text-muted-foreground">Week of {weekStart}</span>
                  <Button variant="outline" size="sm" onClick={() => changeWeek(1)}>Next →</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Editor</TableHead>
                    <TableHead>Team</TableHead>
                    {DAY_LABELS.map(d => <TableHead key={d} className="text-center w-12">{d}</TableHead>)}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {creators.length === 0 ? (
                    <TableRow><TableCell colSpan={9} className="text-center text-muted-foreground py-8">No editors yet</TableCell></TableRow>
                  ) : (
                    creators.map((c) => {
                      const att = attendance[c.id];
                      return (
                        <TableRow key={c.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6"><AvatarFallback className="bg-primary/10 text-primary text-[10px]">{c.avatar}</AvatarFallback></Avatar>
                              <span className="text-sm font-medium">{c.name}</span>
                            </div>
                          </TableCell>
                          <TableCell><Badge variant="outline" className="text-xs">{c.team}</Badge></TableCell>
                          {DAYS.map(day => (
                            <TableCell key={day} className="text-center">
                              <Checkbox
                                checked={att?.[day] ?? false}
                                onCheckedChange={() => toggleAttendance(c.id, day)}
                              />
                            </TableCell>
                          ))}
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
