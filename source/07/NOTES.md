# Oria shop

Open [site/index.html](site/index.html) in a modern browser. The finished shop is entirely inside `site/`. It also works when that folder is mounted below another path. No build, package install or network access is needed to browse the files.

## Pages

| Page | What to try |
| --- | --- |
| [Home and comparison](site/index.html) | Compare the two 500 ml oils, switch between focaccia and tomatoes, or add one of each. |
| [Biancolilla](site/biancolilla.html) | See the sky-blue label, mild flavour and €24 price. Switch photos and choose a quantity. |
| [Tonda Iblea](site/tonda-iblea.html) | See the lemon-yellow label, peppery flavour and €29 price. Switch photos and choose a quantity. |
| [Bag](site/bag.html) | Edit bottle counts, remove or restore a line, see delivery and review the order locally. |

## Try an order

1. Start with an empty bag. Choose **Compare oils** and open **View details** for Biancolilla. Switch to its serving photo and add one bottle. The confirmation should show €29 including delivery.
2. Follow the Tonda Iblea link on the product page. Add one and choose **View bag**. Two bottles should cost €53 plus €5 delivery, for **€58**.
3. Increase Biancolilla to two. The subtotal and total should both read **€77** and delivery should read **Free**. Open **Review order** and check the quantities. Close with **Back to bag** or Escape.
4. Remove Biancolilla. One Tonda Iblea should total **€34**. Choose **Undo** to restore the two Biancolilla bottles and the €77 total.
5. Remove Biancolilla again and type 2 in the Tonda Iblea quantity field. The subtotal is €58, so delivery still costs €5 and the total is **€63**. Remove the last line to return to the empty bag. No delivery charge applies to an empty bag.

Delivery is free from a merchandise subtotal of €60. The closest possible subtotals on either side are €58 for two Tonda Iblea and €72 for three Biancolilla. The home page’s **Add both to bag** adds one of each at the same individual prices.

## Direction

The supplied draw selected **Light** from the **Space** guide with seed **59071**. A diagonal shaft of sunlight frames both bottles against olive green. On a phone, the opening widens and the product names, prices and comparison link sit below the image. Figtree handles the page text. The Oria lettering follows the labels.

The comparison comes directly after the opening so the first action reaches both products. The pairings switch the photo, serving suggestion and product link together. The grove illustration and tasting instructions connect the olives to the table. The final sections offer the pair, explain delivery and show the current bag.

The first command was the requested draw. It only needs to run again to regenerate the skill’s working examples.

```sh
node .agents/skills/design-taste-frontend/scripts/style.mjs product "olive oil shop, two bottles, compare flavour, quantity and bag" --from auto --start --type --story --media photo --scene auto --views 4 --seed 59071
```

The design and copy use the supplied local skill, its writing guide and the four images in `inputs/`. [CREDITS.md](CREDITS.md) lists the sources and licences. The build also copies those credits into the shop. The skill, working images and test reports stay outside it.

## Edit and rebuild

Run commands from the project root with Node.js 22 or later. The build used Node.js 24.16.0. There are no npm dependencies.

- Edit product data, delivery prices and shared markup in `source/layout.mjs`. The page templates are `source/home.mjs`, `source/product.mjs` and `source/bag.mjs`.
- Edit the CSS and browser JavaScript directly in `site/assets/`. They are unbundled. The build rewrites the HTML and shop credits only.
- The WebP files and artwork are included. To regenerate them, use the optional commands below. The photo encoder and browser checks use the supplied skill’s local browser utilities and a local installation of Chrome.

```sh
node source/build.mjs
node source/audit.mjs

# Optional artwork and image regeneration
node source/engraving.mjs
node source/grove.mjs
node source/photos.mjs
```

## Checks performed

```sh
node source/check.mjs
node source/check-layout.mjs
node .agents/skills/design-taste-frontend/scripts/look.mjs --assets inputs
node .agents/skills/design-taste-frontend/scripts/look.mjs site/index.html --kind product --full --name final-home --task .taste-skill/oria/home-task.json
node .agents/skills/design-taste-frontend/scripts/look.mjs site/biancolilla.html --kind product --full --name final-biancolilla --task .taste-skill/oria/product-task.json
node .agents/skills/design-taste-frontend/scripts/look.mjs site/tonda-iblea.html --kind product --full --name final-tonda-iblea
node .agents/skills/design-taste-frontend/scripts/look.mjs site/bag.html --kind product --full --name final-bag
```

- The static audit resolved all 321 references in 42 files. It checks the four pages, fragments, accessible label references, responsive image candidates, CSS assets and licences.
- The order test passed at 1440, 390 and 320 px on a temporary loopback server under `/samples/oria/`, at 1024 and 360 px from disk and at 375 px with browser storage blocked. It also exercises keyboard focus, touch, invalid quantities, undo, refresh, Back, cross-tab updates, slow or failed image changes and retry. It detected no script errors, external requests or submissions. The server stops when the test finishes.
- The layout check passed on all four pages at 51 viewport sizes and three browser font settings, 612 combinations in total. The bag was populated. The check looks for horizontal overflow and collisions among key text and controls.
- Both 13-step skill tasks passed at 1440 and 390 px. The skill flagged section count for manual review. The home has eight parts including the opening, comparison, pairings, olive varieties, tasting, two-bottle offer, delivery and live bag. Several share a background. The individual oil and bag pages are shorter by design.

## Limitations

This is a local demonstration. Review ends with a summary. There is no account, remote inventory, checkout, order submission, payment or tracking. The bag needs JavaScript. In normal browsing, only bottle counts are stored for this shop folder. When opened from disk or with storage blocked, links can carry the counts in an `oils` query parameter. Without shared storage, reopening an older URL can restore the counts from that visit. There is no cross-device sync.

The checks used Chrome on the desktop with phone and touch emulation. Physical phones and other browser engines were not tested.
