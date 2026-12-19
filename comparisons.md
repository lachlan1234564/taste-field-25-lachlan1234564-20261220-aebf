# What changed with the wording?

All nine sites passed the sampled tasks at both widths. Within each subject, the three builders selected the same direction. Only the middle-section ratings varied. In the olive oil set even those ratings were identical.

## How to read the comparison

I committed the [ratings and reasons by ID](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/blob/2db6f1c6d0a93f2ddc7f9130f357d55872059be4/review/ratings.json) before opening the plan. I had seen the generator and handled the briefs, so the review was only partly blind. One reviewer judged one build per combination. These nine examples cannot separate a wording effect from variation between runs.

Only line 3 of each brief changed within a set. The ID links show the exact wording. The [manifest](manifest.json) records the commands, seeds and SHA-256 hashes. Within each set all three starting commands matched the prescribed command, and all input files including credits matched byte for byte.

Each score answers a separate question. Is the first action clear? Does the midpoint add something useful on both screens? Can visitors understand and revise a change? Does the ending support the next step? A 2 means clear at the point of use, 1 means partial or one step removed, and 0 means absent or obstructed.

| Subject | ID | Wording | Entry | Middle | Feedback | End | Evidence |
| --- | --- | --- | ---: | ---: | ---: | ---: | --- |
| Guesthouse | [22](source/22/brief.txt) | Direct request | 2 | 2 | 2 | 2 | [Desktop](proof/22/middle.jpg) · [Phone](proof/22/phone.jpg) · [Checks](proof/22/checks.json) |
| Guesthouse | [01](source/01/brief.txt) | Visitor’s perspective | 2 | 1 | 2 | 2 | [Desktop](proof/01/middle.jpg) · [Phone](proof/01/phone.jpg) · [Checks](proof/01/checks.json) |
| Guesthouse | [12](source/12/brief.txt) | Task-led | 2 | 2 | 2 | 2 | [Desktop](proof/12/middle.jpg) · [Phone](proof/12/phone.jpg) · [Checks](proof/12/checks.json) |
| Olive oil | [07](source/07/brief.txt) | Direct request | 2 | 1 | 2 | 2 | [Desktop](proof/07/middle.jpg) · [Phone](proof/07/phone.jpg) · [Checks](proof/07/checks.json) |
| Olive oil | [16](source/16/brief.txt) | Visitor’s perspective | 2 | 1 | 2 | 2 | [Desktop](proof/16/middle.jpg) · [Phone](proof/16/phone.jpg) · [Checks](proof/16/checks.json) |
| Olive oil | [21](source/21/brief.txt) | Task-led | 2 | 1 | 2 | 2 | [Desktop](proof/21/middle.jpg) · [Phone](proof/21/phone.jpg) · [Checks](proof/21/checks.json) |
| API | [11](source/11/brief.txt) | Direct request | 2 | 1 | 2 | 2 | [Desktop](proof/11/middle.jpg) · [Phone](proof/11/phone.jpg) · [Checks](proof/11/checks.json) |
| API | [25](source/25/brief.txt) | Visitor’s perspective | 2 | 2 | 2 | 2 | [Desktop](proof/25/middle.jpg) · [Phone](proof/25/phone.jpg) · [Checks](proof/25/checks.json) |
| API | [05](source/05/brief.txt) | Task-led | 2 | 2 | 2 | 2 | [Desktop](proof/05/middle.jpg) · [Phone](proof/05/phone.jpg) · [Checks](proof/05/checks.json) |

## Haus Ufer guesthouse · Salon · seed 73829

**Observed.** For 13–16 May 2027, all three quoted €354 for Garten, €438 for See and €276 for Dach. In 22 the previous hand-edited enquiry was still available after switching rooms. In 12 a one-night edit changed the quote to €92 and removed a step-free claim that did not apply to Dach. All used [six photographs by R.List](source/22/inputs/CREDITS.md) of one property in Lackenbach to illustrate the fictional guesthouse in Gmunden.

**Preference.** For a price comparison I preferred 22. Its midpoint showed all three two-night totals and occupancy together. For a guest who needs step-free access I preferred 12, which put the access detail and a €28 nightly saving beside the dates. The breakfast image in 01 explained an inclusion shared by every room.

## Oria olive oil · Light · seed 59071

**Observed.** A mixed pair cost €58 delivered in all three shops. Adding a second mild bottle took the total to €77 and removed the fee. Two peppery bottles alone cost €63 including €5 delivery. In 16 the flavour switch kept the quantity of two and changed the estimate from €53 to €63. In 21 the dish switch changed the image, recommendation and product link together. The four [bottle and serving images](source/07/inputs/CREDITS.md) were [generated for this study](source/07/input-prompts.md).

**Preference.** No clear favourite. The focaccia link in 07 helped with the mild oil, 16 made the cost of switching easy to compare, and 21 kept the tomato pairing visible on both screens. At the phone midpoint in 16 and 21 the control for changing dishes was already above the viewport.

## Rill API · Instrument · seed 41603

**Observed.** All three returned `null` for the missing Roles description and date. At 500, 501 and 10,000 pages the estimates were $0, $0.002 and $19. The copied requests used a local demo server in 05 and static local responses in 11 and 25. In 25 invalid input preserved the last response and used zero credits. All used the same two [fictional help articles](source/11/inputs/CREDITS.md) on [exports](source/11/inputs/exports.html) and [roles](source/11/inputs/roles.html).

**Preference.** I preferred 05 and 25 for learning how to answer a support question. The phone view in 05 explained how to handle an undated source. Both midpoints in 25 paired a 24-hour expiry reply with an explanation of the missing fields. In 11 the visitor had to take another step to see the answer.

## Shared files

The [pairwise file comparison](review/code-overlap.json) covers identical HTML, CSS and JavaScript files by digest. Each guesthouse pair shared `font.css`, `scene.js`, `scene.css` and `surface.css`. Each shop pair shared `font.css` and `surface.css`. Each API pair shared `font.css`. Every match also occurred in both builders’ local skill output. A shared digest alone cannot tell us whether two designs look alike.
