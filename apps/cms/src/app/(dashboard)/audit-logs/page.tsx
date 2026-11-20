"use client";

import { useCallback, useEffect, useState } from "react";
import { auditApi } from "@/lib/admin-api";
import { PageHeader } from "@/components/admin/page-header";
import { Button, Input, Select, Card } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";

export default function AuditLogsPage() {
  const [data, setData] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [resource, setResource] = useState("");
  const [loading, setLoading] = useState(true);
  const pageSize = 25;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await auditApi.list({ page, pageSize, resource: resource || undefined }));
    } finally {
      setLoading(false);
    }
  }, [page, resource]);

  useEffect(() => { load(); }, [load]);

  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / pageSize));

  return (
    <div>
      <PageHeader title="Audit Logs" description="Record of administrative actions." />
      <div className="mb-4 flex gap-3">
        <Select value={resource} onChange={(e) => { setResource(e.target.value); setPage(1); }} className="w-48">
          <option value="">All resources</option>
          {["story", "news", "program", "community", "partner", "campaign", "campaign_update", "user", "media", "site_settings", "impact_metric"].map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </Select>
      </div>
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-stone-200 bg-stone-50 text-left text-stone-600">
            <th className="px-4 py-3">Time</th><th className="px-4 py-3">User</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Resource</th><th className="px-4 py-3">Details</th>
          </tr></thead>
          <tbody className="divide-y divide-stone-100">
            {loading && <tr><td colSpan={5} className="px-4 py-8 text-center text-stone-500">Loading…</td></tr>}
            {!loading && (data?.items ?? []).map((log: any) => (
              <tr key={log.id}>
                <td className="whitespace-nowrap px-4 py-3 text-stone-500">{formatDate(log.createdAt)}</td>
                <td className="px-4 py-3 font-mono text-xs text-stone-500">{log.userId?.slice(0, 8) ?? "system"}</td>
                <td className="px-4 py-3 font-medium text-stone-800">{log.action}</td>
                <td className="px-4 py-3 text-stone-600">{log.resource}{log.resourceId ? ` · ${log.resourceId.slice(0, 8)}` : ""}</td>
                <td className="max-w-xs truncate px-4 py-3 text-xs text-stone-400" title={JSON.stringify(log.newValue ?? log.oldValue ?? "")}>
                  {log.newValue ? JSON.stringify(log.newValue).slice(0, 60) : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-stone-500">{data?.total ?? 0} entries</p>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</Button>
            <span className="px-3 py-1.5 text-sm text-stone-600">{page} / {totalPages}</span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}
