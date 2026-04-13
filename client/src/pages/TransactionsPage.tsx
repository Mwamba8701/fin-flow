import { useEffect, useMemo, useState } from "react";
import { DataTable } from "../components/DataTable";
import { EmptyState } from "../components/EmptyState";
import { LoadingPanel } from "../components/LoadingPanel";
import { Panel } from "../components/Panel";
import { StatusBadge } from "../components/StatusBadge";
import { useAsyncData } from "../hooks/useAsyncData";
import { api } from "../services/api";
import type { TransactionStatus } from "../types/api";
import { emitDataChanged, emitToast } from "../utils/appEvents";
import { formatCurrency, formatDate } from "../utils/format";

const transactionStatusOptions: TransactionStatus[] = [
  "PENDING",
  "SUCCESS",
  "FAILED",
];

const PAGE_SIZE_OPTIONS = [5, 10, 20];
const ALL_FILTER = "ALL";

function escapeCsvCell(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/\"/g, '""')}"`;
  }
  return value;
}

export function TransactionsPage() {
  const {
    data: transactions,
    loading: loadingTransactions,
    error: transactionsError,
    reload,
  } = useAsyncData(api.getTransactions, []);
  const {
    data: merchants,
    loading: loadingMerchants,
    error: merchantsError,
  } = useAsyncData(api.getMerchants, []);
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<TransactionStatus>("PENDING");
  const [merchantId, setMerchantId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    typeof ALL_FILTER | TransactionStatus
  >(ALL_FILTER);
  const [merchantFilter, setMerchantFilter] = useState<string>(ALL_FILTER);
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);

  useEffect(() => {
    if (!merchantId && merchants && merchants.length > 0) {
      setMerchantId(merchants[0].id);
    }
  }, [merchantId, merchants]);

  const filteredTransactions = useMemo(() => {
    if (!transactions) {
      return [];
    }

    const normalizedQuery = searchQuery.trim().toLowerCase();

    return transactions.filter((transaction) => {
      const matchesStatus =
        statusFilter === ALL_FILTER || transaction.status === statusFilter;
      const matchesMerchant =
        merchantFilter === ALL_FILTER ||
        transaction.merchantId === merchantFilter;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        transaction.id.toLowerCase().includes(normalizedQuery) ||
        transaction.merchant.name.toLowerCase().includes(normalizedQuery);

      return matchesStatus && matchesMerchant && matchesQuery;
    });
  }, [merchantFilter, searchQuery, statusFilter, transactions]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / pageSize),
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, merchantFilter, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedTransactions = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredTransactions.slice(startIndex, startIndex + pageSize);
  }, [currentPage, filteredTransactions, pageSize]);

  function handleExportCsv() {
    if (filteredTransactions.length === 0) {
      emitToast("error", "No transactions to export for the current filters.");
      return;
    }

    const headers = [
      "transactionId",
      "merchantId",
      "merchantName",
      "amount",
      "status",
      "createdAt",
    ];

    const rows = filteredTransactions.map((transaction) => [
      transaction.id,
      transaction.merchantId,
      transaction.merchant.name,
      transaction.amount.toFixed(2),
      transaction.status,
      transaction.createdAt,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => escapeCsvCell(cell)).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    emitToast("success", "Transactions exported to CSV.");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedAmount = Number(amount);

    if (!merchantId) {
      setSubmitError("Select a merchant before creating a transaction.");
      setSubmitSuccess(null);
      return;
    }

    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setSubmitError("Amount must be a positive number.");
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
      await api.createTransaction({
        amount: parsedAmount,
        merchantId,
        status,
      });
      setAmount("");
      setStatus("PENDING");
      setSubmitSuccess("Transaction created successfully.");
      emitToast("success", "Transaction created successfully.");
      emitDataChanged("transaction");
      reload();
    } catch (submitError) {
      emitToast(
        "error",
        submitError instanceof Error
          ? submitError.message
          : "Unable to create transaction.",
      );
      setSubmitError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to create transaction.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loadingTransactions || loadingMerchants) {
    return <LoadingPanel />;
  }

  if (transactionsError || merchantsError || !transactions || !merchants) {
    return (
      <EmptyState
        title="Transactions unavailable"
        message={
          transactionsError ?? merchantsError ?? "Unable to load transactions."
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <Panel
        title="Create transaction"
        description="Log payment activity against an existing merchant"
      >
        <form
          className="grid gap-4 xl:grid-cols-[1fr_220px_220px_auto]"
          onSubmit={handleSubmit}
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
              placeholder="1250.00"
              className="rounded-2xl border border-white/10 bg-[#0d1627] px-4 py-3 text-white outline-none transition focus:border-accent/60"
            />
          </label>

          <label className="grid gap-2 text-sm text-slate-300">
            <span>Status</span>
            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as TransactionStatus)
              }
              className="rounded-2xl border border-white/10 bg-[#0d1627] px-4 py-3 text-white outline-none transition focus:border-accent/60"
            >
              {transactionStatusOptions.map((option) => (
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
              {isSubmitting ? "Creating..." : "Create transaction"}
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
        title="Transactions"
        description="Operational ledger of payment attempts across merchants"
      >
        <div className="mb-4 grid gap-3 xl:grid-cols-[1.5fr_220px_240px_140px_auto]">
          <label className="grid gap-2 text-sm text-slate-300">
            <span>Search</span>
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by merchant or transaction ID"
              className="rounded-2xl border border-white/10 bg-[#0d1627] px-4 py-3 text-white outline-none transition focus:border-accent/60"
            />
          </label>

          <label className="grid gap-2 text-sm text-slate-300">
            <span>Status</span>
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as typeof ALL_FILTER | TransactionStatus,
                )
              }
              className="rounded-2xl border border-white/10 bg-[#0d1627] px-4 py-3 text-white outline-none transition focus:border-accent/60"
            >
              <option value={ALL_FILTER}>All statuses</option>
              {transactionStatusOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2 text-sm text-slate-300">
            <span>Merchant</span>
            <select
              value={merchantFilter}
              onChange={(event) => setMerchantFilter(event.target.value)}
              className="rounded-2xl border border-white/10 bg-[#0d1627] px-4 py-3 text-white outline-none transition focus:border-accent/60"
            >
              <option value={ALL_FILTER}>All merchants</option>
              {merchants.map((merchant) => (
                <option key={merchant.id} value={merchant.id}>
                  {merchant.name}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2 text-sm text-slate-300">
            <span>Rows</span>
            <select
              value={pageSize}
              onChange={(event) => setPageSize(Number(event.target.value))}
              className="rounded-2xl border border-white/10 bg-[#0d1627] px-4 py-3 text-white outline-none transition focus:border-accent/60"
            >
              {PAGE_SIZE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option} / page
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-end">
            <button
              type="button"
              onClick={handleExportCsv}
              className="w-full rounded-2xl border border-white/15 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Export CSV
            </button>
          </div>
        </div>

        <DataTable
          emptyLabel="No transactions available"
          rows={paginatedTransactions}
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
              key: "date",
              header: "Created",
              render: (transaction) => (
                <span>{formatDate(transaction.createdAt)}</span>
              ),
            },
          ]}
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-300">
          <p>
            Showing{" "}
            {filteredTransactions.length === 0
              ? 0
              : (currentPage - 1) * pageSize + 1}
            -{Math.min(currentPage * pageSize, filteredTransactions.length)} of{" "}
            {filteredTransactions.length}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              disabled={currentPage === 1}
              className="rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-xs text-muted">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
              disabled={currentPage === totalPages}
              className="rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </Panel>
    </div>
  );
}
