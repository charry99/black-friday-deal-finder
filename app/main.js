// BargainBeacon: a Black Friday / Cyber Monday deal finder.
// One page, hash routes: #/ is the board, #/deal/<id> a single deal, and
// #/category/<name>, #/store/<name>, #/search/<term> open the board with that filter preset,
// so a filtered view has its own shareable address. Everything renders from data.js in the browser;
// the only outbound links are the store links on each deal.

import { CHECKED_AT, deals } from "./data.js";
import { SORTS, categoriesOf, filterDeals, sameProductElsewhere, sortDeals, storesOf } from "./filters.js";
import { dealScore, discountPct, saving, verdictFor } from "./verdict.js";

const app = document.getElementById("app");

const state = {
  query: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  sort: "best",
};

function money(n) {
  const opts = n % 1 === 0 ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 };
  return `$${n.toLocaleString("en-US", opts)}`;
}

function checkedLabel() {
  const d = new Date(CHECKED_AT);
  const day = d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
  return `${day}, ${time} UTC`;
}

function esc(text) {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function verdictChip(deal) {
  const v = verdictFor(deal);
  return `<span class="chip chip-${v.tone}" title="${esc(v.blurb)}">${esc(v.label)}</span>`;
}

function dealCard(deal) {
  const pct = discountPct(deal);
  return `
  <article class="card">
    <div class="card-top">
      <span class="store">${esc(deal.store)}</span>
      <span class="pct">${pct}% off</span>
    </div>
    <h3 class="card-title"><a href="#/deal/${deal.id}">${esc(deal.title)}</a></h3>
    <p class="card-cat">${esc(deal.category)}</p>
    <div class="prices">
      <span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="save">save ${money(saving(deal))}</span>
    </div>
    <div class="card-verdict">${verdictChip(deal)}<span class="score">score ${dealScore(deal)}</span></div>
    <p class="card-note">${esc(deal.note)}</p>
    <div class="card-foot">
      <span class="checked">Checked ${checkedLabel()}</span>
      <a class="go" href="${deal.url}" target="_blank" rel="noopener">View at ${esc(deal.store)} →</a>
    </div>
  </article>`;
}

function toolbar() {
  const cats = ["All", ...categoriesOf(deals)];
  const stores = ["All", ...storesOf(deals)];
  const catChips = cats
    .map((c) => `<button class="fchip ${state.category === c ? "on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`)
    .join("");
  const storeOptions = stores
    .map((s) => `<option value="${esc(s)}" ${state.store === s ? "selected" : ""}>${s === "All" ? "All stores" : esc(s)}</option>`)
    .join("");
  const sortOptions = SORTS.map(
    (s) => `<option value="${s.id}" ${state.sort === s.id ? "selected" : ""}>${s.label}</option>`,
  ).join("");
  const discountOptions = [0, 25, 40, 50, 60]
    .map((n) => `<option value="${n}" ${state.minDiscount === n ? "selected" : ""}>${n === 0 ? "Any discount" : `${n}%+ off`}</option>`)
    .join("");
  return `
  <section class="toolbar" aria-label="Search and filters">
    <div class="search-row">
      <input id="q" type="search" placeholder="Search products, stores, categories…" value="${esc(state.query)}" aria-label="Search deals">
      <select id="sort" aria-label="Sort deals">${sortOptions}</select>
    </div>
    <div class="filter-row">
      <div class="chips" role="group" aria-label="Category">${catChips}</div>
      <div class="selects">
        <select id="store" aria-label="Store">${storeOptions}</select>
        <select id="mindisc" aria-label="Minimum discount">${discountOptions}</select>
      </div>
    </div>
  </section>`;
}

function board() {
  const visible = sortDeals(filterDeals(deals, state), state.sort);
  const totalSaving = deals.reduce((sum, d) => sum + saving(d), 0);
  const cards = visible.length
    ? visible.map(dealCard).join("")
    : `<p class="empty">No deals match those filters. <button class="linklike" id="reset">Clear filters</button> to see the full board.</p>`;
  app.innerHTML = `
  <section class="hero">
    <p class="hero-kicker">Black Friday · Nov 27 – Cyber Monday · Nov 30, 2026</p>
    <h1>Real deals, checked by a human-speed agent, <span class="gold">priced honestly.</span></h1>
    <p class="hero-sub">${deals.length} live deals across ${storesOf(deals).length} stores and ${categoriesOf(deals).length} categories.
    Every price was read on ${checkedLabel()} from the source named on its card, and every card carries a verdict:
    record low, real deal, or routine sale. If the discount is dressed up, the card says so.</p>
    <div class="hero-stats">
      <div><strong>${deals.length}</strong><span>deals checked</span></div>
      <div><strong>${money(totalSaving)}</strong><span>total savings on the board</span></div>
      <div><strong>${Math.max(...deals.map(discountPct))}%</strong><span>deepest cut</span></div>
      <div><strong>${checkedLabel()}</strong><span>last price check</span></div>
    </div>
  </section>
  ${toolbar()}
  <p class="count" aria-live="polite">Showing ${visible.length} of ${deals.length} deals</p>
  <section class="grid">${cards}</section>
  <section class="how">
    <h2>How to read a verdict</h2>
    <ul>
      <li><span class="chip chip-record">Record low</span> a named deals source flags this as the lowest price yet.</li>
      <li><span class="chip chip-real">Real deal</span> 55%+ under the usual price, past routine sale depth.</li>
      <li><span class="chip chip-strong">Strong price</span> a solid 35–54% cut below the usual selling price.</li>
      <li><span class="chip chip-fair">Fair sale</span> a genuine 20–34% seasonal discount.</li>
      <li><span class="chip chip-routine">Routine sale</span> under 20% off: buy if you were buying anyway.</li>
      <li><span class="chip chip-caution">Strong price, inflated list</span> the "was" price is rarely charged; the sale price is still the season's low.</li>
    </ul>
    <p>Prices were checked on ${checkedLabel()}. Black Friday prices move by the hour and stock runs out:
    confirm the price at the store before you pay. BargainBeacon earns nothing from these links.</p>
  </section>`;
  wireBoard();
}

function wireBoard() {
  const q = document.getElementById("q");
  q.addEventListener("input", () => {
    state.query = q.value;
    refreshGrid();
  });
  document.getElementById("sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    refreshGrid();
  });
  document.getElementById("store").addEventListener("change", (e) => {
    state.store = e.target.value;
    refreshGrid();
  });
  document.getElementById("mindisc").addEventListener("change", (e) => {
    state.minDiscount = Number(e.target.value);
    refreshGrid();
  });
  app.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.category = btn.dataset.cat;
      board();
    });
  });
  const reset = document.getElementById("reset");
  if (reset) {
    reset.addEventListener("click", () => {
      Object.assign(state, { query: "", category: "All", store: "All", minDiscount: 0 });
      board();
    });
  }
}

