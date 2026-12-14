"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Users } from "lucide-react";
import { toast } from "sonner";
import { InternalShell } from "@/components/internal-shell";
import { EmptyState, ErrorState } from "@/components/state-blocks";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton, StatusBadge } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  api,
  getRoleLabel,
  type ManagedUser,
  type UserRole,
} from "@/lib/api";

const ALL_ROLES: UserRole[] = [
  "tourist",
  "destination_manager",
  "tourism_officer",
  "tourism_head",
  "system_admin",
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("tourism_officer");
  const [creating, setCreating] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.admin.listUsers(1, 100);
      setUsers(res.items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat daftar pengguna."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const filtered = useMemo(() => {
    if (roleFilter === "all") return users;
    return users.filter((u) => u.role === roleFilter);
  }, [users, roleFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 12) {
      toast.error("Kata sandi minimal 12 karakter.");
      return;
    }
    setCreating(true);
    try {
      await api.admin.createUser({ fullName, email, password, role });
      toast.success("Pengguna baru berhasil ditambahkan.");
      setCreateOpen(false);
      setFullName("");
      setEmail("");
      setPassword("");
      await loadUsers();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menambahkan pengguna."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    try {
      await api.admin.updateUser(userId, { role: newRole });
      toast.success("Peran pengguna diperbarui.");
      await loadUsers();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal mengubah peran pengguna."
      );
    }
  };

  const handleStatusToggle = async (u: ManagedUser) => {
    const nextStatus = u.status === "active" ? "disabled" : "active";
    try {
      await api.admin.updateUser(u.id, { status: nextStatus });
      toast.success(
        nextStatus === "active"
          ? "Akun diaktifkan kembali."
          : "Akun dinonaktifkan."
      );
      await loadUsers();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal mengubah status akun."
      );
    }
  };

  return (
    <InternalShell allowedRoles={["system_admin"]} breadcrumb="Manajemen Pengguna">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-medium text-[#1C1917]">
              Manajemen Pengguna
            </h1>
            <p className="text-sm text-[#6B655E]">
              Kelola akun internal Dinas, Pengelola Destinasi, dan Wisatawan.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-48">
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Peran</SelectItem>
                  {ALL_ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {getRoleLabel(r)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" strokeWidth={1.75} />
              Tambah Pengguna
            </Button>
          </div>
        </div>

        {loading ? (
          <Skeleton className="h-80 w-full rounded-xl" />
        ) : error ? (
          <ErrorState message={error} onRetry={loadUsers} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Tidak ada pengguna"
            description="Tidak ada akun yang cocok dengan filter peran saat ini."
          />
        ) : (
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Nama &amp; Email</TableHead>
                  <TableHead>Peran</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <p className="font-medium text-foreground">{u.fullName}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                      <p className="font-mono text-[10px] text-[#9C948B]">
                        {u.id}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={u.role}
                        onValueChange={(val) =>
                          handleRoleChange(u.id, val as UserRole)
                        }
                      >
                        <SelectTrigger className="h-8 w-44 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ALL_ROLES.map((r) => (
                            <SelectItem key={r} value={r}>
                              {getRoleLabel(r)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        dotColor={
                          u.status === "active" ? "#15803D" : "#B91C1C"
                        }
                      >
                        {u.status === "active" ? "Aktif" : "Nonaktif"}
                      </StatusBadge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleStatusToggle(u)}
                      >
                        {u.status === "active" ? "Nonaktifkan" : "Aktifkan"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Pengguna Baru</DialogTitle>
            <DialogDescription>
              Buat akun baru dengan peran yang ditentukan.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Nama Lengkap *</label>
              <Input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Email *</label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">
                Kata Sandi * (min. 12 karakter)
              </label>
              <Input
                type="password"
                required
                minLength={12}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Peran *</label>
              <Select
                value={role}
                onValueChange={(v) => setRole(v as UserRole)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {getRoleLabel(r)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={creating}>
                {creating ? "Menyimpan..." : "Simpan Pengguna"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </InternalShell>
  );
}
