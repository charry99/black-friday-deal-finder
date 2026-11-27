// Deal-quality verdicts: is this actually a deal, or just a sale sticker?
// The verdict is computed from the two prices plus two honest flags the checker set by hand:
//   low      -> a named source called this price an all-time or new low
//   listNote -> the "was" price is a list price that is rarely charged, so the % flatters the deal
// Every verdict ships with the evidence note from data.js, so the shopper sees the reasoning, not just a badge.

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

export function saving(deal) {
  return Math.max(0, deal.was - deal.price);
}

export function verdictFor(deal) {
  const pct = discountPct(deal);
  if (deal.low) {
    return { label: "Record low", tone: "record", blurb: "A named source flags this as the lowest price yet." };
  }
  if (deal.listNote) {
    return { label: "Strong price, inflated list", tone: "caution", blurb: "The list price is rarely charged; judge by the sale price, which is still the season's low." };
  }
  if (pct >= 55) return { label: "Real deal", tone: "real", blurb: "A deep cut against the usual price, well past routine sale depth." };
  if (pct >= 35) return { label: "Strong price", tone: "strong", blurb: "A solid cut below what this usually sells for." };
  if (pct >= 20) return { label: "Fair sale", tone: "fair", blurb: "A genuine discount, in line with normal seasonal sales." };
  return { label: "Routine sale", tone: "routine", blurb: "A small cut. Worth it if you were buying anyway; no rush otherwise." };
}

// A 0-100 score used only for sorting "best first": depth of cut, dollars saved, and a record-low bonus.
export function dealScore(deal) {
  const pct = discountPct(deal);
  const dollars = Math.min(40, saving(deal) / 10);
  const bonus = deal.low ? 12 : 0;
  const penalty = deal.listNote ? 8 : 0;
  return Math.round(Math.min(100, pct * 0.7 + dollars + bonus - penalty));
}
