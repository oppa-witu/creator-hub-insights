import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Download, Search, X } from "lucide-react";
import { format } from "date-fns";
import { useData } from "@/context/DataContext";
import { exportToCSV } from "@/lib/exportCSV";
import { CSVImportDialog } from "@/components/CSVImportDialog";
import { EditDeleteActions, type FieldConfig } from "@/components/EditDeleteActions";
import { AddRecordDialog } from "@/components/AddRecordDialog";
import type { BrandDeal } from "@/data/mockData";

const stages = ["Lead", "Contacted", "Negotiation", "Closed Deal", "Completed"] as const;

const stageStyle: Record<string, string> = {
  Lead: "border-muted-foreground/30",
  Contacted: "border-primary/30",
  Negotiation: "border-warning/30",
  "Closed Deal": "border-success/30",
  Completed: "border-chart-2/30",
};
const stageBadge: Record<string, string> = {
  Lead: "bg-muted text-muted-foreground",
  Contacted: "bg-accent text-accent-foreground",
  Negotiation: "bg-warning/10 text-warning",
  "Closed Deal": "bg-success/10 text-success",
  Completed: "bg-primary/10 text-primary",
};

const dealFields: FieldConfig[] = [
  { key: "brand", label: "Brand", type: "text" },
  { key: "creatorName", label: "Creator", type: "text" },
  { key: "value", label: "Value ($)", type: "number" },
  { key: "stage", label: "Stage", type: "select", options: ["Lead", "Contacted", "Negotiation", "Closed Deal", "Completed"] },
  { key: "date", label: "Date", type: "text" },
];

export default function BrandDeals() {
  const { brandDeals, addBrandDeals, addBrandDeal, updateBrandDeal, deleteBrandDeal } = useData();
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [creatorFilter, setCreatorFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();

  const uniqueCreators = useMemo(() => [...new Set(brandDeals.map((d) => d.creatorName))].sort(), [brandDeals]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return brandDeals.filter((d) => {
      if (q && !d.brand.toLowerCase().includes(q) && !d.creatorName.toLowerCase().includes(q)) return false;
      if (stageFilter !== "all" && d.stage !== stageFilter) return false;
      if (creatorFilter !== "all" && d.creatorName !== creatorFilter) return false;
      if (dateFrom && new Date(d.date) < dateFrom) return false;
      if (dateTo && new Date(d.date) > dateTo) return false;
      return true;
    });
  }, [brandDeals, search, stageFilter, creatorFilter, dateFrom, dateTo]);

  const handleExport = () => {
    exportToCSV("brand-deals", ["Brand", "Creator", "Value", "Stage", "Date"], filtered.map((d) => [d.brand, d.creatorName, d.value, d.stage, d.date]));
  };

  const handleImport = (rows: string[][]) => {
    const errors: string[] = [];
    const items: BrandDeal[] = [];
    rows.slice(1).forEach((row, idx) => {
      const [brand, creatorName, value, stage, date] = row;
      if (!brand || !creatorName) { errors.push(`Row ${idx + 2}: Missing brand or creator`); return; }
      const validStages = ["Lead", "Contacted", "Negotiation", "Closed Deal", "Completed"];
      const parsedStage = validStages.includes(stage) ? (stage as BrandDeal["stage"]) : "Lead";
      items.push({ id: `imported-${Date.now()}-${idx}`, brand, creatorName, value: parseFloat(value) || 0, stage: parsedStage, date: date || new Date().toISOString().split("T")[0] });
    });
    if (items.length > 0) addBrandDeals(items);
    return { success: items.length, errors };
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search brand or creator…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={stageFilter} onValueChange={setStageFilter}>
          <SelectTrigger className="w-[160px]"><SelectValue placeholder="Stage" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Stages</SelectItem>
            {stages.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={creatorFilter} onValueChange={setCreatorFilter}>
          <SelectTrigger className="w-[180px]"><SelectValue placeholder="Creator" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Creators</SelectItem>
            {uniqueCreators.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="w-[150px] justify-start text-left font-normal">
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateFrom ? format(dateFrom, "MMM d, yyyy") : "From date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} initialFocus />
          </PopoverContent>
        </Popover>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="w-[150px] justify-start text-left font-normal">
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateTo ? format(dateTo, "MMM d, yyyy") : "To date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={dateTo} onSelect={setDateTo} initialFocus />
          </PopoverContent>
        </Popover>
        {(dateFrom || dateTo) && (
          <Button variant="ghost" size="sm" onClick={() => { setDateFrom(undefined); setDateTo(undefined); }}>
            <X className="h-4 w-4" />
          </Button>
        )}
        <AddRecordDialog
          fields={dealFields}
          entityName="Brand Deal"
          onCreate={async (data) => {
            await addBrandDeal(data as Omit<BrandDeal, "id">);
          }}
          defaultValues={{ date: new Date().toISOString().split("T")[0], stage: "Prospecting" }}
        />
        <CSVImportDialog title="Import Brand Deals" expectedHeaders={["Brand", "Creator", "Value", "Stage", "Date"]} exampleRow={["Nike", "Alex Rivera", "25000", "Closed", "2026-02-15"]} templateName="brand-deals" onImport={handleImport} />
        <Button variant="outline" size="sm" onClick={handleExport}><Download className="h-4 w-4 mr-2" />Export CSV</Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stages.map((stage) => {
          if (stageFilter !== "all" && stageFilter !== stage) return null;
          const deals = filtered.filter((d) => d.stage === stage);
          const total = deals.reduce((s, d) => s + d.value, 0);
          return (
            <div key={stage} className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">{stage}</h3>
                <span className="text-xs text-muted-foreground">{deals.length} deals</span>
              </div>
              <p className="text-xs text-muted-foreground mb-2">Total: ${total.toLocaleString()}</p>
              {deals.length === 0 && <p className="text-xs text-muted-foreground italic">No deals found</p>}
              {deals.map((deal) => (
                <Card key={deal.id} className={`border-l-4 ${stageStyle[stage]}`}>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm text-card-foreground">{deal.brand}</span>
                      <div className="flex items-center gap-1">
                        <Badge variant="secondary" className={stageBadge[stage]}>{stage}</Badge>
                        <EditDeleteActions item={deal} fields={dealFields} entityName="Brand Deal" onUpdate={updateBrandDeal} onDelete={deleteBrandDeal} />
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">{deal.creatorName}</p>
                    <p className="text-lg font-bold text-card-foreground">${deal.value.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">{deal.date}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
