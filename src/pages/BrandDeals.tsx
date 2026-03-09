import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { brandDeals } from "@/data/mockData";
import { exportToCSV } from "@/lib/exportCSV";

const stages = ["Prospecting", "Pitched", "Negotiating", "Closed"] as const;

const stageStyle: Record<string, string> = {
  Prospecting: "border-muted-foreground/30",
  Pitched: "border-primary/30",
  Negotiating: "border-warning/30",
  Closed: "border-success/30",
};

const stageBadge: Record<string, string> = {
  Prospecting: "bg-muted text-muted-foreground",
  Pitched: "bg-accent text-accent-foreground",
  Negotiating: "bg-warning/10 text-warning",
  Closed: "bg-success/10 text-success",
};

export default function BrandDeals() {
  const handleExport = () => {
    exportToCSV(
      "brand-deals",
      ["Brand", "Creator", "Value", "Stage", "Date"],
      brandDeals.map((d) => [d.brand, d.creatorName, d.value, d.stage, d.date])
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          Export CSV
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stages.map((stage) => {
          const deals = brandDeals.filter((d) => d.stage === stage);
          const total = deals.reduce((s, d) => s + d.value, 0);
          return (
            <div key={stage} className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">{stage}</h3>
                <span className="text-xs text-muted-foreground">{deals.length} deals</span>
              </div>
              <p className="text-xs text-muted-foreground mb-2">Total: ${total.toLocaleString()}</p>
              {deals.map((deal) => (
                <Card key={deal.id} className={`border-l-4 ${stageStyle[stage]}`}>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm text-card-foreground">{deal.brand}</span>
                      <Badge variant="secondary" className={stageBadge[stage]}>{stage}</Badge>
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
