// Search, filtering and sorting for the deal board. Pure functions over the deals array:
// the UI in main.js owns the state, this file only answers "which deals match, in what order".

import { dealScore, discountPct, saving } from "./verdict.js";

export const SORTS = [
  { id: "best", label: "Best deals first" },
  { id: "discount", label: "Biggest % off" },
  { id: "saving", label: "Biggest $ saving" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
];

export function categoriesOf(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function storesOf(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

export function filterDeals(deals, state) {
  const query = state.query.trim().toLowerCase();
  return deals.filter((deal) => {
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (discountPct(deal) < state.minDiscount) return false;
    if (query) {
      const haystack = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function sortDeals(deals, sortId) {
  const list = [...deals];
  switch (sortId) {
    case "discount":
      return list.sort((a, b) => discountPct(b) - discountPct(a) || saving(b) - saving(a));
    case "saving":
      return list.sort((a, b) => saving(b) - saving(a));
    case "price-asc":
      return list.sort((a, b) => a.price - b.price);
    case "price-desc":
      return list.sort((a, b) => b.price - a.price);
    default:
      return list.sort((a, b) => dealScore(b) - dealScore(a) || discountPct(b) - discountPct(a));
  }
}

// Same product at more than one store: group by a normalized title so the detail page can compare.
export function sameProductElsewhere(deals, deal) {
  const key = deal.title.toLowerCase();
  return deals.filter((d) => d.id !== deal.id && d.title.toLowerCase() === key);
}
