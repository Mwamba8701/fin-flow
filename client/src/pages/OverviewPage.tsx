import { useEffect } from "react";
import { BarChart } from "../components/BarChart";
import { DataTable } from "../components/DataTable";
import { EmptyState } from "../components/EmptyState";
import { LoadingPanel } from "../components/LoadingPanel";
import { Panel } from "../components/Panel";
import { StatCard } from "../components/StatCard";
import { StatusBadge } from "../components/StatusBadge";
import { useAsyncData } from "../hooks/useAsyncData";
import { api } from "../services/api";
import {
  formatCompactNumber,
  formatCurrency,
  formatDate,
} from "../utils/format";
import { DonutLegend } from "../components/DonutLegend";
import { onDataChanged } from "../utils/appEvents";

export function OverviewPage() {
  const { data, loading, error, reload } = useAsyncData(
    api.getDashboardSummary,
    [],
  );

  useEffect(() => onDataChanged(() => reload()), [reload]);

  if (loading) {
    return <LoadingPanel />;
  }

  if (error || !data) {
    return (
      <EmptyState
        title="Dashboard unavailable"
        message={error ?? "Unable to load dashboard summary."}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Merchants"
          value={formatCompactNumber(data.stats.totalMerchants)}
          helper="Active and onboarding merchants across the portfolio"
        />
        <StatCard
          label="Transactions"
          value={formatCompactNumber(data.stats.totalTransactions)}
          helper="All processed payment events in the current operating window"
        />
        <StatCard
          label="Revenue"
          value={formatCurrency(data.stats.totalRevenue)}
          helper="Gross processed value aggregated from transaction activity"
        />
        <StatCard
          label="Success Rate"
          value={`${data.stats.successRate.toFixed(1)}%`}
          helper="Successful transactions divided by total attempts"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel
          title="Revenue trend"
          description="Reference analytics for the last seven reporting intervals"
        >
          <BarChart data={data.charts.revenueTrend} />
        </Panel>
        <Panel
          title="Payment mix"
          description="Static MVP mix for operational context"
        >
          <DonutLegend data={data.charts.paymentMix} />
        </Panel>
      </div>

      <Panel
        title="Recent transactions"
        description="Latest payment activity and merchant routing details"
      >
        <DataTable
          emptyLabel="No transactions found"
          rows={data.recentTransactions}
          columns={[
            {
              key: "merchant",
              header: "Merchant",
              render: (transaction) => (
                <div>
                  <p className="font-medium text-white">
                    {transaction.merchant.name}
                  </p>
                  <p className="text-xs text-muted">
                    {transaction.id.slice(0, 10)}
                  </p>
                </div>
              ),
            },
            {
              key: "amount",
              header: "Amount",
              render: (transaction) => (
                <span>{formatCurrency(transaction.amount)}</span>
              ),
            },
            {
              key: "status",
              header: "Status",
              render: (transaction) => (
                <StatusBadge status={transaction.status} />
              ),
            },
            {
              key: "createdAt",
              header: "Timestamp",
              render: (transaction) => (
                <span>{formatDate(transaction.createdAt)}</span>
              ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}
