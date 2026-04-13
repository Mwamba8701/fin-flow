import { useEffect, useState } from "react";
import { DataTable } from "../components/DataTable";
import { EmptyState } from "../components/EmptyState";
import { LoadingPanel } from "../components/LoadingPanel";
import { Panel } from "../components/Panel";
import { StatusBadge } from "../components/StatusBadge";
import { useAsyncData } from "../hooks/useAsyncData";
import { api } from "../services/api";
import type { Settlement, SettlementStatus } from "../types/api";
import { emitDataChanged, emitToast } from "../utils/appEvents";
import { formatCurrency, formatDate } from "../utils/format";

const settlementStatusOptions: SettlementStatus[] = [
  "PENDING",
  "PAID",
  "FAILED",
];

export function SettlementsPage() {
  const {
    data: settlements,
    loading: loadingSettlements,
    error: settlementsError,
    reload,
  } = useAsyncData(api.getSettlements, []);
  const {
    data: merchants,
    loading: loadingMerchants,
    error: merchantsError,
  } = useAsyncData(api.getMerchants, []);
  const [merchantId, setMerchantId] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<SettlementStatus>("PENDING");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingSettlementId, setEditingSettlementId] = useState<string | null>(
    null,
  );
  const [editAmount, setEditAmount] = useState("");
  const [editStatus, setEditStatus] = useState<SettlementStatus>("PENDING");

  useEffect(() => {
    if (!merchantId && merchants && merchants.length > 0) {
      setMerchantId(merchants[0].id);
    }
  }, [merchantId, merchants]);

  async function handleCreateSettlement(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const parsedAmount = Number(amount);

    if (!merchantId) {
      emitToast("error", "Select a merchant before creating a settlement.");
      return;
    }

    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      emitToast("error", "Settlement amount must be a positive number.");
      return;
    }

    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      await api.createSettlement({
        amount: parsedAmount,
        merchantId,
        status,
      });
      setAmount("");
      setStatus("PENDING");
      emitToast("success", "Settlement created successfully.");
      emitDataChanged("settlement");
      reload();
    } catch (error) {
      emitToast(
        "error",
        error instanceof Error ? error.message : "Unable to create settlement.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function startEditingSettlement(settlement: Settlement) {
    setEditingSettlementId(settlement.id);
    setEditAmount(String(settlement.amount));
    setEditStatus(settlement.status);
  }

  function stopEditingSettlement() {
    setEditingSettlementId(null);
    setEditAmount("");
    setEditStatus("PENDING");
  }

  async function handleUpdateSettlement() {
    if (!editingSettlementId) {
      return;
    }

    const parsedAmount = Number(editAmount);

    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      emitToast("error", "Settlement amount must be a positive number.");
      return;
    }

    try {
      await api.updateSettlement(editingSettlementId, {
        amount: parsedAmount,
        status: editStatus,
      });
      stopEditingSettlement();
      emitToast("success", "Settlement updated successfully.");
      emitDataChanged("settlement");
      reload();
    } catch (error) {
      emitToast(
        "error",
        error instanceof Error ? error.message : "Unable to update settlement.",
      );
    }
  }

  async function handleDeleteSettlement(settlementId: string) {
    if (!window.confirm("Delete this settlement?")) {
      return;
    }

    try {
      await api.deleteSettlement(settlementId);
      if (editingSettlementId === settlementId) {
        stopEditingSettlement();
      }
      emitToast("success", "Settlement deleted successfully.");
      emitDataChanged("settlement");
      reload();
    } catch (error) {
      emitToast(
        "error",
        error instanceof Error ? error.message : "Unable to delete settlement.",
      );
    }
  }

  if (loadingSettlements || loadingMerchants) {
    return <LoadingPanel />;
  }

  if (settlementsError || merchantsError || !settlements || !merchants) {
    return (
      <EmptyState
        title="Settlements unavailable"
        message={
          settlementsError ?? merchantsError ?? "Unable to load settlements."
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <Panel
        title="Create settlement"
        description="Record a payout event for a merchant account"
      >
        <form
          className="grid gap-4 xl:grid-cols-[1fr_220px_220px_auto]"
          onSubmit={handleCreateSettlement}
        >
          <label className="grid gap-2 text-sm text-slate-300">
            <span>Merchant</span>
            <select
              value={merchantId}
              onChange={(event) => setMerchantId(event.target.value)}
              className="rounded-2xl border border-white/10 bg-[#0d1627] px-4 py-3 text-white outline-none transition focus:border-accent/60"
            >
              {merchants.map((merchant) => (
                <option key={merchant.id} value={merchant.id}>
                  {merchant.name}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2 text-sm text-slate-300">
            <span>Amount</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="980.00"
              className="rounded-2xl border border-white/10 bg-[#0d1627] px-4 py-3 text-white outline-none transition focus:border-accent/60"
            />
          </label>

          <label className="grid gap-2 text-sm text-slate-300">
            <span>Status</span>
            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as SettlementStatus)
              }
              className="rounded-2xl border border-white/10 bg-[#0d1627] px-4 py-3 text-white outline-none transition focus:border-accent/60"
            >
              {settlementStatusOptions.map((option) => (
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
              {isSubmitting ? "Creating..." : "Create settlement"}
            </button>
          </div>
        </form>
      </Panel>

      <Panel
        title="Settlements"
        description="Settlement payout tracking for merchant disbursements"
      >
        <DataTable
          emptyLabel="No settlements available"
          rows={settlements}
          columns={[
            {
              key: "merchant",
              header: "Merchant",
              render: (settlement) => (
                <div>
                  <p className="font-medium text-white">
                    {settlement.merchant.name}
                  </p>
                  <p className="text-xs text-muted">
                    {settlement.id.slice(0, 10)}
                  </p>
                </div>
              ),
            },
            {
              key: "amount",
              header: "Amount",
              render: (settlement) =>
                editingSettlementId === settlement.id ? (
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editAmount}
                    onChange={(event) => setEditAmount(event.target.value)}
                    className="w-28 rounded-xl border border-white/10 bg-[#0d1627] px-3 py-2 text-sm text-white outline-none"
                  />
                ) : (
                  <span>{formatCurrency(settlement.amount)}</span>
                ),
            },
            {
              key: "status",
              header: "Status",
              render: (settlement) =>
                editingSettlementId === settlement.id ? (
                  <select
                    value={editStatus}
                    onChange={(event) =>
                      setEditStatus(event.target.value as SettlementStatus)
                    }
                    className="rounded-xl border border-white/10 bg-[#0d1627] px-3 py-2 text-sm text-white outline-none"
                  >
                    {settlementStatusOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                ) : (
                  <StatusBadge status={settlement.status} />
                ),
            },
            {
              key: "createdAt",
              header: "Created",
              render: (settlement) => (
                <span>{formatDate(settlement.createdAt)}</span>
              ),
            },
            {
              key: "actions",
              header: "Actions",
              render: (settlement) =>
                editingSettlementId === settlement.id ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleUpdateSettlement}
                      className="rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-950"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={stopEditingSettlement}
                      className="rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-300"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => startEditingSettlement(settlement)}
                      className="rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-200"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSettlement(settlement.id)}
                      className="rounded-xl border border-rose-500/20 px-3 py-2 text-xs text-rose-300"
                    >
                      Delete
                    </button>
                  </div>
                ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}
