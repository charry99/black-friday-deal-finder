# black-friday-deal-finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/charry99/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/charry99/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

BargainBeacon — a Black Friday / Cyber Monday deal finder that shows its work. Every deal carries the product, the store, a link to the store, the sale price, the usual price, the discount, the source the price was read from, and when it was checked. Every card also carries an honest verdict — record low, real deal, strong price, fair sale, routine sale, or "strong price, inflated list" — with the evidence behind it, so a shopper can tell a true bargain from a dressed-up sticker.

40 deals checked on Nov 27, 2026 across Amazon, Walmart, Best Buy and Target, in Tech, Audio, TVs, Gaming, Home & Kitchen, Smart Home, Toys and Beauty. Search, category chips, store and minimum-discount filters, and five sort orders all work in the browser. Hash routes give every view its own address: `#/`, `#/deal/<id>`, `#/category/<name>`, `#/store/<name>`, `#/search/<term>`. The same product at two stores is cross-compared on its detail page.

## Run it

Serve the `app/` folder with any static file server, then open it in a desktop or phone browser:

```sh
node serve.ts
# open http://localhost:8080
```

To hand the entry in the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/` — the static site: `index.html`, `style.css`, `main.js` (rendering and routes), `data.js` (the checked deals), `filters.js` (search, filter, sort), `verdict.js` (deal-quality scoring). No build step, no network loads.
- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored library.
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged.
- `screenshots/` — real renders of the site, desktop and phone.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
