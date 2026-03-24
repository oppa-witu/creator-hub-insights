import { useState, useEffect, useMemo, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useDroppable } from "@dnd-kit/core";
import { Plus, GripVertical, Search, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import BrandPipelineDetailModal, { type BrandPipelineItem } from "@/components/BrandPipelineDetailModal";

const STAGES = [
  { key: "prospect", label: "🎯 Prospect", bg: "bg-[hsl(var(--muted)/0.4)]", header: "bg-[hsl(var(--muted))]" },
  { key: "contacted", label: "📞 Contacted", bg: "bg-blue-50/60 dark:bg-blue-950/20", header: "bg-blue-100 dark:bg-blue-900/40" },
  { key: "negotiation", label: "🤝 In Negotiation", bg: "bg-amber-50/60 dark:bg-amber-950/20", header: "bg-amber-100 dark:bg-amber-900/40" },
  { key: "closed", label: "✅ Deal Closed", bg: "bg-emerald-50/60 dark:bg-emerald-950/20", header: "bg-emerald-100 dark:bg-emerald-900/40" },
  { key: "not_interested", label: "❌ Not Interested", bg: "bg-red-50/60 dark:bg-red-950/20", header: "bg-red-100 dark:bg-red-900/40" },
];

const BRAND_TYPE_BADGE: Record<string, string> = {
  multinational: "bg-blue-500 text-white",
  local: "bg-emerald-500 text-white",
  import: "bg-violet-500 text-white",
};

const SUGGEST_TYPE_BADGE: Record<string, string> = {
  sponsor: "bg-amber-500 text-white",
  commission: "bg-cyan-500 text-white",
  both: "bg-pink-500 text-white",
};

const PRIORITY_DOT: Record<string, string> = {
  high: "bg-red-500",
  medium: "bg-amber-400",
  low: "bg-emerald-500",
};

function formatGMV(v: number): string {
  if (v >= 1000000) return `฿${(v / 1000000).toFixed(2)}M`;
  if (v >= 1000) return `฿${(v / 1000).toFixed(0)}K`;
  return `฿${v.toLocaleString()}`;
}

function formatBudget(v: number): string {
  return `฿${v.toLocaleString()}`;
}

// --- Sortable Brand Card ---
function SortableBrandCard({ brand, onClick }: { brand: BrandPipelineItem; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: brand.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition || "transform 200ms cubic-bezier(0.2,0,0,1)",
    opacity: isDragging ? 0 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="group rounded-lg bg-card border border-border/60 shadow-sm hover:shadow-md hover:border-border transition-all duration-200 cursor-pointer" onClick={onClick}>
      <div className="p-3 space-y-2">
        <div className="flex items-start gap-2">
          <button {...attributes} {...listeners} className="mt-0.5 cursor-grab active:cursor-grabbing touch-none text-muted-foreground/30 hover:text-muted-foreground/70 transition-colors" onClick={(e) => e.stopPropagation()}>
            <GripVertical className="h-4 w-4" />
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full shrink-0 ${PRIORITY_DOT[brand.priority] || PRIORITY_DOT.medium}`} />
              <p className="text-sm font-semibold text-card-foreground truncate">{brand.brand_name}</p>
            </div>
            <p className="text-[11px] text-muted-foreground truncate">{brand.company_name}</p>
          </div>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-1 pl-6">
          <span className="text-[9px] font-medium px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">{brand.category}</span>
          <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded-full ${BRAND_TYPE_BADGE[brand.brand_type] || ""}`}>
            {brand.brand_type}
          </span>
          <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded-full ${SUGGEST_TYPE_BADGE[brand.suggest_type] || ""}`}>
            {brand.suggest_type}
          </span>
        </div>

        {/* Financials */}
        <div className="pl-6 grid grid-cols-2 gap-x-2 gap-y-0.5">
          <div>
            <span className="text-[10px] text-muted-foreground">Budget</span>
            <p className="text-xs font-semibold text-card-foreground">{formatBudget(brand.budget)}</p>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground">GMV 3M</span>
            <p className="text-xs font-semibold text-card-foreground">{formatGMV(brand.gmv_3m)}</p>
          </div>
          {(brand.commission_min > 0 || brand.commission_max > 0) && (
            <div className="col-span-2">
              <span className="text-[10px] text-muted-foreground">Commission</span>
              <p className="text-xs font-medium text-card-foreground">{brand.commission_min}% – {brand.commission_max}%</p>
            </div>
          )}
        </div>

        {/* Contact */}
        {brand.contact_name && (
          <div className="pl-6 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Phone className="h-3 w-3" />
            <span className="truncate">{brand.contact_name}{brand.contact_phone ? ` · ${brand.contact_phone}` : ""}</span>
          </div>
        )}

        {/* Updated */}
        <div className="pl-6">
          <span className="text-[10px] text-muted-foreground">
            Updated {new Date(brand.updated_at).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "2-digit" })}
          </span>
        </div>
      </div>
    </div>
  );
}

// --- Drag Overlay ---
function BrandCardOverlay({ brand }: { brand: BrandPipelineItem }) {
  return (
    <div className="rounded-lg bg-card border border-primary/30 shadow-xl w-64 rotate-[3deg] scale-105 p-3">
      <div className="flex items-center gap-1.5">
        <span className={`h-2 w-2 rounded-full ${PRIORITY_DOT[brand.priority] || PRIORITY_DOT.medium}`} />
        <p className="text-sm font-semibold text-card-foreground truncate">{brand.brand_name}</p>
      </div>
      <p className="text-[11px] text-muted-foreground">{brand.company_name}</p>
      <p className="text-xs font-semibold mt-1">{formatBudget(brand.budget)}</p>
    </div>
  );
}

// --- Droppable Column ---
function DroppableColumn({
  stage,
  brands,
  onCardClick,
  onAddClick,
}: {
  stage: (typeof STAGES)[number];
  brands: BrandPipelineItem[];
  onCardClick: (b: BrandPipelineItem) => void;
  onAddClick: (stageKey: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.key });

  return (
    <div className={`flex flex-col rounded-xl ${stage.bg} min-w-[280px] w-[280px] shrink-0 max-h-[calc(100vh-12rem)] transition-all duration-200 ${isOver ? "ring-2 ring-primary/40 shadow-lg" : ""}`}>
      <div className={`flex items-center justify-between px-3 py-2.5 rounded-t-xl ${stage.header}`}>
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-card-foreground">{stage.label}</h3>
          <span className="text-xs font-medium text-muted-foreground bg-card/60 rounded-full px-2 py-0.5">{brands.length}</span>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-card/60 rounded-lg" onClick={() => onAddClick(stage.key)}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <SortableContext items={brands.map((b) => b.id)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="flex-1 overflow-y-auto px-2 py-2 space-y-2 min-h-[80px]">
          {brands.map((b) => (
            <SortableBrandCard key={b.id} brand={b} onClick={() => onCardClick(b)} />
          ))}
          {brands.length === 0 && (
            <button onClick={() => onAddClick(stage.key)} className="w-full text-xs text-muted-foreground/60 hover:text-muted-foreground hover:bg-card/50 rounded-lg py-8 transition-colors">
              + Add a brand
            </button>
          )}
        </div>
      </SortableContext>

      {brands.length > 0 && (
        <button onClick={() => onAddClick(stage.key)} className="flex items-center gap-1.5 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-card/50 rounded-b-xl transition-colors">
          <Plus className="h-4 w-4" /><span>Add a brand</span>
        </button>
      )}
    </div>
  );
}

// --- Add Brand Dialog ---
function AddBrandInline({
  stage,
  open,
  onClose,
  onAdd,
}: {
  stage: string;
  open: boolean;
  onClose: () => void;
  onAdd: (brand: Partial<BrandPipelineItem>) => void;
}) {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [category, setCategory] = useState("Other");
  const [brandType, setBrandType] = useState("local");
  const [suggestType, setSuggestType] = useState("sponsor");
  const [budget, setBudget] = useState(0);

  if (!open) return null;

  const handleAdd = () => {
    if (!name.trim()) return;
    onAdd({
      brand_name: name.trim(),
      company_name: company.trim(),
      category,
      brand_type: brandType,
      suggest_type: suggestType,
      budget,
      stage,
    });
    setName(""); setCompany(""); setBudget(0);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="bg-card rounded-xl border shadow-xl p-5 w-full max-w-md space-y-3 animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-sm font-bold text-foreground">Add Brand to {STAGES.find((s) => s.key === stage)?.label}</h3>
        <Input placeholder="Brand name *" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        <Input placeholder="Company name" value={company} onChange={(e) => setCompany(e.target.value)} />
        <div className="grid grid-cols-3 gap-2">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {["Skincare", "Electronics", "Home Appliance", "Home", "Fashion", "Food", "Automotive", "Other"].map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={brandType} onValueChange={setBrandType}>
            <SelectTrigger className="text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="multinational">Multinational</SelectItem>
              <SelectItem value="local">Local</SelectItem>
              <SelectItem value="import">Import</SelectItem>
            </SelectContent>
          </Select>
          <Select value={suggestType} onValueChange={setSuggestType}>
            <SelectTrigger className="text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="sponsor">Sponsor</SelectItem>
              <SelectItem value="commission">Commission</SelectItem>
              <SelectItem value="both">Both</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Input type="number" placeholder="Budget (฿)" value={budget || ""} onChange={(e) => setBudget(Number(e.target.value))} />
        <div className="flex gap-2 justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={handleAdd}>Add Brand</Button>
        </div>
      </div>
    </div>
  );
}

// --- Main Page ---
export default function BrandPipeline() {
  const { user } = useAuth();
  const [brands, setBrands] = useState<BrandPipelineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [activeItem, setActiveItem] = useState<BrandPipelineItem | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<BrandPipelineItem | null>(null);
  const [addStage, setAddStage] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [filterSuggest, setFilterSuggest] = useState("all");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  );

  useEffect(() => {
    if (!user) return;
    async function load() {
      setLoading(true);
      const [roleRes, brandsRes] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", user!.id).eq("role", "superadmin"),
        supabase.from("brand_pipeline").select("*").order("created_at", { ascending: true }),
      ]);
      const isAdmin = (roleRes.data?.length ?? 0) > 0;
      setIsSuperAdmin(isAdmin);
      if (brandsRes.data) setBrands(brandsRes.data as BrandPipelineItem[]);
      setLoading(false);
    }
    load();
  }, [user]);

  const filteredBrands = useMemo(() => {
    return brands.filter((b) => {
      if (search && !b.brand_name.toLowerCase().includes(search.toLowerCase()) && !b.company_name.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterCategory !== "all" && b.category !== filterCategory) return false;
      if (filterType !== "all" && b.brand_type !== filterType) return false;
      if (filterPriority !== "all" && b.priority !== filterPriority) return false;
      if (filterSuggest !== "all" && b.suggest_type !== filterSuggest) return false;
      return true;
    });
  }, [brands, search, filterCategory, filterType, filterPriority, filterSuggest]);

  const categories = useMemo(() => [...new Set(brands.map((b) => b.category))], [brands]);

  const handleAdd = useCallback(async (partial: Partial<BrandPipelineItem>) => {
    if (!user) return;
    const { data, error } = await supabase
      .from("brand_pipeline")
      .insert({ ...partial, created_by: user.id } as any)
      .select()
      .single();
    if (error) { toast.error("Failed to add brand"); return; }
    if (data) setBrands((prev) => [...prev, data as BrandPipelineItem]);
    toast.success("Brand added");
  }, [user]);

  const handleUpdate = useCallback(async (id: string, updates: Partial<BrandPipelineItem>) => {
    const { error } = await supabase.from("brand_pipeline").update({ ...updates, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) { toast.error("Failed to update"); return; }
    setBrands((prev) => prev.map((b) => (b.id === id ? { ...b, ...updates, updated_at: new Date().toISOString() } : b)));
    toast.success("Brand updated");
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    const { error } = await supabase.from("brand_pipeline").delete().eq("id", id);
    if (error) { toast.error("Failed to delete"); return; }
    setBrands((prev) => prev.filter((b) => b.id !== id));
    toast.success("Brand deleted");
  }, []);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveItem(brands.find((b) => b.id === event.active.id) || null);
  };

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    setActiveItem(null);
    const { active, over } = event;
    if (!over) return;
    const brandId = active.id as string;
    const stageKeys = STAGES.map((s) => s.key);
    let targetStage: string | null = null;
    if (stageKeys.includes(over.id as any)) {
      targetStage = over.id as string;
    } else {
      const overBrand = brands.find((b) => b.id === over.id);
      if (overBrand) targetStage = overBrand.stage;
    }
    if (!targetStage) return;
    const brand = brands.find((b) => b.id === brandId);
    if (!brand || brand.stage === targetStage) return;

    setBrands((prev) => prev.map((b) => (b.id === brandId ? { ...b, stage: targetStage! } : b)));
    const { error } = await supabase.from("brand_pipeline").update({ stage: targetStage, updated_at: new Date().toISOString() }).eq("id", brandId);
    if (error) {
      toast.error("Failed to move brand");
      setBrands((prev) => prev.map((b) => (b.id === brandId ? { ...b, stage: brand.stage } : b)));
    }
  }, [brands]);

  if (!isSuperAdmin && !loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <p className="text-4xl mb-2">🔒</p>
        <h2 className="text-lg font-semibold text-foreground">Access Denied</h2>
        <p className="text-sm">You don't have permission to view this page.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <span className="text-sm">Loading pipeline...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 h-full">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-foreground">Brand Pipeline</h1>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search brand..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9 w-52 text-sm" />
        </div>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="h-9 w-36 text-xs"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="h-9 w-36 text-xs"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="multinational">Multinational</SelectItem>
            <SelectItem value="local">Local</SelectItem>
            <SelectItem value="import">Import</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterPriority} onValueChange={setFilterPriority}>
          <SelectTrigger className="h-9 w-32 text-xs"><SelectValue placeholder="Priority" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priority</SelectItem>
            <SelectItem value="high">🔴 High</SelectItem>
            <SelectItem value="medium">🟡 Medium</SelectItem>
            <SelectItem value="low">🟢 Low</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterSuggest} onValueChange={setFilterSuggest}>
          <SelectTrigger className="h-9 w-32 text-xs"><SelectValue placeholder="Suggest" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Suggest</SelectItem>
            <SelectItem value="sponsor">Sponsor</SelectItem>
            <SelectItem value="commission">Commission</SelectItem>
            <SelectItem value="both">Both</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Kanban */}
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex gap-3 overflow-x-auto pb-4 -mx-2 px-2">
          {STAGES.map((stage) => (
            <DroppableColumn
              key={stage.key}
              stage={stage}
              brands={filteredBrands.filter((b) => b.stage === stage.key)}
              onCardClick={setSelectedBrand}
              onAddClick={(s) => setAddStage(s)}
            />
          ))}
        </div>

        <DragOverlay dropAnimation={{ duration: 200, easing: "cubic-bezier(0.2,0,0,1)" }}>
          {activeItem && <BrandCardOverlay brand={activeItem} />}
        </DragOverlay>
      </DndContext>

      {selectedBrand && (
        <BrandPipelineDetailModal
          brand={selectedBrand}
          open={!!selectedBrand}
          onOpenChange={(open) => { if (!open) setSelectedBrand(null); }}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      )}

      <AddBrandInline
        stage={addStage || "prospect"}
        open={!!addStage}
        onClose={() => setAddStage(null)}
        onAdd={handleAdd}
      />
    </div>
  );
}
