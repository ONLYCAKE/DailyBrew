import { normalizePhone } from "@/lib/phone";

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export function resolveToday(queryParam?: string | null): Date {
  const raw = queryParam?.trim() || process.env.TODAY?.trim() || "";
  if (!raw) {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    throw new ValidationError("Invalid date format. Use YYYY-MM-DD.");
  }

  const [y, m, d] = raw.split("-").map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  if (
    parsed.getUTCFullYear() !== y ||
    parsed.getUTCMonth() !== m - 1 ||
    parsed.getUTCDate() !== d
  ) {
    throw new ValidationError("Invalid calendar date.");
  }
  return parsed;
}

export function detectSearchQuery(rawQuery: string): {
  searchType: "phone" | "order_id" | "awb";
  normalizedValue: string;
} {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    throw new ValidationError("Search query cannot be empty.");
  }
  if (trimmed.length > 64) {
    throw new ValidationError("Search query is too long.");
  }

  const phone = normalizePhone(trimmed);
  if (phone) {
    return { searchType: "phone", normalizedValue: phone };
  }

  if (/^DB\d+$/i.test(trimmed)) {
    return { searchType: "order_id", normalizedValue: trimmed.toUpperCase() };
  }

  if (/^[A-Za-z0-9-]+$/.test(trimmed)) {
    return { searchType: "awb", normalizedValue: trimmed.toUpperCase() };
  }

  throw new ValidationError("Invalid search input. Enter a 10-digit phone, Order ID (DB...), or AWB.");
}
