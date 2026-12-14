import fs from "node:fs";
import path from "node:path";
import type { OfferConfig } from "@/types/product";

function parseUtcDate(raw: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return null;
  }
  const [y, m, d] = raw.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return dt;
}

export function isOfferVisible(
  config: unknown,
  todayOverride?: string | null
): config is OfferConfig {
  if (!config || typeof config !== "object") return false;
  const c = config as Partial<OfferConfig>;

  if (c.active !== true) return false;
  if (typeof c.text !== "string" || !c.text.trim()) return false;
  if (typeof c.start_date !== "string" || typeof c.end_date !== "string") return false;

  const start = parseUtcDate(c.start_date);
  const end = parseUtcDate(c.end_date);
  if (!start || !end || start.getTime() > end.getTime()) {
    return false;
  }

  let today: Date | null;
  if (todayOverride !== undefined && todayOverride !== null && todayOverride.trim() !== "") {
    today = parseUtcDate(todayOverride.trim());
    if (!today) return false;
  } else {
    const now = new Date();
    today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }

  return today.getTime() >= start.getTime() && today.getTime() <= end.getTime();
}

export function getActiveOffer(todayOverride?: string | null): OfferConfig | null {
  try {
    const configPath = path.resolve(process.cwd(), "config", "offer.json");
    if (!fs.existsSync(configPath)) return null;
    const raw = fs.readFileSync(configPath, "utf-8");
    const parsed = JSON.parse(raw) as unknown;
    return isOfferVisible(parsed, todayOverride) ? parsed : null;
  } catch {
    return null;
  }
}
