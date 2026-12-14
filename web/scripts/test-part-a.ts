import test from "node:test";
import assert from "node:assert/strict";
import { isOfferVisible, getActiveOffer } from "../src/lib/offer";
import { getProductBySlug, calculateDiscountPercentage } from "../src/lib/products";

const SAMPLE_OFFER = {
  active: true,
  text: "Flat 15% off with code BREW15",
  code: "BREW15",
  start_date: "2026-12-10",
  end_date: "2026-12-31",
};

test("Offer visibility respects start_date, end_date, active flag, and invalid inputs", () => {
  assert.equal(isOfferVisible(SAMPLE_OFFER, "2026-12-09"), false);
  assert.equal(isOfferVisible(SAMPLE_OFFER, "2026-12-10"), true);
  assert.equal(isOfferVisible(SAMPLE_OFFER, "2026-12-14"), true);
  assert.equal(isOfferVisible(SAMPLE_OFFER, "2026-12-31"), true);
  assert.equal(isOfferVisible(SAMPLE_OFFER, "2027-01-01"), false);
  assert.equal(isOfferVisible({ ...SAMPLE_OFFER, active: false }, "2026-12-14"), false);
  assert.equal(isOfferVisible(SAMPLE_OFFER, "not-a-date"), false);
  assert.equal(
    isOfferVisible({ ...SAMPLE_OFFER, start_date: "2026-12-31", end_date: "2026-12-10" }, "2026-12-14"),
    false
  );
  assert.equal(isOfferVisible(null, "2026-12-14"), false);
  assert.equal(getActiveOffer("2026-12-14")?.code, "BREW15");
});

test("Product loading, unknown slug, discount calculation, and counts", () => {
  const classic = getProductBySlug("classic-cold-brew");
  assert.ok(classic);
  assert.equal(classic.name, "Daily Brew Classic Cold Brew, 200 ml x 6 pack");
  assert.equal(classic.benefits.length, 3);
  assert.equal(classic.faqs.length, 4);

  const hazelnut = getProductBySlug("hazelnut-cold-brew");
  assert.ok(hazelnut);
  assert.equal(hazelnut.name, "Daily Brew Hazelnut Cold Brew");
  assert.equal(hazelnut.benefits.length, 3);
  assert.equal(hazelnut.faqs.length, 4);

  assert.equal(getProductBySlug("unknown-product"), null);

  assert.equal(calculateDiscountPercentage(540, 600), 10);
  assert.equal(calculateDiscountPercentage(700, 600), null);
  assert.equal(calculateDiscountPercentage(-10, 600), null);
  assert.equal(calculateDiscountPercentage(100, 0), null);
});
