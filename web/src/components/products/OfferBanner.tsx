import type { OfferConfig } from "@/types/product";

export function OfferBanner({ offer }: { offer: OfferConfig | null }) {
  if (!offer) return null;

  return (
    <div
      role="region"
      aria-label="Promotional offer"
      className="w-full bg-[#3B2316] px-4 py-2.5 text-center text-xs font-medium text-[#FAF6F0] sm:text-sm"
    >
      <span>{offer.text}</span>
    </div>
  );
}
