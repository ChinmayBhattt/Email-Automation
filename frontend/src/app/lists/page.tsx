"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FolderPlus, Trash2, Users } from "lucide-react";
import { api, ContactList } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { ModalDialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";

export default function ContactListsPage() {
  const { notify } = useToast();
  const [lists, setLists] = useState<ContactList[]>([]);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setLists(await api.lists.list());
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load lists", "error");
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.lists.create({ name, description: description || undefined });
      notify("Contact list created");
      setOpen(false);
      setName("");
      setDescription("");
      load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to create list", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.lists.delete(id);
      notify("List deleted");
      load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to delete list", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Contact Lists</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Segment your audience into targeted lists for campaigns.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <FolderPlus className="h-4 w-4" /> New List
        </Button>
      </div>

      {lists.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-[var(--text-secondary)]">
            No contact lists yet. Create a list to organize subscribers.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {lists.map((l) => (
            <Card key={l.id}>
              <CardHeader className="flex flex-row items-start justify-between">
                <div>
                  <CardTitle>{l.name}</CardTitle>
                  <CardDescription>{l.description || "No description"}</CardDescription>
                </div>
                <Button size="sm" variant="ghost" onClick={() => handleDelete(l.id)} aria-label="Delete list">
                  <Trash2 className="h-4 w-4 text-rose-500" />
                </Button>
              </CardHeader>
              <CardContent className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                  <Users className="h-4 w-4 text-indigo-500" /> {l.member_count} contacts
                </span>
                <span>Created {formatDate(l.created_at)}</span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Create Contact List">
        <form onSubmit={handleCreate} className="space-y-3">
          <div>
            <label className="block text-xs font-medium mb-1">List Name</label>
            <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Newsletter VIPs" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Description</label>
            <Textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Subscribers who opted in for product updates"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Creating..." : "Create List"}
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
