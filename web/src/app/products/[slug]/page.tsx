import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ProductPage } from "@/components/products/ProductPage";
import { getActiveOffer } from "@/lib/offer";
import { getProductBySlug } from "@/lib/products";

interface ProductRouteProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ today?: string }>;
}

async function ProductContent({ params, searchParams }: ProductRouteProps) {
  await connection();
  const { slug } = await params;
  const { today } = await searchParams;

  const product = getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const offer = getActiveOffer(today);

  return <ProductPage product={product} offer={offer} />;
}

export default function ProductRoute({
  params,
  searchParams,
}: ProductRouteProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF6F0] p-8 text-sm text-[#6E5343]">
          Loading product...
        </div>
      }
    >
      <ProductContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
