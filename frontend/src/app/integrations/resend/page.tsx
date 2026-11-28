"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Globe, KeyRound, Webhook, XCircle } from "lucide-react";
import { api } from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function ResendIntegrationPage() {
  const [status, setStatus] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.settings
      .resendStatus()
      .then(setStatus)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-[var(--text-secondary)]">
        Checking Resend integration...
      </div>
    );
  }

  const apiKeyOk = Boolean(status?.api_key_configured);
  const webhookOk = Boolean(status?.webhook_secret_configured);
  const domains = (status?.domains as Array<Record<string, unknown>>) || [];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Resend Integration</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Server-side Resend API connectivity, verified sending domains, and Svix webhook verification.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-indigo-500" /> API Key Status
              </CardTitle>
              <CardDescription>Configured in backend environment (RESEND_API_KEY)</CardDescription>
            </div>
            {apiKeyOk ? (
              <Badge tone="success">Connected</Badge>
            ) : (
              <Badge tone="warning">Not Configured</Badge>
            )}
          </CardHeader>
          <CardContent className="text-xs text-[var(--text-secondary)] space-y-1">
            <p>
              <strong>From Address:</strong> {String(status?.from_email || "—")}
            </p>
            <p>
              <strong>Rate Limit:</strong> {String(status?.rate_limit_per_sec || 2)} req/sec ·{" "}
              <strong>Daily Quota:</strong> {String(status?.daily_quota || 10000)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Webhook className="h-4 w-4 text-indigo-500" /> Webhook Security
              </CardTitle>
              <CardDescription>Svix signature verification (RESEND_WEBHOOK_SECRET)</CardDescription>
            </div>
            {webhookOk ? (
              <Badge tone="success">Verified</Badge>
            ) : (
              <Badge tone="warning">Dev Mode</Badge>
            )}
          </CardHeader>
          <CardContent className="text-xs text-[var(--text-secondary)] space-y-1">
            <p>
              <strong>Endpoint:</strong> <code>POST /api/webhooks/resend</code>
            </p>
            <p>
              Handles: sent, delivered, delivery_delayed, bounced, complained, opened, clicked
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-indigo-500" /> Verified Sending Domains
          </CardTitle>
          <CardDescription>Live domains returned from Resend API</CardDescription>
        </CardHeader>
        <CardContent>
          {domains.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">
              {apiKeyOk
                ? "No custom domains found on your Resend account yet."
                : "Set RESEND_API_KEY in backend/.env to inspect your Resend domains."}
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-color)]">
              {domains.map((d) => (
                <div key={String(d.id)} className="py-3 flex items-center justify-between text-sm">
                  <div>
                    <div className="font-medium">{String(d.name)}</div>
                    <div className="text-xs text-[var(--text-secondary)]">Region: {String(d.region || "us-east-1")}</div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs">
                    {d.status === "verified" ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Verified
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-amber-500" /> {String(d.status)}
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
