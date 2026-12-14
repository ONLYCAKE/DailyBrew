import fs from "node:fs";
import path from "node:path";
import type { ProductData } from "@/types/product";

export function calculateDiscountPercentage(price: number, mrp: number): number | null {
  if (
    typeof price !== "number" ||
    typeof mrp !== "number" ||
    Number.isNaN(price) ||
    Number.isNaN(mrp) ||
    mrp <= 0 ||
    price < 0 ||
    price > mrp
  ) {
    return null;
  }
  if (price === mrp) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function getProductBySlug(slug: string): ProductData | null {
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return null;
  }
  try {
    const filePath = path.resolve(process.cwd(), "data", "products", `${slug}.json`);
    if (!fs.existsSync(filePath)) {
      return null;
    }
    const raw = fs.readFileSync(filePath, "utf-8");
    const data = JSON.parse(raw) as Partial<ProductData>;

    if (
      !data ||
      typeof data.slug !== "string" ||
      typeof data.name !== "string" ||
      typeof data.price !== "number" ||
      typeof data.mrp !== "number" ||
      !Array.isArray(data.benefits) ||
      !Array.isArray(data.ingredients) ||
      !Array.isArray(data.howToServe) ||
      !Array.isArray(data.faqs) ||
      !data.reviews
    ) {
      return null;
    }
    return data as ProductData;
  } catch {
    return null;
  }
}
