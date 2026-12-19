# Oria shop

Open [site/index.html](site/index.html) in a modern browser. The finished site works from the local files. For subfolder hosting, copy the contents of `site/` together and keep the same relative paths. No install, build, account or API key is needed to browse.

## Pages

| Page | What to try |
| --- | --- |
| [Home](site/index.html) | Follow **Compare oils** to the side-by-side comparison. Compare flavour, serving idea, volume and price. Choose a quantity for either oil or scroll to **One of each**. |
| [Biancolilla](site/biancolilla.html) | Mild, sky-blue label, 500 ml, €24. Switch between bottle and focaccia photographs and preview the delivered price. |
| [Tonda Iblea](site/tonda-iblea.html) | Peppery, lemon-yellow label, 500 ml, €29. Try **Serving** or swipe the gallery. The flavour links carry the selected quantity between oils. |
| [Bag](site/bag.html) | Edit quantities, remove or undo, add a missing oil and review the order with delivery. The empty bag also offers both oils. |

## Check a complete order

1. Start with an empty bag. Use **Remove** on each line to reset an earlier visit.
2. Choose **Compare oils**. Increase Biancolilla to two and open **View details**. Expect two bottles, €48 for the oil and €53 with delivery. No bottle goes into the bag until you choose **Add to bag**.
3. Add the bottles. In the bag panel reduce Biancolilla to one and add Tonda Iblea. The two bottles cost €53 plus €5 delivery, giving **€58**. The home page's **Add both to bag** produces the same order from an empty bag.
4. Choose **View bag** and increase Biancolilla to two. Expect three bottles, a €77 subtotal, free delivery and a **€77** total. Open **Review order** to check the quantities and prices. Close with **Back to bag** or Escape.
5. Remove Biancolilla. One Tonda Iblea now costs €34 delivered. **Undo** restores the €77 order. Reload to check the saved quantities.

The delivery rule uses the merchandise subtotal. Delivery is €5 per nonempty order below €60 and free from €60. Two Tonda Iblea cost €58 before delivery and **€63** after it. Any three bottles qualify for free delivery.

## Direction and source

The first draw selected **Light** in the space family with seed **59071**. The study compared Light, Portrait and Pairing with the supplied stills. Light frames both labels in one diagonal opening, with the oil names, flavours and prices together. On a phone the bottles sit above the choice. The comparison comes immediately after the opening so a shopper can order before the serving and tasting sections. The remaining home sections cover the two dishes, olives, tasting, a pair of bottles, delivery and the live bag summary.

The supplied local skill and its writing guide are under `.agents/skills/design-taste-frontend/`. Generated studies, image experiments and browser reports stay under `.taste-skill/`. See [CREDITS.md](CREDITS.md) for image permissions, type and licence notices.

The requested first command was

```sh
node .agents/skills/design-taste-frontend/scripts/style.mjs product "olive oil shop, two bottles, compare flavour, quantity and bag" --from auto --start --type --story --media photo --scene auto --views 4 --seed 59071
```

Run the following from the project root to inspect the originals and regenerate the existing assets and pages. Node 22 or newer is required for the local tools. Media preparation and browser checks also use an installed Chrome. The tools use the supplied package and Node built-ins.

```sh
node .agents/skills/design-taste-frontend/scripts/look.mjs --assets inputs
node tools/media.mjs
node src/build.mjs
```

- Edit the local catalogue, shared components and bottle outlines in [src/components.mjs](src/components.mjs). The page templates are [home](src/home.mjs), [product](src/product.mjs) and [bag](src/bag.mjs).
- [src/build.mjs](src/build.mjs) writes the four HTML files and runs the [branch drawing](src/botanical.mjs). It embeds the catalogue and delivery rules in each page. The CSS and browser JavaScript in `site/styles/` and `site/scripts/` are editable directly.
- [tools/media.mjs](tools/media.mjs) writes three local WebP sizes for each still. Only rerun it to rebuild the images.

## Verification

```sh
node tools/audit.mjs
node tools/check.mjs
skill=.agents/skills/design-taste-frontend
node "$skill/scripts/look.mjs" site/index.html --kind product --full --task tools/home.task.json --name home-final
node "$skill/scripts/look.mjs" site/tonda-iblea.html --kind product --full --task tools/product.task.json --name tonda-final
node "$skill/scripts/look.mjs" site/biancolilla.html --kind product --full --name biancolilla-final
node "$skill/scripts/look.mjs" site/bag.html --kind product --full --task tools/bag.task.json --name bag-final
```

- The audit resolved 315 references and checked 240 combinations of page, width and text size. It found no horizontal overflow, out-of-bounds controls or overlapping controls. Widths ranged from 280 to 1920 px. The text-size checks used 16, 20 and 32 px browser defaults.
- The shopping tests used a temporary loopback server under `/shops/oria/` at 1440 px with a mouse, 390 px with touch and 320 px with touch and storage disabled. They also ran at 1280 px from `file://`. The tests covered prices, delivery changes, paired photographs, failed image swaps, swipes, focus return, direct quantity input, undo, reloads and order review. There were no failed responses, page exceptions or external requests.
- The supplied browser check captured all pages at 1440, 1024, 768, 390 and 320 px. Its three shopping tasks passed all 43 steps at each of 1440 and 390 px. The home page has eight sections. The checker also flagged shorter page depth and several short text groups on the detail and bag pages for review. Those pages stay compact to keep product controls, prices and order totals grouped and individually labelled.

## Limits

This is a local demonstration. Review ends with a read-only summary. There is no order submission, payment, tracking, customer account or server-side storage.

The bag keeps two bottle counts in browser storage, scoped to the site folder. If local storage is unavailable it uses session storage. If both are unavailable, counts travel in the local page links. Draft quantities can appear as a `qty` parameter. Browser handling of local files can vary. JavaScript is needed for ordering. With scripting disabled the products, pairings and navigation remain readable.

The tests used Chrome with emulated screen sizes and touch input. Physical devices, Safari and Firefox were outside the test run.
