"use client";

import React, { useEffect, useState } from "react";
import { Activity, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export default function LogsPage() {
  const [tab, setTab] = useState<"events" | "audit">("events");
  const [events, setEvents] = useState<Array<Record<string, unknown>>>([]);
  const [audit, setAudit] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    Promise.all([api.logs.events(), api.logs.audit()])
      .then(([ev, au]) => {
        setEvents(ev);
        setAudit(au);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Activity Logs</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Inspect Resend webhook delivery events and system security audit logs.
        </p>
      </div>

      <div className="flex gap-2">
        <Button variant={tab === "events" ? "primary" : "outline"} size="sm" onClick={() => setTab("events")}>
          <Activity className="h-4 w-4" /> Email Webhook Events ({events.length})
        </Button>
        <Button variant={tab === "audit" ? "primary" : "outline"} size="sm" onClick={() => setTab("audit")}>
          <ShieldCheck className="h-4 w-4" /> Audit Logs ({audit.length})
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{tab === "events" ? "Email Delivery Events" : "Security & Action Audit Trail"}</CardTitle>
          <CardDescription>
            {tab === "events"
              ? "Processed idempotently from Resend webhook notifications"
              : "Every state-changing user action is recorded"}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div tabIndex={0} role="region" aria-label="Logs table" className="table-wrapper responsive-stack">
            <table className="text-sm">
              <thead className="bg-[var(--bg-muted)] text-xs uppercase text-[var(--text-secondary)]">
                {tab === "events" ? (
                  <tr>
                    <th className="px-4 py-2.5 text-left">Event</th>
                    <th className="px-4 py-2.5 text-left">Recipient</th>
                    <th className="px-4 py-2.5 text-left">Resend Email ID</th>
                    <th className="px-4 py-2.5 text-left">Timestamp</th>
                  </tr>
                ) : (
                  <tr>
                    <th className="px-4 py-2.5 text-left">Action</th>
                    <th className="px-4 py-2.5 text-left">Actor</th>
                    <th className="px-4 py-2.5 text-left">Resource</th>
                    <th className="px-4 py-2.5 text-left">Timestamp</th>
                  </tr>
                )}
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {tab === "events" ? (
                  events.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-[var(--text-secondary)]">
                        No webhook events received yet.
                      </td>
                    </tr>
                  ) : (
                    events.map((e) => (
                      <tr key={String(e.id)}>
                        <td className="px-4 py-2.5" data-label="Event">
                          <Badge tone="info">{String(e.event_type)}</Badge>
                        </td>
                        <td className="px-4 py-2.5" data-label="Recipient">
                          {String(e.recipient_email || "—")}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-xs" data-label="Resend ID">
                          {String(e.resend_email_id || "—")}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-[var(--text-secondary)]" data-label="Timestamp">
                          {formatDate(String(e.occurred_at))}
                        </td>
                      </tr>
                    ))
                  )
                ) : audit.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-[var(--text-secondary)]">
                      No audit entries yet.
                    </td>
                  </tr>
                ) : (
                  audit.map((a) => (
                    <tr key={String(a.id)}>
                      <td className="px-4 py-2.5 font-medium" data-label="Action">
                        {String(a.action)}
                      </td>
                      <td className="px-4 py-2.5" data-label="Actor">
                        {String(a.actor_email || "system")}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-[var(--text-secondary)]" data-label="Resource">
                        {String(a.resource_type)} {a.resource_id ? `(${String(a.resource_id).slice(0, 8)})` : ""}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-[var(--text-secondary)]" data-label="Timestamp">
                        {formatDate(String(a.created_at))}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
