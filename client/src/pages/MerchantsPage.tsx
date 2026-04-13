import { useState } from "react";
import { DataTable } from "../components/DataTable";
import { EmptyState } from "../components/EmptyState";
import { LoadingPanel } from "../components/LoadingPanel";
import { Panel } from "../components/Panel";
import { StatusBadge } from "../components/StatusBadge";
import { useAsyncData } from "../hooks/useAsyncData";
import { api } from "../services/api";
import type { MerchantStatus } from "../types/api";
import { emitDataChanged, emitToast } from "../utils/appEvents";
import { formatDate } from "../utils/format";

const merchantStatusOptions: MerchantStatus[] = [
  "ACTIVE",
  "PENDING",
  "INACTIVE",
];

export function MerchantsPage() {
  const { data, loading, error, reload } = useAsyncData(api.getMerchants, []);
  const [name, setName] = useState("");
  const [status, setStatus] = useState<MerchantStatus>("ACTIVE");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedName = name.trim();

    if (normalizedName.length < 2) {
      setSubmitError("Merchant name must be at least 2 characters.");
      setSubmitSuccess(null);
      return;
    }

    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      await api.createMerchant({
        name: normalizedName,
        status,
      });
      setName("");
      setStatus("ACTIVE");
      setSubmitSuccess("Merchant created successfully.");
      emitToast("success", "Merchant created successfully.");
      emitDataChanged("merchant");
      reload();
    } catch (submitError) {
      emitToast(
        "error",
        submitError instanceof Error
          ? submitError.message
          : "Unable to create merchant.",
      );
      setSubmitError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to create merchant.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading) {
    return <LoadingPanel />;
  }

  if (error || !data) {
    return (
      <EmptyState
        title="Merchants unavailable"
        message={error ?? "Unable to load merchants."}
      />
    );
  }

  return (
    <div className="space-y-6">
      <Panel
        title="Create merchant"
        description="Add a merchant record directly from the operations dashboard"
      >
        <form
          className="grid gap-4 md:grid-cols-[1.4fr_220px_auto]"
          onSubmit={handleSubmit}
        >
          <label className="grid gap-2 text-sm text-slate-300">
            <span>Merchant name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Northstar Payments"
              className="rounded-2xl border border-white/10 bg-[#0d1627] px-4 py-3 text-white outline-none transition focus:border-accent/60"
            />
          </label>

          <label className="grid gap-2 text-sm text-slate-300">
            <span>Status</span>
            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as MerchantStatus)
              }
              className="rounded-2xl border border-white/10 bg-[#0d1627] px-4 py-3 text-white outline-none transition focus:border-accent/60"
            >
              {merchantStatusOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
            >
              {isSubmitting ? "Creating..." : "Create merchant"}
            </button>
          </div>
        </form>

        {submitError ? (
          <p className="mt-4 text-sm text-rose-300">{submitError}</p>
        ) : null}
        {submitSuccess ? (
          <p className="mt-4 text-sm text-emerald-300">{submitSuccess}</p>
        ) : null}
      </Panel>

      <Panel
        title="Merchants"
        description="Merchant portfolio health and activity counts"
      >
        <DataTable
          emptyLabel="No merchants available"
          rows={data}
          columns={[
            {
              key: "name",
              header: "Merchant",
              render: (merchant) => (
                <div>
                  <p className="font-medium text-white">{merchant.name}</p>
                  <p className="text-xs text-muted">
                    {merchant.id.slice(0, 10)}
                  </p>
                </div>
              ),
            },
            {
              key: "status",
              header: "Status",
              render: (merchant) => <StatusBadge status={merchant.status} />,
            },
            {
              key: "volume",
              header: "Transactions",
              render: (merchant) => (
                <span>{merchant._count?.transactions ?? 0}</span>
              ),
            },
            {
              key: "settlements",
              header: "Settlements",
              render: (merchant) => (
                <span>{merchant._count?.settlements ?? 0}</span>
              ),
            },
            {
              key: "createdAt",
              header: "Created",
              render: (merchant) => (
                <span>{formatDate(merchant.createdAt)}</span>
              ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}
