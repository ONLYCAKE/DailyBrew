import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/types/support";

const STATUS_STYLES: Record<OrderStatus, string> = {
  packed: "bg-amber-100 text-amber-900 border-amber-300",
  shipped: "bg-sky-100 text-sky-900 border-sky-300",
  delivered: "bg-emerald-100 text-emerald-900 border-emerald-300",
  returned: "bg-rose-100 text-rose-900 border-rose-300",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge
      variant="outline"
      className={STATUS_STYLES[status] ?? "bg-stone-100 text-stone-800"}
    >
      {status}
    </Badge>
  );
}
