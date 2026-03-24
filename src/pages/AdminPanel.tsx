import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Shield, ShieldCheck, Users, Activity, ListChecks, Handshake, Bug } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { Navigate } from "react-router-dom";

interface UserProfile {
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  role?: string;
}

interface AuditEntry {
  id: string;
  user_id: string;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  details: Record<string, any>;
  created_at: string;
}

function getInitials(name: string | null) {
  if (!name) return "?";
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

export default function AdminPanel() {
  const { user } = useAuth();
  const [isSuperAdmin, setIsSuperAdmin] = useState<boolean | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const [search, setSearch] = useState("");
  const [auditSearch, setAuditSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showDebug, setShowDebug] = useState(false);
  const [stats, setStats] = useState({ tasks: 0, deals: 0 });

  useEffect(() => {
    if (!user) return;
    async function load() {
      setLoading(true);
      const [roleRes, profilesRes, auditRes, taskCount, dealCount] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", user!.id).eq("role", "superadmin"),
        supabase.rpc("get_all_profiles"),
        supabase.from("audit_log").select("*").order("created_at", { ascending: false }).limit(200),
        supabase.from("tasks").select("id", { count: "exact", head: true }),
        supabase.from("brand_deals").select("id", { count: "exact", head: true }),
      ]);

      const isAdmin = (roleRes.data?.length ?? 0) > 0;
      setIsSuperAdmin(isAdmin);
      setStats({ tasks: taskCount.count ?? 0, deals: dealCount.count ?? 0 });

      if (isAdmin && profilesRes.data) {
        const profiles = profilesRes.data as UserProfile[];
        const rolesRes = await supabase.from("user_roles").select("user_id, role");
        const roleMap: Record<string, string> = {};
        rolesRes.data?.forEach((r: any) => { roleMap[r.user_id] = r.role; });
        setUsers(profiles.map(p => ({ ...p, role: roleMap[p.user_id] || "user" })));
      }

      if (isAdmin && auditRes.data) {
        setAuditLog(auditRes.data as AuditEntry[]);
      }
      setLoading(false);
    }
    load();
  }, [user]);

  const handleRoleChange = async (userId: string, newRole: string) => {
    if (newRole === "superadmin" || newRole === "admin") {
      const { error } = await supabase.from("user_roles").upsert(
        { user_id: userId, role: newRole as any },
        { onConflict: "user_id,role" }
      );
      if (error) { toast.error("Failed to assign role"); return; }
    } else {
      // Remove all roles (becomes regular user)
      await supabase.from("user_roles").delete().eq("user_id", userId);
    }
    setUsers(prev => prev.map(u => u.user_id === userId ? { ...u, role: newRole } : u));
    toast.success("Role updated");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isSuperAdmin) return <Navigate to="/" replace />;

  const filteredUsers = users.filter(u =>
    (u.display_name || "").toLowerCase().includes(search.toLowerCase())
  );

  const filteredAudit = auditLog.filter(a =>
    a.action.toLowerCase().includes(auditSearch.toLowerCase()) ||
    (a.entity_type || "").toLowerCase().includes(auditSearch.toLowerCase())
  );

  const profileMap: Record<string, UserProfile> = {};
  users.forEach(u => { profileMap[u.user_id] = u; });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Shield className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold text-foreground">Admin Panel</h1>
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowDebug(!showDebug)}>
          <Bug className="h-4 w-4 mr-2" />
          Debug
        </Button>
      </div>

      {/* Debug Panel */}
      {showDebug && (
        <Card className="border-dashed border-warning">
          <CardContent className="p-4 space-y-1 text-xs font-mono">
            <p>Current User: {user?.email}</p>
            <p>User ID: {user?.id}</p>
            <p>Role: superadmin</p>
            <p>Total Users: {users.length}</p>
            <p>Total Tasks: {stats.tasks}</p>
            <p>Total Deals: {stats.deals}</p>
            <p>Audit Events: {auditLog.length}</p>
          </CardContent>
        </Card>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-card-foreground">{users.length}</p>
              <p className="text-xs text-muted-foreground">Total Users</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold text-card-foreground">{users.filter(u => u.role === "superadmin").length}</p>
              <p className="text-xs text-muted-foreground">Super Admins</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <ListChecks className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-card-foreground">{stats.tasks}</p>
              <p className="text-xs text-muted-foreground">Total Tasks</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center">
              <Handshake className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold text-card-foreground">{stats.deals}</p>
              <p className="text-xs text-muted-foreground">Total Deals</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="audit">Audit Log</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <CardTitle className="text-base">All Users</CardTitle>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center text-muted-foreground py-8">No users found</TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map(u => (
                      <TableRow key={u.user_id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="bg-primary/10 text-primary text-xs">{getInitials(u.display_name)}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium text-card-foreground">{u.display_name || "Unknown"}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={u.role === "superadmin" ? "default" : u.role === "admin" ? "secondary" : "outline"}>
                            {u.role === "superadmin" ? "Super Admin" : u.role === "admin" ? "Admin" : "User"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Select
                            value={u.role || "user"}
                            onValueChange={v => handleRoleChange(u.user_id, v)}
                            disabled={u.user_id === user?.id}
                          >
                            <SelectTrigger className="w-[140px] h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="user">User</SelectItem>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="superadmin">Super Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <CardTitle className="text-base">Activity Log</CardTitle>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search actions..." value={auditSearch} onChange={e => setAuditSearch(e.target.value)} className="pl-9" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Entity</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAudit.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-8">No audit events yet</TableCell>
                    </TableRow>
                  ) : (
                    filteredAudit.map(a => {
                      const profile = profileMap[a.user_id];
                      return (
                        <TableRow key={a.id}>
                          <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                            {new Date(a.created_at).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6">
                                <AvatarFallback className="bg-primary/10 text-primary text-[10px]">
                                  {getInitials(profile?.display_name || null)}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-sm">{profile?.display_name || "Unknown"}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">{a.action}</Badge>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {a.entity_type && `${a.entity_type}${a.entity_id ? ` #${a.entity_id.slice(0, 8)}` : ""}`}
                          </TableCell>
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
