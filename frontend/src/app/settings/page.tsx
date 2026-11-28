"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { api, WorkspaceSettings } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

export default function SettingsPage() {
  const { notify } = useToast();
  const [settings, setSettings] = useState<WorkspaceSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.settings
      .get()
      .then(setSettings)
      .catch((err) => notify(err instanceof Error ? err.message : "Failed to load settings", "error"));
  }, [notify]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const updated = await api.settings.update({
        workspace_name: settings.workspace_name,
        from_name: settings.from_name,
        from_email: settings.from_email,
        reply_to_email: settings.reply_to_email || null,
        daily_send_quota: settings.daily_send_quota,
        rate_limit_per_sec: settings.rate_limit_per_sec,
        track_opens: settings.track_opens,
        track_clicks: settings.track_clicks,
      });
      setSettings(updated);
      notify("Workspace settings updated");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to update settings", "error");
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return <div className="py-12 text-center text-sm text-[var(--text-secondary)]">Loading settings...</div>;
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Configure sender identity, rate limits, daily quotas, and tracking preferences.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sender & Quota Configuration</CardTitle>
          <CardDescription>Secrets like RESEND_API_KEY remain strictly on the backend.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1">Workspace Name</label>
              <Input
                value={settings.workspace_name}
                onChange={(e) => setSettings({ ...settings, workspace_name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Default From Name</label>
                <Input
                  value={settings.from_name}
                  onChange={(e) => setSettings({ ...settings, from_name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Default From Email</label>
                <Input
                  type="email"
                  value={settings.from_email}
                  onChange={(e) => setSettings({ ...settings, from_email: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Daily Send Quota</label>
                <Input
                  type="number"
                  min={1}
                  value={settings.daily_send_quota}
                  onChange={(e) => setSettings({ ...settings, daily_send_quota: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Rate Limit (emails / sec)</label>
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={settings.rate_limit_per_sec}
                  onChange={(e) => setSettings({ ...settings, rate_limit_per_sec: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.track_opens}
                  onChange={(e) => setSettings({ ...settings, track_opens: e.target.checked })}
                />
                Track email opens
              </label>
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.track_clicks}
                  onChange={(e) => setSettings({ ...settings, track_clicks: e.target.checked })}
                />
                Track link clicks
              </label>
            </div>

            <div className="pt-2">
              <Button type="submit" disabled={saving}>
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Settings"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
