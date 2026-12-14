export type OrderStatus = "packed" | "shipped" | "delivered" | "returned";

export interface Order {
  order_id: string;
  customer_phone: string;
  customer_name: string;
  created_at: string;
  status: OrderStatus;
  courier: string | null;
  awb: string | null;
  pincode: string;
  items: string;
  total: number;
}

export interface Ticket {
  ticket_id: string;
  customer_phone: string;
  order_id: string;
  issue_type: string;
  status: string;
  created_at: string;
  summary: string;
}

export interface TicketWithContext {
  ticket: Ticket;
  latestOrder: Order | null;
  suggestedReply: string;
  isOverdue: boolean;
  hasMultipleOpenTickets: boolean;
}

export interface DelayedShipmentFlag {
  order_id: string;
  customer_name: string;
  customer_phone: string;
  created_at: string;
  courier: string | null;
  awb: string | null;
  days_since_order: number;
}

export interface MultipleTicketsFlag {
  customer_phone: string;
  customer_name: string | null;
  open_ticket_count: number;
  ticket_ids: string[];
}

export interface FlagsData {
  today: string;
  delayedShipments: DelayedShipmentFlag[];
  multipleOpenTickets: MultipleTicketsFlag[];
}

export interface OrderSearchResponse {
  success: boolean;
  searchType: "phone" | "order_id" | "awb";
  customer: {
    phone: string;
    name: string;
  } | null;
  orders: Order[];
  error?: string;
}
