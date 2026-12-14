import type { Order, Ticket } from "@/types/support";

export function generateSuggestedReply(
  ticket: Ticket,
  latestOrder: Order | null,
  isOverdue: boolean
): string {
  if (!latestOrder) {
    return `Hi there, thanks for reaching out about ticket ${ticket.ticket_id}. Could you please share your order number so our support team can look into this for you?`;
  }

  const name = latestOrder.customer_name || "there";
  const orderId = latestOrder.order_id;

  switch (latestOrder.status) {
    case "packed":
      return "Your order is packed and will ship within 1–2 business days. We'll share tracking details once it is dispatched.";

    case "shipped": {
      const courier = latestOrder.courier || "our courier partner";
      const awb = latestOrder.awb || "N/A";
      if (isOverdue) {
        return `Hi ${name}, we sincerely apologize for the delay with your order ${orderId} (shipped via ${courier}, AWB: ${awb}). Our support team is checking with the courier and will update you shortly.`;
      }
      return `Hi ${name}, your order ${orderId} has been shipped via ${courier} (AWB: ${awb}). Delivery typically takes 3–7 business days depending on your pin code.`;
    }

    case "delivered":
      return `Hi ${name}, your order ${orderId} is marked as delivered. If you haven't received it, please check with your neighbours or building reception, and let us know if you still need help.`;

    case "returned":
      return `Hi ${name}, your order ${orderId} was returned in transit. Our support team can help you with reshipment or refund options—please let us know how you'd like to proceed.`;

    default:
      return `Hi ${name}, thank you for contacting Daily Brew support regarding order ${orderId}. Our team is reviewing your request and will get back to you shortly.`;
  }
}
