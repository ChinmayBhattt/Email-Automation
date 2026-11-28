"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MousePointerClick,
  PlusCircle,
  Send,
  Users,
} from "lucide-react";
import { api, AnalyticsResponse, Campaign } from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatNumber } from "@/lib/utils";

export default function OverviewPage() {
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.analytics.get(), api.campaigns.list()])
      .then(([a, c]) => {
        setAnalytics(a);
        setCampaigns(c.slice(0, 5));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-sm text-[var(--text-secondary)]">Loading overview...</div>;
  }

  const s = analytics?.summary;

  const stats = [
    {
      label: "Total Emails Sent",
      value: formatNumber(s?.total_sent ?? 0),
      sub: `${formatNumber(s?.total_delivered ?? 0)} delivered`,
      icon: Send,
    },
    {
      label: "Open Rate",
      value: `${s?.open_rate ?? 0}%`,
      sub: `${formatNumber(s?.total_opened ?? 0)} unique opens`,
      icon: Mail,
    },
    {
      label: "Click Rate",
      value: `${s?.click_rate ?? 0}%`,
      sub: `${formatNumber(s?.total_clicked ?? 0)} clicks tracked`,
      icon: MousePointerClick,
    },
    {
      label: "Subscribed Contacts",
      value: formatNumber(s?.subscribed_contacts ?? 0),
      sub: `${formatNumber(s?.total_contacts ?? 0)} total contacts`,
      icon: Users,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Real-time delivery performance, audience health, and campaign activity.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/contacts">
            <Button variant="outline">Manage Contacts</Button>
          </Link>
          <Link href="/campaigns/new">
            <Button>
              <PlusCircle className="h-4 w-4" />
              Create Campaign
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((st) => {
          const Icon = st.icon;
          return (
            <Card key={st.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription className="text-xs font-medium">{st.label}</CardDescription>
                <Icon className="h-4 w-4 text-indigo-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{st.value}</div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">{st.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Campaigns</CardTitle>
              <CardDescription>Latest broadcasts and their delivery status</CardDescription>
            </div>
            <Link href="/campaigns" className="text-xs font-medium text-indigo-500 flex items-center gap-1">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {campaigns.length === 0 ? (
              <div className="py-10 text-center text-sm text-[var(--text-secondary)]">
                No campaigns yet.{" "}
                <Link href="/campaigns/new" className="text-indigo-500 underline">
                  Create your first campaign
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-color)]">
                {campaigns.map((c) => (
                  <Link
                    key={c.id}
                    href={`/campaigns/${c.id}`}
                    className="flex items-center justify-between py-3 hover:bg-[var(--bg-muted)]/50 px-2 rounded-xl transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{c.name}</p>
                      <p className="text-xs text-[var(--text-secondary)] truncate">
                        {c.subject} · {formatDate(c.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-[var(--text-secondary)] hidden sm:inline">
                        {c.sent_count}/{c.total_recipients} sent
                      </span>
                      <Badge
                        tone={
                          c.status === "sent"
                            ? "success"
                            : c.status === "failed"
                            ? "danger"
                            : c.status === "sending" || c.status === "scheduled"
                            ? "info"
                            : "default"
                        }
                      >
                        {c.status}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Delivery Health</CardTitle>
            <CardDescription>Bounce & suppression protection</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-muted)]">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span className="text-sm">Bounce Rate</span>
              </div>
              <span className="text-sm font-semibold">{s?.bounce_rate ?? 0}%</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-muted)]">
              <div className="flex items-center gap-2.5">
                <Activity className="h-4 w-4 text-amber-500" />
                <span className="text-sm">Unsubscribe Rate</span>
              </div>
              <span className="text-sm font-semibold">{s?.unsubscribe_rate ?? 0}%</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-muted)]">
              <span className="text-sm">Failed / Bounced</span>
              <span className="text-sm font-semibold">
                {formatNumber((s?.total_failed ?? 0) + (s?.total_bounced ?? 0))}
              </span>
            </div>
            <Link href="/integrations/resend" className="block">
              <Button variant="outline" className="w-full">
                Inspect Resend Integration
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