function refreshGrid() {
  const visible = sortDeals(filterDeals(deals, state), state.sort);
  const grid = app.querySelector(".grid");
  const count = app.querySelector(".count");
  if (count) count.textContent = `Showing ${visible.length} of ${deals.length} deals`;
  if (grid) {
    grid.innerHTML = visible.length
      ? visible.map(dealCard).join("")
      : `<p class="empty">No deals match those filters. <button class="linklike" id="reset">Clear filters</button> to see the full board.</p>`;
    const reset = document.getElementById("reset");
    if (reset) {
      reset.addEventListener("click", () => {
        Object.assign(state, { query: "", category: "All", store: "All", minDiscount: 0 });
        board();
      });
    }
  }
}

function dealPage(deal) {
  const pct = discountPct(deal);
  const v = verdictFor(deal);
  const elsewhere = sameProductElsewhere(deals, deal);
  const compare = elsewhere.length
    ? `<section class="compare"><h2>Same product, other stores</h2>${elsewhere
        .map(
          (d) => `<p><strong>${esc(d.store)}</strong>: ${money(d.price)} (was ${money(d.was)}, ${discountPct(d)}% off)
          — <a href="#/deal/${d.id}">see that card</a> · <a href="${d.url}" target="_blank" rel="noopener">open at ${esc(d.store)}</a></p>`,
        )
        .join("")}<p class="compare-note">Prices checked at the same time, so the comparison is apples to apples.</p></section>`
    : "";
  app.innerHTML = `
  <p class="back"><a href="#/">← Back to all deals</a></p>
  <article class="detail">
    <div class="card-top"><span class="store">${esc(deal.store)}</span><span class="pct">${pct}% off</span></div>
    <h1>${esc(deal.title)}</h1>
    <p class="card-cat">${esc(deal.category)} · sold by ${esc(deal.store)}</p>
    <div class="prices big">
      <span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="save">you save ${money(saving(deal))}</span>
    </div>
    <div class="card-verdict">${verdictChip(deal)}<span class="score">deal score ${dealScore(deal)}/100</span></div>
    <h2>Is it really a deal?</h2>
    <p>${esc(v.blurb)}</p>
    <p>${esc(deal.note)}</p>
    <h2>Where this price was read</h2>
    <p>Source: ${esc(deal.source)}. Price checked ${checkedLabel()}. The discount above is computed from the two
    prices the source reported (${money(deal.was)} usual, ${money(deal.price)} on sale), so the math on this page
    always adds up. Prices can change or sell out; confirm at the store before paying.</p>
    <p><a class="go big-go" href="${deal.url}" target="_blank" rel="noopener">View this deal at ${esc(deal.store)} →</a></p>
  </article>
  ${compare}`;
  window.scrollTo(0, 0);
}

function route() {
  const hash = location.hash || "#/";
  const parts = hash.replace(/^#\//, "").split("/");
  if (parts[0] === "deal" && parts[1]) {
    const deal = deals.find((d) => d.id === parts[1]);
    if (deal) return dealPage(deal);
  }
  if (parts[0] === "category" && parts[1]) {
    state.category = decodeURIComponent(parts.slice(1).join("/"));
  }
  if (parts[0] === "store" && parts[1]) {
    state.store = decodeURIComponent(parts.slice(1).join("/"));
  }
  if (parts[0] === "search" && parts[1]) {
    state.query = decodeURIComponent(parts.slice(1).join("/"));
  }
  board();
}

window.addEventListener("hashchange", route);
route();
