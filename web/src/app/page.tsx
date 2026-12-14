import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const FEATURED_ITEMS = [
  {
    name: "Classic Cold Brew",
    category: "Cold Brew",
    href: "/products/classic-cold-brew",
    cta: "View Product",
    description:
      "Smooth, ready-to-drink cold brew crafted for chilled mornings and afternoon pick-me-ups.",
  },
  {
    name: "Hazelnut Cold Brew",
    category: "Cold Brew",
    href: "/products/hazelnut-cold-brew",
    cta: "View Product",
    description:
      "Our signature cold brew with a subtle, roasted hazelnut finish. Serve over ice or with milk.",
  },
  {
    name: "Roasted Coffee Beans",
    category: "250 g Pack",
    href: "/support",
    cta: "Inquire via Support",
    description:
      "Whole or coarse-ground beans for home cold brew steeping. Store in an airtight container.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-[#E6DCD0] bg-[#FAF6F0]/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#3B2316] text-sm font-semibold text-[#FAF6F0]">
              DB
            </span>
            <span className="text-lg font-semibold tracking-tight text-[#2C1A12]">
              Daily Brew
            </span>
          </Link>
          <nav aria-label="Main navigation" className="flex items-center gap-5 text-sm font-medium text-[#5C4334]">
            <Link href="/" className="hover:text-[#2C1A12]">
              Home
            </Link>
            <Link href="/products/classic-cold-brew" className="hover:text-[#2C1A12]">
              Products
            </Link>
            <Link href="/support" className="hover:text-[#2C1A12]">
              Support
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-12 px-6 py-14">
        <section className="flex flex-col items-start gap-5">
          <Badge className="bg-[#C89B6E] text-[#2C1A12] hover:bg-[#B8895B]">
            Fictional D2C Coffee Brand
          </Badge>
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-[#2C1A12] sm:text-5xl">
            Good coffee. Better conversations.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-[#5C4334] sm:text-lg">
            Daily Brew is a fictional D2C coffee brand selling cold brew,
            roasted coffee beans, and instant coffee. Explore our products,
            check orders in the support portal, or chat with Brew Buddy.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a href="#collection">
              <Button className="bg-[#3B2316] text-[#FAF6F0] hover:bg-[#2C1A12]">
                Explore Collection
              </Button>
            </a>
            <Link href="/support">
              <Button
                variant="outline"
                className="border-[#C89B6E] text-[#3B2316] hover:bg-[#F3E9DC]"
              >
                Support Portal
              </Button>
            </Link>
          </div>
        </section>

        <Separator className="bg-[#E6DCD0]" />

        <section id="collection" className="flex flex-col gap-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#2C1A12]">
              Our Lineup
            </h2>
            <p className="text-sm text-[#6E5343]">
              Simple, consistent coffee staples for everyday brewing.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED_ITEMS.map((item) => (
              <Card
                key={item.name}
                className="flex flex-col justify-between border-[#E6DCD0] bg-white/80 transition-colors hover:border-[#C89B6E]"
              >
                <CardHeader>
                  <div className="mb-2 h-24 w-full rounded-md bg-gradient-to-br from-[#F3E9DC] to-[#E5D3BC]" />
                  <Badge
                    variant="secondary"
                    className="w-fit bg-[#F3E9DC] text-[#6E472B]"
                  >
                    {item.category}
                  </Badge>
                  <CardTitle className="pt-1 text-lg text-[#2C1A12]">
                    {item.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <CardDescription className="text-sm leading-relaxed text-[#5C4334]">
                    {item.description}
                  </CardDescription>
                  <Link href={item.href}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full border-[#C89B6E] text-[#3B2316] hover:bg-[#F3E9DC]"
                    >
                      {item.cta}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E6DCD0] bg-[#F5EFE6]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-[#6E5343] sm:flex-row">
          <span>Daily Brew — Fictional D2C Coffee Brand</span>
          <span>Good coffee. Better conversations.</span>
        </div>
      </footer>
    </div>
  );
}
