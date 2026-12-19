# Oria shop

Open [site/index.html](site/index.html) in a browser. The four HTML files are ready to use. The entire [site](site/) folder can also sit under a path such as `/market/oria/` on a static host. Every runtime asset, link and script uses a relative path or an embedded font. No package install or build is needed.

## Direction

I used the supplied local Taste Skill 2.6 and its [writing guide](.agents/skills/design-taste-frontend/references/writing.md). The first draw selected **light** in the **space** family with seed **59071**.

```sh
node .agents/skills/design-taste-frontend/scripts/style.mjs product "olive oil shop, two bottles, compare flavour, quantity and bag" --from auto --start --type --story --media photo --scene auto --views 4 --seed 59071
```

The desktop opening puts the two bottles in a diagonal patch of light between the navigation and a short price comparison. On phones the photograph widens and the names, flavours, prices and action sit below it. The sky-blue and lemon-yellow label colours follow each oil through the shop. The words “Mild” and “Peppery” keep the choice clear without relying on colour. The wordmark echoes the bottle lettering. Figtree carries the text.

The eight home sections lead from the opening to the side-by-side comparison, a dish selector, the two olive varieties, a tasting suggestion, one of each, delivery and a live bag summary. I moved the comparison ahead of the serving scene so a shopper can build a bag immediately. The `pairing` scene switches the dish, photo, recommendation and product link together. The `drift` chapter follows the branch down to the table, and `canopy` puts leaf shadows behind the last sections. The tasting suggestion uses the supplied flavours and avoids claims about production.

## Pages

| Page | What to try |
| --- | --- |
| [Home](site/index.html) | Select a bottle, compare both oils, choose focaccia or tomato salad, or add one of each. |
| [Biancolilla](site/biancolilla.html) | Mild, sky-blue label, 500 ml, €24. Switch between the bottle and focaccia photos. |
| [Tonda Iblea](site/tonda-iblea.html) | Peppery, lemon-yellow label, 500 ml, €29. Switch between the bottle and tomato salad photos. |
| [Bag](site/bag.html) | Edit quantities, remove or restore an oil, check delivery and review the order locally. |

## Try a complete order

1. Start with an empty bag. Choose **Compare oils** and follow **View details** for Biancolilla. Switch photos with either thumbnail or swipe on a phone.
2. Add one bottle, then follow the link to Tonda Iblea. Add one and choose **View bag**. Expect two bottles, a €53 subtotal, €5 delivery and **€58 total**. **Add both to bag** on the home page gives the same result from an empty bag.
3. Increase Biancolilla to two. Expect **€77 total** with free delivery. Reload the page and check that the quantities and total remain.
4. Type a positive whole number or use the quantity buttons to return to one of each. Remove Biancolilla. The remaining bottle costs **€34 delivered**. Choose **Undo** to restore the €58 bag.
5. Choose **Review order**. Check the quantities, line prices, delivery and total, then press Escape or choose **Back to bag**. Nothing is submitted. Remove both oils to return to the empty bag and follow **Compare oils** back to the shop.

Delivery is €5 once per non-empty order and becomes free at an oil subtotal of €60. Two Tonda Iblea bottles cost €58 before delivery, so they cost **€63 delivered**. Any three bottles qualify for free delivery.

## Editable files and optional regeneration

Run commands from the workspace root. The preparation and browser checks use Node 22 or newer, the supplied local skill and a local Chromium-based browser. The delivered HTML, CSS, JavaScript and SVGs are editable. [catalogue.js](site/js/catalogue.js) holds the two product records, prices and delivery calculation. [shop.js](site/js/shop.js) handles quantities and bag state. See [CREDITS.md](CREDITS.md) for image sources and licences.

```sh
node .agents/skills/design-taste-frontend/scripts/look.mjs --assets inputs
node tools/prepare.mjs
node tools/branch.mjs
node tools/pages.mjs
```

[prepare.mjs](tools/prepare.mjs) exports the four supplied PNGs to responsive WebPs and bottle cutouts. [branch.mjs](tools/branch.mjs) redraws the olive branch with seed 59071. [pages.mjs](tools/pages.mjs) regenerates all four HTML files. Make lasting template edits there before regenerating. The CSS, site scripts, wordmark and favicon are separate source files.

## Checks

```sh
node tools/verify.mjs
node tools/layout.mjs --screens
node .agents/skills/design-taste-frontend/scripts/look.mjs site/index.html --kind product --full --name final-home --task checks/compare.json --task checks/pairing.json
node .agents/skills/design-taste-frontend/scripts/look.mjs site/biancolilla.html --kind product --full --name final-blue --task checks/product.json
node .agents/skills/design-taste-frontend/scripts/look.mjs site/tonda-iblea.html --kind product --full --name final-yellow
node .agents/skills/design-taste-frontend/scripts/look.mjs site/bag.html --kind product --full --name final-bag
```

- [verify.mjs](tools/verify.mjs) passed all 121 combinations of zero through ten bottles of each oil, the exact €60 boundary, local link and asset checks, and five browser journeys. Those used desktop at 1440 × 900, touch at 390 × 844 and 320 × 720, direct file opening at 1024 × 768 and blocked storage at 375 × 812. The HTTP checks ran on loopback under `/market/oria/`.
- Checks included the two clickable bottles, gallery swipes in both directions, keyboard focus, accessible control names, quantity edits and invalid input, reload, Back, removal, undo, an empty bag and order review. Additional checks covered two tabs sharing a bag, rapid dish changes and recovery from a failed photo decode. The browser checks also watched for missing resources and requests outside the local shop.
- [layout.mjs](tools/layout.mjs) found no overflow or clipped bottle links in 260 checks across the home page, both product pages, a filled bag and order review. The matrix includes 320–2560 px widths, landscape and enlarged default text. The supplied checker reviewed all four pages at 1440, 1024, 768, 390 and 320 px. Its comparison, pairing and product tasks passed at desktop and phone sizes.
- The supplied checker flagged the short detail and bag pages for section count, and the detail pages for separate facts and text. I kept those pages short so the price, quantity, delivery and related actions stay together. The home page contains the full eight-section story.
- Local reports and screenshots stay under `.taste-skill/look/` and `.taste-skill/tests/`, outside the deliverable.

## Limits

This is a local demonstration. Order review collects no personal details, sends no request and takes no payment. There is no checkout service, tracking or cross-device sync. JavaScript is needed for the bag and photo switches. The browser checks used Chrome with emulated phone viewports and touch, without physical-device or Safari testing.

The browser stores only bottle counts and quantity drafts, scoped to the shop folder. Direct file links and browsers without storage can carry counts between pages in a query such as `?bag=1.1`. With storage fully disabled, revisiting an older URL can restore its earlier quantities.
