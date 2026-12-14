"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { ProductFaqItem } from "@/types/product";

export function ProductFaq({ faqs }: { faqs: ProductFaqItem[] }) {
  return (
    <section aria-labelledby="faq-heading" className="flex flex-col gap-4">
      <h2 id="faq-heading" className="text-xl font-semibold text-[#2C1A12]">
        Frequently Asked Questions
      </h2>
      <Accordion className="rounded-lg border border-[#E6DCD0] bg-white/90 px-4">
        {faqs.map((faq, idx) => (
          <AccordionItem
            key={faq.q}
            value={`faq-${idx}`}
            className="border-[#E6DCD0]"
          >
            <AccordionTrigger className="text-left text-sm font-medium text-[#2C1A12] hover:no-underline">
              {faq.q}
            </AccordionTrigger>
            <AccordionContent className="text-sm leading-relaxed text-[#5C4334]">
              {faq.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
