import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { Clock, Plus, Send } from "lucide-react";

export interface BrandPipelineItem {
  id: string;
  brand_name: string;
  company_name: string;
  category: string;
  brand_type: string;
  suggest_type: string;
  stage: string;
  budget: number;
  commission_min: number;
  commission_max: number;
  gmv_3m: number;
  contact_name: string;
  contact_phone: string;
  top_products: string[];
  notes: string;
  priority: string;
  created_by: string;
  updated_at: string;
  created_at: string;
}

interface Activity {
  id: string;
  activity: string;
  created_at: string;
}

const STAGES = [
  { key: "prospect", label: "Prospect" },
  { key: "contacted", label: "Contacted" },
  { key: "negotiation", label: "In Negotiation" },
  { key: "closed", label: "Deal Closed" },
  { key: "not_interested", label: "Not Interested" },
];

const CATEGORIES = ["Skincare", "Electronics", "Home Appliance", "Home", "Fashion", "Food", "Automotive", "Other"];
const BRAND_TYPES = [
  { key: "multinational", label: "Multinational", className: "bg-blue-500 text-white" },
  { key: "local", label: "Local", className: "bg-emerald-500 text-white" },
  { key: "import", label: "Import", className: "bg-violet-500 text-white" },
];
const SUGGEST_TYPES = [
  { key: "sponsor", label: "Sponsor", className: "bg-amber-500 text-white" },
  { key: "commission", label: "Commission", className: "bg-cyan-500 text-white" },
  { key: "both", label: "Both", className: "bg-pink-500 text-white" },
];
const PRIORITIES = [
  { key: "high", label: "🔴 High" },
  { key: "medium", label: "🟡 Medium" },
  { key: "low", label: "🟢 Low" },
];

