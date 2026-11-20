"use client";

import { PageHeader } from "@/components/admin/page-header";
import { Card } from "@/components/admin/ui";

export default function PaymentsPage() {
  return (
    <div>
      <PageHeader title="Payments" description="Payment records and webhook events." />
      <Card className="p-6">
        <p className="text-sm text-stone-600">
          Payments are managed through the <a href="/donations" className="text-dbc-green-700 underline">Donations</a> and{" "}
          <a href="/reports" className="text-dbc-green-700 underline">Reports</a> sections. Each donation detail page shows its payment history.
        </p>
      </Card>
    </div>
  );
}
