import { StatusBadge } from "@/components/support/StatusBadge";
import type { Order } from "@/types/support";

export function OrderTable({ orders }: { orders: Order[] }) {
  return (
    <div className="overflow-x-auto rounded-md border border-[#E6DCD0] bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-[#E6DCD0] bg-[#F5EFE6] text-xs uppercase text-[#6E5343]">
          <tr>
            <th className="px-4 py-3">Order ID</th>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Items</th>
            <th className="px-4 py-3">Courier</th>
            <th className="px-4 py-3">AWB</th>
            <th className="px-4 py-3 text-right">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E6DCD0]">
          {orders.map((order) => (
            <tr key={order.order_id} className="hover:bg-[#FAF6F0]/60">
              <td className="px-4 py-3 font-medium text-[#2C1A12]">
                {order.order_id}
              </td>
              <td className="px-4 py-3 text-[#5C4334]">
                {order.created_at.slice(0, 10)}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={order.status} />
              </td>
              <td className="px-4 py-3 text-[#2C1A12]">{order.items}</td>
              <td className="px-4 py-3 text-[#5C4334]">
                {order.courier || "—"}
              </td>
              <td className="px-4 py-3 font-mono text-xs text-[#5C4334]">
                {order.awb || "—"}
              </td>
              <td className="px-4 py-3 text-right font-medium text-[#2C1A12]">
                ₹{order.total}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
