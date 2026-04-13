import { statusTone } from "../utils/format";

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${statusTone(status)}`}
    >
      {status}
    </span>
  );
}
