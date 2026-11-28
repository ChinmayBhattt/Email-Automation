"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FileText, Plus, Trash2 } from "lucide-react";
import { api, EmailTemplate } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { ModalDialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";

export default function TemplatesPage() {
  const { notify } = useToast();
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("Hello {{name}}, welcome to {{company}}");
  const [category, setCategory] = useState("onboarding");
  const [htmlBody, setHtmlBody] = useState("<h1>Welcome {{name}}!</h1><p>Thanks for joining {{company}}.</p>");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setTemplates(await api.templates.list());
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load templates", "error");
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.templates.create({ name, subject, category, html_body: htmlBody });
      notify("Template saved");
      setOpen(false);
      setName("");
      load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save template", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.templates.delete(id);
      notify("Template deleted");
      load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to delete template", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Email Templates</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Reusable HTML templates with automatic dynamic variable detection.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> New Template
        </Button>
      </div>

      {templates.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-[var(--text-secondary)]">
            No email templates yet. Create your first reusable template.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((t) => (
            <Card key={t.id}>
              <CardHeader className="flex flex-row items-start justify-between">
                <div className="min-w-0">
                  <CardTitle className="flex items-center gap-2 truncate">
                    <FileText className="h-4 w-4 text-indigo-500 shrink-0" />
                    <span className="truncate">{t.name}</span>
                  </CardTitle>
                  <CardDescription className="truncate mt-1">{t.subject}</CardDescription>
                </div>
                <Button size="sm" variant="ghost" onClick={() => handleDelete(t.id)} aria-label="Delete template">
                  <Trash2 className="h-4 w-4 text-rose-500" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-1">
                  <Badge tone="info">{t.category}</Badge>
                  {t.variables.map((v) => (
                    <Badge key={v}>{`{{${v}}}`}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Create Email Template" maxWidthClass="max-w-xl">
        <form onSubmit={handleCreate} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Template Name</label>
              <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Welcome Email" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Category</label>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Subject</label>
            <Input required value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">HTML Body</label>
            <Textarea
              required
              rows={7}
              className="font-mono text-xs"
              value={htmlBody}
              onChange={(e) => setHtmlBody(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Template"}
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