export default function BrandPipelineDetailModal({
  brand,
  open,
  onOpenChange,
  onUpdate,
  onDelete,
}: {
  brand: BrandPipelineItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (id: string, updates: Partial<BrandPipelineItem>) => Promise<void>;
  onDelete: (id: string) => void;
}) {
  const { user } = useAuth();
  const [form, setForm] = useState({ ...brand });
  const [activities, setActivities] = useState<Activity[]>([]);
  const [newActivity, setNewActivity] = useState("");
  const [newProduct, setNewProduct] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({ ...brand });
    loadActivities();
  }, [brand.id]);

  const loadActivities = async () => {
    const { data } = await supabase
      .from("brand_pipeline_activities")
      .select("id, activity, created_at")
      .eq("brand_id", brand.id)
      .order("created_at", { ascending: false });
    if (data) setActivities(data);
  };

  const handleSave = async () => {
    setSaving(true);
    const { id, created_at, created_by, ...updates } = form;
    await onUpdate(brand.id, updates);
    setSaving(false);
    onOpenChange(false);
  };

  const handleLogActivity = async () => {
    if (!newActivity.trim() || !user) return;
    const { data, error } = await supabase
      .from("brand_pipeline_activities")
      .insert({ brand_id: brand.id, activity: newActivity.trim(), created_by: user.id })
      .select("id, activity, created_at")
      .single();
    if (error) { toast.error("Failed to log activity"); return; }
    if (data) setActivities((prev) => [data, ...prev]);
    setNewActivity("");
    toast.success("Activity logged");
  };

  const handleAddProduct = () => {
    if (!newProduct.trim()) return;
    setForm((f) => ({ ...f, top_products: [...f.top_products, newProduct.trim()] }));
    setNewProduct("");
  };

  const handleRemoveProduct = (idx: number) => {
    setForm((f) => ({ ...f, top_products: f.top_products.filter((_, i) => i !== idx) }));
  };

  const set = (key: string, val: any) => setForm((f) => ({ ...f, [key]: val }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="sr-only">Brand Details</DialogTitle>
        </DialogHeader>
        <div className="space-y-5">
          {/* Brand & Company */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Brand Name</label>
              <Input value={form.brand_name} onChange={(e) => set("brand_name", e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Company</label>
              <Input value={form.company_name} onChange={(e) => set("company_name", e.target.value)} className="mt-1" />
            </div>
          </div>

          {/* Category, Type, Suggest */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Category</label>
              <Select value={form.category} onValueChange={(v) => set("category", v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Type</label>
              <Select value={form.brand_type} onValueChange={(v) => set("brand_type", v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {BRAND_TYPES.map((t) => <SelectItem key={t.key} value={t.key}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Suggest Type</label>
              <Select value={form.suggest_type} onValueChange={(v) => set("suggest_type", v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SUGGEST_TYPES.map((t) => <SelectItem key={t.key} value={t.key}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Budget, Commission, GMV */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Budget (฿)</label>
              <Input type="number" value={form.budget} onChange={(e) => set("budget", Number(e.target.value))} className="mt-1" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Commission (%)</label>
              <div className="flex gap-1 mt-1">
                <Input type="number" step="0.1" placeholder="Min" value={form.commission_min} onChange={(e) => set("commission_min", Number(e.target.value))} />
                <Input type="number" step="0.1" placeholder="Max" value={form.commission_max} onChange={(e) => set("commission_max", Number(e.target.value))} />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">GMV 3M (฿)</label>
              <Input type="number" value={form.gmv_3m} onChange={(e) => set("gmv_3m", Number(e.target.value))} className="mt-1" />
            </div>
          </div>

          {/* Contact, Priority, Stage */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Contact Name</label>
              <Input value={form.contact_name} onChange={(e) => set("contact_name", e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Contact Phone</label>
              <Input value={form.contact_phone} onChange={(e) => set("contact_phone", e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Priority</label>
              <Select value={form.priority} onValueChange={(v) => set("priority", v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => <SelectItem key={p.key} value={p.key}>{p.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Stage */}
          <div>
            <label className="text-xs font-medium text-muted-foreground">Stage</label>
            <Select value={form.stage} onValueChange={(v) => set("stage", v)}>
              <SelectTrigger className="mt-1 w-48"><SelectValue /></SelectTrigger>
              <SelectContent>
                {STAGES.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Top Products */}
          <div>
            <label className="text-xs font-medium text-muted-foreground">Top Products</label>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {form.top_products.map((p, i) => (
                <span key={i} className="inline-flex items-center gap-1 text-xs bg-muted px-2 py-1 rounded-full">
                  {p}
                  <button onClick={() => handleRemoveProduct(i)} className="text-muted-foreground hover:text-destructive">✕</button>
                </span>
              ))}
            </div>
            <div className="flex gap-2 mt-2">
              <Input placeholder="Add product..." value={newProduct} onChange={(e) => setNewProduct(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAddProduct()} className="h-8 text-sm" />
              <Button variant="outline" size="sm" className="h-8" onClick={handleAddProduct}><Plus className="h-3 w-3" /></Button>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-medium text-muted-foreground">Notes</label>
            <Textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Add notes..." className="mt-1 min-h-[80px] text-sm" />
          </div>

          {/* Activity Log */}
          <div className="border-t border-border pt-4">
            <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-1.5">
              <Clock className="h-4 w-4" /> Activity Log
            </h3>
            <div className="flex gap-2 mb-3">
              <Input placeholder="Log an activity... (e.g. โทรหา 25 มี.ค.)" value={newActivity} onChange={(e) => setNewActivity(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleLogActivity()} className="h-8 text-sm" />
              <Button variant="outline" size="sm" className="h-8 shrink-0" onClick={handleLogActivity}>
                <Send className="h-3 w-3 mr-1" /> Log
              </Button>
            </div>
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {activities.length === 0 && <p className="text-xs text-muted-foreground italic">No activities yet</p>}
              {activities.map((a) => (
                <div key={a.id} className="text-xs flex gap-2 items-baseline">
                  <span className="text-muted-foreground shrink-0">{new Date(a.created_at).toLocaleDateString("th-TH", { day: "numeric", month: "short" })}</span>
                  <span className="text-foreground">{a.activity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10 text-xs" onClick={() => { onDelete(brand.id); onOpenChange(false); }}>
              Delete brand
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="text-xs" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button size="sm" className="text-xs" onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
