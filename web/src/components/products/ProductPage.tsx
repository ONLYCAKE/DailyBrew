import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { OfferBanner } from "@/components/products/OfferBanner";
import { ProductFaq } from "@/components/products/ProductFaq";
import { calculateDiscountPercentage } from "@/lib/products";
import type { OfferConfig, ProductData } from "@/types/product";

interface ProductPageProps {
  product: ProductData;
  offer: OfferConfig | null;
}

export function ProductPage({ product, offer }: ProductPageProps) {
  const discount = calculateDiscountPercentage(product.price, product.mrp);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0] text-[#2C1A12]">
      <OfferBanner offer={offer} />

      <header className="border-b border-[#E6DCD0] bg-[#FAF6F0]/90">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#3B2316] text-sm font-semibold text-[#FAF6F0]">
              DB
            </span>
            <span className="text-base font-semibold tracking-tight text-[#2C1A12]">
              Daily Brew
            </span>
          </Link>
          <Link
            href="/support"
            className="text-xs font-medium text-[#6E472B] underline-offset-4 hover:underline"
          >
            Support
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-4 py-8 sm:px-6">
        <section
          aria-labelledby="product-title"
          className="grid gap-8 md:grid-cols-2 md:items-center"
        >
          {product.images.length > 0 ? (
            <div className="overflow-hidden rounded-xl border border-[#E6DCD0] bg-[#F3E9DC]">
              <img
                src={product.images[0]}
                alt={product.name}
                className="aspect-square w-full object-cover"
              />
            </div>
          ) : (
            <div
              role="img"
              aria-label={product.name}
              className="flex aspect-square w-full items-center justify-center rounded-xl border border-[#E6DCD0] bg-gradient-to-br from-[#F3E9DC] to-[#E2CEB5] p-6"
            >
              <div className="text-center">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#6E472B]">
                  Daily Brew
                </p>
                <p className="mt-2 text-lg font-bold text-[#2C1A12]">
                  {product.name}
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-4">
            <h1
              id="product-title"
              className="text-2xl font-bold tracking-tight text-[#2C1A12] sm:text-3xl"
            >
              {product.name}
            </h1>
            <p className="text-sm leading-relaxed text-[#5C4334] sm:text-base">
              {product.tagline}
            </p>

            <div className="flex flex-wrap items-baseline gap-3 pt-1">
              <span className="text-2xl font-bold text-[#2C1A12]">
                ₹{product.price}
              </span>
              {product.mrp > product.price && (
                <span className="text-base text-[#8C7362] line-through">
                  ₹{product.mrp}
                </span>
              )}
              {discount !== null && discount > 0 && (
                <Badge className="bg-[#C89B6E] text-[#2C1A12]">
                  {discount}% OFF
                </Badge>
              )}
            </div>

            <div className="pt-2">
              <Button
                type="button"
                size="lg"
                className="w-full bg-[#3B2316] text-[#FAF6F0] hover:bg-[#2C1A12] sm:w-auto"
              >
                Add to Cart
              </Button>
            </div>
          </div>
        </section>

        <Separator className="bg-[#E6DCD0]" />

        <section aria-labelledby="benefits-heading" className="flex flex-col gap-4">
          <h2 id="benefits-heading" className="text-xl font-semibold text-[#2C1A12]">
            Why You&apos;ll Love It
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {product.benefits.map((b) => (
              <Card key={b.title} className="border-[#E6DCD0] bg-white/90">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base text-[#2C1A12]">
                    {b.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-[#5C4334]">
                    {b.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <section
            aria-labelledby="ingredients-heading"
            className="rounded-lg border border-[#E6DCD0] bg-white/90 p-5"
          >
            <h2
              id="ingredients-heading"
              className="text-lg font-semibold text-[#2C1A12]"
            >
              Ingredients
            </h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[#5C4334]">
              {product.ingredients.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="serve-heading"
            className="rounded-lg border border-[#E6DCD0] bg-white/90 p-5"
          >
            <h2 id="serve-heading" className="text-lg font-semibold text-[#2C1A12]">
              How to Serve
            </h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-[#5C4334]">
              {product.howToServe.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
        </div>

        <ProductFaq faqs={product.faqs} />

        <section aria-labelledby="reviews-heading" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="reviews-heading" className="text-xl font-semibold text-[#2C1A12]">
              Customer Reviews
            </h2>
            <p className="text-sm text-[#6E5343]">
              {product.reviews.average} / 5 ({product.reviews.count} reviews)
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {product.reviews.items.map((rev) => (
              <Card key={rev.name} className="border-[#E6DCD0] bg-white/90">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-sm font-semibold text-[#2C1A12]">
                      {rev.name}
                    </CardTitle>
                    <Badge
                      variant="outline"
                      className="border-[#C89B6E] text-[#6E472B]"
                    >
                      {rev.rating} ★
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-[#5C4334]">
                    {rev.text}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E6DCD0] bg-[#F5EFE6]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-[#6E5343] sm:flex-row sm:px-6">
          <span>Daily Brew — Fictional D2C Coffee Brand</span>
          <span>Good coffee. Better conversations.</span>
        </div>
      </footer>
    </div>
  );
}
