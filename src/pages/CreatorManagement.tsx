import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { creators } from "@/data/mockData";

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
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">All Creators</CardTitle>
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
            {creators.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary/10 text-primary text-xs">{c.avatar}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium text-card-foreground">{c.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className={platformColor[c.platform]}>{c.platform}</Badge>
                </TableCell>
                <TableCell className="text-right text-card-foreground">
                  {c.followers >= 1_000_000
                    ? `${(c.followers / 1_000_000).toFixed(1)}M`
                    : `${(c.followers / 1_000).toFixed(1)}K`}
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">{c.tier}</span>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className={statusColor[c.contractStatus]}>{c.contractStatus}</Badge>
                </TableCell>
                <TableCell className="text-right font-medium text-card-foreground">
                  ${c.monthlyRevenue.toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
